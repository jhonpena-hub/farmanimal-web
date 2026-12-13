const { HttpError } = require('./errors');

/**
 * Validador sencillo por esquema.
 * reglas: { campo: { required, type: 'string'|'number'|'integer'|'array', min, max, enum } }
 * parcial=true permite omitir campos (para PUT/PATCH parciales).
 */
function validar(body, reglas, parcial = false) {
  const errores = [];
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'El cuerpo de la petición debe ser un objeto JSON');
  }
  for (const [campo, r] of Object.entries(reglas)) {
    const v = body[campo];
    const vacio = v === undefined || v === null || v === '';
    if (vacio) {
      if (r.required && !parcial) errores.push(`${campo} es obligatorio`);
      continue;
    }
    if (r.type === 'string' && typeof v !== 'string') errores.push(`${campo} debe ser texto`);
    if (r.type === 'number' && (typeof v !== 'number' || Number.isNaN(v))) errores.push(`${campo} debe ser numérico`);
    if (r.type === 'integer' && !Number.isInteger(v)) errores.push(`${campo} debe ser un entero`);
    if (r.type === 'array' && !Array.isArray(v)) errores.push(`${campo} debe ser una lista`);
    if (typeof v === 'number' && r.min !== undefined && v < r.min) errores.push(`${campo} debe ser mayor o igual a ${r.min}`);
    if (typeof v === 'string' && r.min !== undefined && v.trim().length < r.min) errores.push(`${campo} debe tener al menos ${r.min} caracteres`);
    if (typeof v === 'string' && r.max !== undefined && v.length > r.max) errores.push(`${campo} admite máximo ${r.max} caracteres`);
    if (Array.isArray(v) && r.min !== undefined && v.length < r.min) errores.push(`${campo} debe tener al menos ${r.min} elemento(s)`);
    if (r.enum && !r.enum.includes(v)) errores.push(`${campo} debe ser uno de: ${r.enum.join(', ')}`);
  }
  if (errores.length) throw new HttpError(400, 'Datos inválidos', errores);
}

function idParam(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'El id debe ser un entero positivo');
  return id;
}

module.exports = { validar, idParam };
