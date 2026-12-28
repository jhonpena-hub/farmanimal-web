# Farmanimal · Sitio web full-stack

Catálogo y sistema de pedidos para la veterinaria **Farmanimal (Donde Torrez)**.
Proyecto del ACA de **Desarrollo Web** (CUN). Docente: Pedro Daniel Ospina Arias.

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite + React Router + Bootstrap 5 |
| Backend | Node.js 22 + Express (API REST) + JWT |
| Base de datos | SQLite (módulo node:sqlite incluido en Node.js, sin compilar nada) |
| Pruebas | Jest + Supertest (16 casos), Postman/Newman (16 peticiones, 38 aserciones), Playwright E2E (6 flujos) |

![Arquitectura](docs/arquitectura.png)

## Cómo ejecutarlo

Requisitos: **Node.js 22.13 o superior** (recomendado: la versión LTS de nodejs.org) y Git.

```bash
# 1. Backend (terminal 1)
cd backend
npm install
npm run dev          # API en http://localhost:3000/api (crea la BD y datos de ejemplo)

# 2. Frontend (terminal 2)
cd frontend
npm install
npm run dev          # Sitio en http://localhost:5173
```

Usuarios de prueba:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@farmanimal.com | Admin123* |
| Empleado | empleado@farmanimal.com | Empleado123* |

## Pruebas

```bash
cd backend && npm test                 # Jest + Supertest (BD en memoria)

# Postman: importar postman/Farmanimal.postman_collection.json y ejecutar con el Runner,
# o por consola (con el backend corriendo):
npx newman run postman/Farmanimal.postman_collection.json

cd frontend && npx playwright install chromium && npm run test:e2e   # con el backend corriendo
```

Las salidas y capturas de la última ejecución están en `evidencias/`.

## Vistas del frontend

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Inicio: categorías y destacados | Público |
| `/catalogo` | Catálogo con búsqueda y filtro por categoría | Público |
| `/producto/:id` | Detalle: presentación, dosis, stock | Público |
| `/carrito` | Carrito y formulario de pedido (validación en cliente) + aviso por WhatsApp | Público |
| `/login` | Ingreso del personal | Público |
| `/admin` | Panel: indicadores, inventario, ingreso de mercancía, pedidos | Con sesión |
| `/admin/productos/nuevo` y `/admin/productos/:id` | Formulario de creación/edición | Con sesión |
| `/admin/categorias` | CRUD de categorías | Con sesión |

## Documentación de endpoints

Base: `http://localhost:3000/api` · 🔒 = requiere `Authorization: Bearer <token>`

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/health` | Estado del servicio | 200 |
| POST | `/auth/login` | `{email, password}` → `{token, usuario}` | 200, 400, 401 |
| GET | `/auth/perfil` 🔒 | Datos del usuario de la sesión | 200, 401 |
| GET | `/categorias` | Lista con `total_productos` | 200 |
| GET | `/categorias/:id` | Una categoría | 200, 400, 404 |
| POST | `/categorias` 🔒 | `{nombre, descripcion?, especie?}` | 201, 400, 401 |
| PUT | `/categorias/:id` 🔒 | Actualización parcial | 200, 400, 404 |
| DELETE | `/categorias/:id` 🔒 | Solo si no tiene productos | 200, 400, 404 |
| GET | `/productos?q=&categoria=` | Lista con búsqueda y filtro | 200 |
| GET | `/productos/:id` | Un producto con su categoría | 200, 400, 404 |
| POST | `/productos` 🔒 | `{nombre, precio, categoria_id, descripcion?, presentacion?, dosis?, stock?, imagen_url?}` | 201, 400, 401 |
| PUT | `/productos/:id` 🔒 | Actualización parcial | 200, 400, 404 |
| PATCH | `/productos/:id/stock` 🔒 | Ingreso de mercancía `{cantidad}` | 200, 400, 404 |
| DELETE | `/productos/:id` 🔒 | Solo si no tiene pedidos | 200, 400, 404 |
| POST | `/pedidos` | `{cliente_nombre, cliente_telefono, items:[{producto_id, cantidad}]}`. Valida stock, calcula el total y descuenta inventario en una transacción | 201, 400 |
| GET | `/pedidos` 🔒 | Lista de pedidos | 200, 401 |
| GET | `/pedidos/:id` 🔒 | Pedido con sus ítems | 200, 404 |
| PUT | `/pedidos/:id` 🔒 | `{estado}`: pendiente, confirmado, entregado, cancelado (cancelar devuelve el stock) | 200, 400, 404 |
| DELETE | `/pedidos/:id` 🔒 | Elimina el pedido | 200, 404 |

Errores con formato uniforme: `{ "error": "mensaje", "detalles": ["..."] }`. JSON mal formado → 400; ruta inexistente → 404; fallo no controlado → 500.

## Base de datos

Script: `backend/database/schema.sql` · Datos iniciales: `backend/src/db/seed.js`

![MER](docs/mer.png)

## Estructura

```
farmanimal-web/
├── backend/
│   ├── database/schema.sql
│   ├── src/
│   │   ├── app.js, server.js
│   │   ├── routes/index.js
│   │   ├── controllers/   (auth, categorias, productos, pedidos)
│   │   ├── middleware/    (auth JWT, validate, errors)
│   │   └── db/            (connection, seed)
│   └── tests/api.test.js
├── frontend/
│   ├── src/
│   │   ├── services/api.js
│   │   ├── context/       (AuthContext, CartContext)
│   │   ├── components/    (Navbar, ProductCard, Alerta, RutaProtegida)
│   │   └── pages/         (Inicio, Catalogo, DetalleProducto, Carrito, Login, admin/*)
│   └── e2e/flujos.spec.js
├── postman/Farmanimal.postman_collection.json
├── docs/        (diagramas)
└── evidencias/  (resultados y capturas de pruebas)
```

## Trabajo en equipo (Git)

| Integrante | Rol | Carpeta / rama principal |
|---|---|---|
| Integrante 1 | Backend y base de datos | `backend/` · rama `feature/backend` |
| Integrante 2 | Frontend y diseño responsivo | `frontend/` · rama `feature/frontend` |
| Integrante 3 | QA / Pruebas y documentación | `backend/tests`, `postman/`, `frontend/e2e`, `docs/` · rama `feature/pruebas` |

Flujo: cada integrante trabaja en su rama, hace commits pequeños con mensajes claros
(`feat: CRUD de productos`, `test: casos de pedidos`) y abre un Pull Request hacia `main`,
que revisa otro integrante.

## Despliegue (opcional)

- Backend: Render o Railway (`npm start`, variable `JWT_SECRET`).
- Frontend: Netlify o Vercel (`npm run build`, carpeta `dist`, variable `VITE_API_URL` con la URL pública del backend + `/api`).
