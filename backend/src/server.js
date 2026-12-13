require('dotenv').config();
const app = require('./app');
const { getDb } = require('./db/connection');

const PORT = process.env.PORT || 3000;
getDb(); // crea tablas y datos iniciales si no existen

app.listen(PORT, () => {
  console.log(`Farmanimal API escuchando en http://localhost:${PORT}/api`);
});
