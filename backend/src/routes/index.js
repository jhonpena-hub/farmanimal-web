const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const auth = require('../controllers/auth.controller');
const cat = require('../controllers/categorias.controller');
const prod = require('../controllers/productos.controller');
const ped = require('../controllers/pedidos.controller');

const r = Router();

// Salud del servicio
r.get('/health', (req, res) => res.json({ estado: 'ok', servicio: 'Farmanimal API' }));

// Autenticación
r.post('/auth/login', auth.login);
r.get('/auth/perfil', requireAuth, auth.perfil);

// Categorías (lectura pública, escritura con token)
r.get('/categorias', cat.listar);
r.get('/categorias/:id', cat.obtener);
r.post('/categorias', requireAuth, cat.crear);
r.put('/categorias/:id', requireAuth, cat.actualizar);
r.delete('/categorias/:id', requireAuth, cat.eliminar);

// Productos
r.get('/productos', prod.listar);
r.get('/productos/:id', prod.obtener);
r.post('/productos', requireAuth, prod.crear);
r.put('/productos/:id', requireAuth, prod.actualizar);
r.patch('/productos/:id/stock', requireAuth, prod.ingresarStock);
r.delete('/productos/:id', requireAuth, prod.eliminar);

// Pedidos (el cliente crea; el personal gestiona)
r.post('/pedidos', ped.crear);
r.get('/pedidos', requireAuth, ped.listar);
r.get('/pedidos/:id', requireAuth, ped.obtener);
r.put('/pedidos/:id', requireAuth, ped.actualizarEstado);
r.delete('/pedidos/:id', requireAuth, ped.eliminar);

module.exports = r;
