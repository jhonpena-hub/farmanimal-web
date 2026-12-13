const { getDb } = require('../db/connection');
const { HttpError } = require('../middleware/errors');
const { validar, idParam } = require('../middleware/validate');

const reglas = {
  nombre: { required: true, type: 'string', min: 3, max: 80 },
  descripcion: { type: 'string', max: 300 },
  especie: { type: 'string', max: 50 },
};

function buscar(id) {
  const c = getDb().prepare('SELECT * FROM categorias WHERE id = ?').get(id);
  if (!c) throw new HttpError(404, `Categoría ${id} no existe`);
  return c;
}

exports.listar = (req, res) => {
  const rows = getDb().prepare(`
    SELECT c.*, COUNT(p.id) AS total_productos
    FROM categorias c LEFT JOIN productos p ON p.categoria_id = c.id
    GROUP BY c.id ORDER BY c.nombre`).all();
  res.json(rows);
};

exports.obtener = (req, res) => {
  res.json(buscar(idParam(req)));
};

exports.crear = (req, res) => {
  validar(req.body, reglas);
  const { nombre, descripcion = null, especie = null } = req.body;
  const existe = getDb().prepare('SELECT id FROM categorias WHERE lower(nombre) = lower(?)').get(nombre.trim());
  if (existe) throw new HttpError(400, 'Ya existe una categoría con ese nombre');
  const r = getDb().prepare('INSERT INTO categorias (nombre, descripcion, especie) VALUES (?, ?, ?)')
    .run(nombre.trim(), descripcion, especie);
  res.status(201).json(buscar(r.lastInsertRowid));
};

exports.actualizar = (req, res) => {
  const id = idParam(req);
  const actual = buscar(id);
  validar(req.body, reglas, true);
  const datos = { ...actual, ...req.body };
  getDb().prepare('UPDATE categorias SET nombre = ?, descripcion = ?, especie = ? WHERE id = ?')
    .run(datos.nombre.trim(), datos.descripcion, datos.especie, id);
  res.json(buscar(id));
};

exports.eliminar = (req, res) => {
  const id = idParam(req);
  buscar(id);
  const { n } = getDb().prepare('SELECT COUNT(*) AS n FROM productos WHERE categoria_id = ?').get(id);
  if (n > 0) throw new HttpError(400, `No se puede eliminar: la categoría tiene ${n} producto(s)`);
  getDb().prepare('DELETE FROM categorias WHERE id = ?').run(id);
  res.json({ mensaje: 'Categoría eliminada', id });
};
