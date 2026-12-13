const bcrypt = require('bcryptjs');
const { getDb } = require('../db/connection');
const { HttpError } = require('../middleware/errors');
const { validar } = require('../middleware/validate');
const { firmarToken } = require('../middleware/auth');

exports.login = (req, res) => {
  validar(req.body, {
    email: { required: true, type: 'string', min: 5 },
    password: { required: true, type: 'string', min: 6 },
  });
  const u = getDb().prepare('SELECT * FROM usuarios WHERE email = ?').get(req.body.email.trim().toLowerCase());
  if (!u || !bcrypt.compareSync(req.body.password, u.password_hash)) {
    throw new HttpError(401, 'Credenciales incorrectas');
  }
  res.json({ token: firmarToken(u), usuario: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol } });
};

exports.perfil = (req, res) => {
  const u = getDb().prepare('SELECT id, nombre, email, rol FROM usuarios WHERE id = ?').get(req.usuario.id);
  res.json(u);
};
