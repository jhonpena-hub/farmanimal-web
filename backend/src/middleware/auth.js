const jwt = require('jsonwebtoken');
const { HttpError } = require('./errors');

const SECRET = () => process.env.JWT_SECRET || 'farmanimal-dev-secret';

function firmarToken(usuario) {
  return jwt.sign({ id: usuario.id, email: usuario.email, rol: usuario.rol }, SECRET(), { expiresIn: '8h' });
}

/** Exige un token Bearer válido (usuarios admin o empleado). */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');
  if (tipo !== 'Bearer' || !token) return next(new HttpError(401, 'Token requerido'));
  try {
    req.usuario = jwt.verify(token, SECRET());
    next();
  } catch {
    next(new HttpError(401, 'Token inválido o vencido'));
  }
}

module.exports = { firmarToken, requireAuth };
