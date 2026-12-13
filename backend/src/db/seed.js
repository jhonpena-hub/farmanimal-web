const bcrypt = require('bcryptjs');

/** Datos iniciales de ejemplo para Farmanimal. */
module.exports = function seed(db) {
  const insUser = db.prepare('INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)');
  insUser.run('Administrador', 'admin@farmanimal.com', bcrypt.hashSync('Admin123*', 10), 'admin');
  insUser.run('Empleado', 'empleado@farmanimal.com', bcrypt.hashSync('Empleado123*', 10), 'empleado');

  const insCat = db.prepare('INSERT INTO categorias (nombre, descripcion, especie) VALUES (?, ?, ?)');
  const cats = [
    ['Purinas y concentrados', 'Alimento balanceado en bulto y reempacado', 'general'],
    ['Medicamentos bovinos', 'Productos para vacas, toros, novillos y novillas', 'bovinos'],
    ['Mascotas', 'Alimento y cuidado para perros y gatos', 'caninos/felinos'],
    ['Vitaminas y suplementos', 'Complementos nutricionales', 'general'],
  ];
  const catIds = cats.map((c) => insCat.run(...c).lastInsertRowid);

  const insProd = db.prepare(`INSERT INTO productos
    (nombre, descripcion, presentacion, dosis, precio, stock, imagen_url, categoria_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  const prods = [
    ['Purina Ganadina 40', 'Concentrado para ganado de leche', 'Bulto 40 kg', '2 kg por animal al día', 98000, 25, '', catIds[0]],
    ['Purina Ganadina reempacada', 'Concentrado reempacado por kilo', 'Bolsa 1 kg', '2 kg por animal al día', 2800, 120, '', catIds[0]],
    ['Ivermectina 1%', 'Antiparasitario inyectable', 'Frasco 500 ml', '1 cm por cada 50 kg de peso', 85000, 15, '', catIds[1]],
    ['Oxitetraciclina LA', 'Antibiótico de larga acción', 'Frasco 250 ml', '1 cm por cada 10 kg de peso', 62000, 10, '', catIds[1]],
    ['Dog Chow Adultos', 'Alimento para perros adultos', 'Bulto 22 kg', 'Según tabla del empaque', 185000, 8, '', catIds[2]],
    ['Complejo B', 'Vitaminas del complejo B inyectable', 'Frasco 100 ml', '5 cm por animal adulto', 28000, 30, '', catIds[3]],
  ];
  prods.forEach((p) => insProd.run(...p));
};
