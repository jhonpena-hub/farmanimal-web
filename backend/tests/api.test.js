/**
 * Pruebas de integración de la API Farmanimal (Jest + Supertest).
 * Usan una base SQLite en memoria (NODE_ENV=test) que se reinicia en cada suite.
 */
const request = require('supertest');
const app = require('../src/app');
const { resetDb, getDb } = require('../src/db/connection');

let token;

beforeAll(async () => {
  resetDb();
  getDb();
  const res = await request(app).post('/api/auth/login')
    .send({ email: 'admin@farmanimal.com', password: 'Admin123*' });
  token = res.body.token;
});

afterAll(() => resetDb());

const auth = () => ({ Authorization: `Bearer ${token}` });

describe('Autenticación', () => {
  test('TC01 - login correcto devuelve 200 y un token', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'admin@farmanimal.com', password: 'Admin123*' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.usuario.rol).toBe('admin');
  });

  test('TC02 - login con contraseña errada devuelve 401', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'admin@farmanimal.com', password: 'malaclave' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Credenciales incorrectas');
  });
});

describe('Productos (CRUD)', () => {
  let creadoId;

  test('TC03 - GET /productos lista productos con su categoría', async () => {
    const res = await request(app).get('/api/productos');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('categoria_nombre');
  });

  test('TC04 - POST /productos crea un producto (201)', async () => {
    const res = await request(app).post('/api/productos').set(auth()).send({
      nombre: 'Vacuna Aftosa', presentacion: 'Frasco 50 dosis', dosis: '2 cm por animal',
      precio: 45000, stock: 12, categoria_id: 2,
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nombre: 'Vacuna Aftosa', precio: 45000, categoria_id: 2 });
    creadoId = res.body.id;
  });

  test('TC05 - POST /productos con datos inválidos devuelve 400 y detalles', async () => {
    const res = await request(app).post('/api/productos').set(auth())
      .send({ nombre: 'X', precio: -5 });
    expect(res.status).toBe(400);
    expect(res.body.detalles).toEqual(expect.arrayContaining([
      'nombre debe tener al menos 3 caracteres',
      'precio debe ser mayor o igual a 0',
      'categoria_id es obligatorio',
    ]));
  });

  test('TC06 - POST /productos sin token devuelve 401', async () => {
    const res = await request(app).post('/api/productos')
      .send({ nombre: 'Sin token', precio: 1000, categoria_id: 1 });
    expect(res.status).toBe(401);
  });

  test('TC07 - PUT /productos/:id actualiza el precio', async () => {
    const res = await request(app).put(`/api/productos/${creadoId}`).set(auth()).send({ precio: 47000 });
    expect(res.status).toBe(200);
    expect(res.body.precio).toBe(47000);
  });

  test('TC08 - PATCH /productos/:id/stock suma mercancía al inventario', async () => {
    const res = await request(app).patch(`/api/productos/${creadoId}/stock`).set(auth()).send({ cantidad: 8 });
    expect(res.status).toBe(200);
    expect(res.body.stock).toBe(20);
  });

  test('TC09 - GET /productos/:id inexistente devuelve 404', async () => {
    const res = await request(app).get('/api/productos/9999');
    expect(res.status).toBe(404);
  });

  test('TC10 - DELETE /productos/:id elimina y luego ya no existe', async () => {
    const del = await request(app).delete(`/api/productos/${creadoId}`).set(auth());
    expect(del.status).toBe(200);
    const get = await request(app).get(`/api/productos/${creadoId}`);
    expect(get.status).toBe(404);
  });
});

describe('Categorías (relación con productos)', () => {
  test('TC11 - no permite eliminar una categoría con productos (400)', async () => {
    const res = await request(app).delete('/api/categorias/1').set(auth());
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/tiene \d+ producto/);
  });

  test('TC12 - crea, actualiza y elimina una categoría vacía', async () => {
    const c = await request(app).post('/api/categorias').set(auth()).send({ nombre: 'Aves de corral', especie: 'aves' });
    expect(c.status).toBe(201);
    const u = await request(app).put(`/api/categorias/${c.body.id}`).set(auth()).send({ descripcion: 'Pollos y gallinas' });
    expect(u.body.descripcion).toBe('Pollos y gallinas');
    const d = await request(app).delete(`/api/categorias/${c.body.id}`).set(auth());
    expect(d.status).toBe(200);
  });
});

describe('Pedidos (lógica de negocio)', () => {
  test('TC13 - crear pedido calcula el total y descuenta stock', async () => {
    const antes = (await request(app).get('/api/productos/1')).body;
    const res = await request(app).post('/api/pedidos').send({
      cliente_nombre: 'Juan Pérez', cliente_telefono: '3001234567',
      items: [{ producto_id: 1, cantidad: 2 }],
    });
    expect(res.status).toBe(201);
    expect(res.body.total).toBe(antes.precio * 2);
    const despues = (await request(app).get('/api/productos/1')).body;
    expect(despues.stock).toBe(antes.stock - 2);
  });

  test('TC14 - pedido con stock insuficiente devuelve 400 y no descuenta nada', async () => {
    const antes = (await request(app).get('/api/productos/5')).body;
    const res = await request(app).post('/api/pedidos').send({
      cliente_nombre: 'Ana Gómez', cliente_telefono: '3109876543',
      items: [{ producto_id: 5, cantidad: 9999 }],
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Stock insuficiente/);
    const despues = (await request(app).get('/api/productos/5')).body;
    expect(despues.stock).toBe(antes.stock);
  });

  test('TC15 - cancelar un pedido devuelve el stock al inventario', async () => {
    const p = await request(app).post('/api/pedidos').send({
      cliente_nombre: 'Luis Rojas', cliente_telefono: '3155550000',
      items: [{ producto_id: 3, cantidad: 3 }],
    });
    const stockTrasPedido = (await request(app).get('/api/productos/3')).body.stock;
    const res = await request(app).put(`/api/pedidos/${p.body.id}`).set(auth()).send({ estado: 'cancelado' });
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('cancelado');
    expect((await request(app).get('/api/productos/3')).body.stock).toBe(stockTrasPedido + 3);
  });

  test('TC16 - JSON mal formado devuelve 400', async () => {
    const res = await request(app).post('/api/pedidos')
      .set('Content-Type', 'application/json').send('{"cliente_nombre": ');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('JSON mal formado');
  });
});
