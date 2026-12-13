const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const seed = require('./seed');

let db;

/**
 * Devuelve la conexión única a SQLite (patrón singleton).
 * En pruebas (NODE_ENV=test) se usa una base en memoria para no tocar datos reales.
 */
function getDb() {
  if (db) return db;
  const file = process.env.NODE_ENV === 'test'
    ? ':memory:'
    : (process.env.DB_FILE || path.join(__dirname, '..', '..', 'database', 'farmanimal.db'));

  db = new Database(file);
  db.pragma('foreign_keys = ON');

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
