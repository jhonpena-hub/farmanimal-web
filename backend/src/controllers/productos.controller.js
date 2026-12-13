const { getDb } = require('../db/connection');
const { HttpError } = require('../middleware/errors');
const { validar, idParam } = require('../middleware/validate');

const reglas = {
  nombre: { required: true, type: 'string', min: 3, max: 120 },
  descripcion: { type: 'string', max: 500 },
  presentacion: { type: 'string', max: 80 },
  dosis: { type: 'string', max: 200 },
  precio: { required: true, type: 'number', min: 0 },
  stock: { type: 'integer', min: 0 },
  imagen_url: { type: 'string', max: 500 },
  categoria_id: { required: true, type: 'integer', min: 1 },
};

const SELECT = `
  SELECT p.*, c.nombre AS categoria_nombre
  FROM productos p JOIN categorias c ON c.id = p.categoria_id`;

function buscar(id) {
  const p = getDb().prepare(`${SELECT} WHERE p.id = ?`).get(id);
  if (!p) throw new HttpError(404, `Producto ${id} no existe`);
  return p;
}

function verificarCategoria(categoriaId) {
  const c = getDb().prepare('SELECT id FROM categorias WHERE id = ?').get(categoriaId);
  if (!c) throw new HttpError(400, `La categoría ${categoriaId} no existe`);
}

/** GET /api/productos?q=texto&categoria=1 */
exports.listar = (req, res) => {
  const filtros = [];
  const params = [];
  if (req.query.q) {
    filtros.push('(p.nombre LIKE ? OR p.descripcion LIKE ?)');
    params.push(`%${req.query.q}%`, `%${req.query.q}%`);
  }
  if (req.query.categoria) {
    filtros.push('p.categoria_id = ?');
    params.push(Number(req.query.categoria));
  }
  const where = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
  res.json(getDb().prepare(`${SELECT} ${where} ORDER BY p.nombre`).all(...params));
};

exports.obtener = (req, res) => {
  res.json(buscar(idParam(req)));
};

exports.crear = (req, res) => {
  validar(req.body, reglas);
  verificarCategoria(req.body.categoria_id);
  const b = req.body;
  const r = getDb().prepare(`INSERT INTO productos
    (nombre, descripcion, presentacion, dosis, precio, stock, imagen_url, categoria_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(b.nombre.trim(), b.descripcion ?? null, b.presentacion ?? null, b.dosis ?? null,
      b.precio, b.stock ?? 0, b.imagen_url ?? null, b.categoria_id);
  res.status(201).json(buscar(r.lastInsertRowid));
};

exports.actualizar = (req, res) => {
  const id = idParam(req);
  const actual = buscar(id);
  validar(req.body, reglas, true);
  if (req.body.categoria_id !== undefined) verificarCategoria(req.body.categoria_id);
  const d = { ...actual, ...req.body };
  getDb().prepare(`UPDATE productos SET nombre=?, descripcion=?, presentacion=?, dosis=?,
    precio=?, stock=?, imagen_url=?, categoria_id=? WHERE id=?`)
    .run(d.nombre.trim(), d.descripcion, d.presentacion, d.dosis, d.precio, d.stock, d.imagen_url, d.categoria_id, id);
  res.json(buscar(id));
};

/** PATCH /api/productos/:id/stock  { cantidad: 10 }  -> ingreso de mercancía */
exports.ingresarStock = (req, res) => {
  const id = idParam(req);
  buscar(id);
  validar(req.body, { cantidad: { required: true, type: 'integer', min: 1 } });
  getDb().prepare('UPDATE productos SET stock = stock + ? WHERE id = ?').run(req.body.cantidad, id);
  res.json(buscar(id));
};

exports.eliminar = (req, res) => {
  const id = idParam(req);
  buscar(id);
  const { n } = getDb().prepare('SELECT COUNT(*) AS n FROM detalle_pedido WHERE producto_id = ?').get(id);
  if (n > 0) throw new HttpError(400, 'No se puede eliminar: el producto tiene pedidos asociados');
  getDb().prepare('DELETE FROM productos WHERE id = ?').run(id);
  res.json({ mensaje: 'Producto eliminado', id });
};
