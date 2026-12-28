// Usa el SQLite que ya viene incluido en Node.js (módulo node:sqlite, Node 22.13 o superior).
// No necesita compilar nada ni instalar librerías nativas.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const seed = require('./seed');

let db;

/**
 * Agrega db.transaction(fn): ejecuta fn dentro de BEGIN/COMMIT
 * y hace ROLLBACK si ocurre cualquier error.
 */
function agregarTransacciones(conexion) {
  conexion.transaction = (fn) => (...args) => {
    conexion.exec('BEGIN');
    try {
      const resultado = fn(...args);
      conexion.exec('COMMIT');
      return resultado;
    } catch (err) {
      conexion.exec('ROLLBACK');
      throw err;
    }
  };
}

/**
 * Devuelve la conexión única a SQLite (patrón singleton).
 * En pruebas (NODE_ENV=test) se usa una base en memoria para no tocar datos reales.
 */
function getDb() {
  if (db) return db;
  const file = process.env.NODE_ENV === 'test'
    ? ':memory:'
    : (process.env.DB_FILE || path.join(__dirname, '..', '..', 'database', 'farmanimal.db'));

  db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON');
  agregarTransacciones(db);

  const schema = fs.readFileSync(path.join(__dirname, '..', '..', 'database', 'schema.sql'), 'utf8');
  db.exec(schema);

  const { n } = db.prepare('SELECT COUNT(*) AS n FROM categorias').get();
  if (n === 0) seed(db);
  return db;
}

function resetDb() {
  if (db) db.close();
  db = undefined;
}

module.exports = { getDb, resetDb };
