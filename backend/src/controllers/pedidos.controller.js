const { getDb } = require('../db/connection');
const { HttpError } = require('../middleware/errors');
const { validar, idParam } = require('../middleware/validate');

const ESTADOS = ['pendiente', 'confirmado', 'entregado', 'cancelado'];

function buscar(id) {
  const db = getDb();
  const pedido = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(id);
  if (!pedido) throw new HttpError(404, `Pedido ${id} no existe`);
  pedido.items = db.prepare(`
    SELECT d.producto_id, pr.nombre, d.cantidad, d.precio_unitario,
           d.cantidad * d.precio_unitario AS subtotal
    FROM detalle_pedido d JOIN productos pr ON pr.id = d.producto_id
    WHERE d.pedido_id = ?`).all(id);
  return pedido;
}

exports.listar = (req, res) => {
  res.json(getDb().prepare('SELECT * FROM pedidos ORDER BY id DESC').all());
};

exports.obtener = (req, res) => {
  res.json(buscar(idParam(req)));
};

/**
 * POST /api/pedidos  (público: lo hace el cliente desde el carrito)
 * { cliente_nombre, cliente_telefono, items: [{ producto_id, cantidad }] }
 * Valida stock, calcula total y descuenta inventario en una transacción.
 */
exports.crear = (req, res) => {
  validar(req.body, {
    cliente_nombre: { required: true, type: 'string', min: 3, max: 100 },
    cliente_telefono: { required: true, type: 'string', min: 7, max: 20 },
    items: { required: true, type: 'array', min: 1 },
  });
  const db = getDb();
  const { cliente_nombre, cliente_telefono, items } = req.body;

  const crearTx = db.transaction(() => {
    let total = 0;
    const lineas = items.map((it, i) => {
      if (!Number.isInteger(it?.producto_id) || !Number.isInteger(it?.cantidad) || it.cantidad < 1) {
        throw new HttpError(400, `Ítem ${i + 1}: producto_id y cantidad (>0) deben ser enteros`);
      }
      const p = db.prepare('SELECT id, nombre, precio, stock FROM productos WHERE id = ?').get(it.producto_id);
      if (!p) throw new HttpError(400, `Ítem ${i + 1}: el producto ${it.producto_id} no existe`);
      if (p.stock < it.cantidad) throw new HttpError(400, `Stock insuficiente para "${p.nombre}" (disponible: ${p.stock})`);
      total += p.precio * it.cantidad;
      return { ...it, precio: p.precio };
    });
    const r = db.prepare('INSERT INTO pedidos (cliente_nombre, cliente_telefono, total) VALUES (?, ?, ?)')
      .run(cliente_nombre.trim(), cliente_telefono.trim(), total);
    const insDet = db.prepare('INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)');
    const updStock = db.prepare('UPDATE productos SET stock = stock - ? WHERE id = ?');
    lineas.forEach((l) => {
      insDet.run(r.lastInsertRowid, l.producto_id, l.cantidad, l.precio);
      updStock.run(l.cantidad, l.producto_id);
    });
    return r.lastInsertRowid;
  });

  res.status(201).json(buscar(crearTx()));
};

/** PUT /api/pedidos/:id  { estado } */
exports.actualizarEstado = (req, res) => {
  const id = idParam(req);
  const pedido = buscar(id);
  validar(req.body, { estado: { required: true, type: 'string', enum: ESTADOS } });
  const db = getDb();
  db.transaction(() => {
    // Si se cancela, se devuelve el stock al inventario
    if (req.body.estado === 'cancelado' && pedido.estado !== 'cancelado') {
      const upd = db.prepare('UPDATE productos SET stock = stock + ? WHERE id = ?');
      pedido.items.forEach((it) => upd.run(it.cantidad, it.producto_id));
    }
    db.prepare('UPDATE pedidos SET estado = ? WHERE id = ?').run(req.body.estado, id);
  })();
  res.json(buscar(id));
};

exports.eliminar = (req, res) => {
  const id = idParam(req);
  buscar(id);
  getDb().prepare('DELETE FROM pedidos WHERE id = ?').run(id);
  res.json({ mensaje: 'Pedido eliminado', id });
};
