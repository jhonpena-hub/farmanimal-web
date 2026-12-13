// Servicio central para consumir la API REST de Farmanimal
const BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error || `Error ${status}`);
    this.status = status;
    this.detalles = body?.detalles || [];
  }
}

async function http(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = localStorage.getItem('fa_token');
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const api = {
  login: (email, password) => http('/auth/login', { method: 'POST', body: { email, password } }),

  categorias: () => http('/categorias'),
  crearCategoria: (c) => http('/categorias', { method: 'POST', body: c, auth: true }),
  actualizarCategoria: (id, c) => http(`/categorias/${id}`, { method: 'PUT', body: c, auth: true }),
  eliminarCategoria: (id) => http(`/categorias/${id}`, { method: 'DELETE', auth: true }),

  productos: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return http(`/productos${qs ? `?${qs}` : ''}`);
  },
  producto: (id) => http(`/productos/${id}`),
  crearProducto: (p) => http('/productos', { method: 'POST', body: p, auth: true }),
  actualizarProducto: (id, p) => http(`/productos/${id}`, { method: 'PUT', body: p, auth: true }),
  ingresarStock: (id, cantidad) => http(`/productos/${id}/stock`, { method: 'PATCH', body: { cantidad }, auth: true }),
  eliminarProducto: (id) => http(`/productos/${id}`, { method: 'DELETE', auth: true }),

  crearPedido: (p) => http('/pedidos', { method: 'POST', body: p }),
  pedidos: () => http('/pedidos', { auth: true }),
  pedido: (id) => http(`/pedidos/${id}`, { auth: true }),
  cambiarEstadoPedido: (id, estado) => http(`/pedidos/${id}`, { method: 'PUT', body: { estado }, auth: true }),
};

export const pesos = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
