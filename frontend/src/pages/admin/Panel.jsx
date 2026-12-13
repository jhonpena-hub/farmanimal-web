import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, pesos } from '../../services/api';
import Alerta from '../../components/Alerta';

const COLORES = { pendiente: 'warning', confirmado: 'primary', entregado: 'success', cancelado: 'secondary' };

export default function Panel() {
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  const cargar = () =>
    Promise.all([api.productos(), api.pedidos()])
      .then(([p, o]) => { setProductos(p); setPedidos(o); })
      .catch(setError);

  useEffect(() => { cargar(); }, []);

  async function ingresar(p) {
    const valor = prompt(`¿Cuántas unidades de "${p.nombre}" ingresan al inventario?`, '1');
    const cantidad = Number(valor);
    if (!valor || !Number.isInteger(cantidad) || cantidad < 1) return;
    try { await api.ingresarStock(p.id, cantidad); setAviso(`Stock de ${p.nombre} actualizado`); cargar(); }
    catch (e) { setError(e); }
  }

  async function eliminar(p) {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try { await api.eliminarProducto(p.id); setAviso('Producto eliminado'); cargar(); }
    catch (e) { setError(e); }
  }

  async function cambiarEstado(id, estado) {
    try { await api.cambiarEstadoPedido(id, estado); cargar(); }
    catch (e) { setError(e); }
  }

  const bajoStock = productos.filter((p) => p.stock <= 5).length;
  const pendientes = pedidos.filter((o) => o.estado === 'pendiente').length;
  const ventas = pedidos.filter((o) => o.estado !== 'cancelado').reduce((s, o) => s + o.total, 0);

  return (
    <div className="container my-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Panel de administración</h1>
        <div className="d-flex gap-2">
          <Link to="/admin/categorias" className="btn btn-outline-secondary"><i className="bi bi-tags me-1" />Categorías</Link>
          <Link to="/admin/productos/nuevo" className="btn btn-fa"><i className="bi bi-plus-lg me-1" />Nuevo producto</Link>
        </div>
      </div>
      <Alerta error={error} />
      <Alerta error={aviso} tipo="success" />

      <div className="row g-3 mb-4">
        {[
          ['Productos', productos.length, 'bi-box-seam'],
          ['Stock bajo (≤5)', bajoStock, 'bi-exclamation-triangle'],
          ['Pedidos pendientes', pendientes, 'bi-hourglass-split'],
          ['Ventas registradas', pesos(ventas), 'bi-cash-stack'],
        ].map(([t, v, ic]) => (
          <div className="col-6 col-lg-3" key={t}>
            <div className="card stat-card h-100"><div className="card-body">
              <i className={`bi ${ic} text-fa fs-4`} />
              <div className="fs-4 fw-bold">{v}</div><small className="text-muted">{t}</small>
            </div></div>
          </div>
        ))}
      </div>

      <h2 className="h5">Inventario</h2>
      <div className="table-responsive mb-4">
        <table className="table table-hover align-middle">
          <thead className="table-light"><tr><th>Producto</th><th>Categoría</th><th className="text-end">Precio</th><th className="text-end">Stock</th><th className="text-end">Acciones</th></tr></thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.nombre}<div className="small text-muted">{p.presentacion}</div></td>
                <td>{p.categoria_nombre}</td>
                <td className="text-end">{pesos(p.precio)}</td>
                <td className={`text-end ${p.stock <= 5 ? 'text-danger fw-bold' : ''}`}>{p.stock}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-success me-1" title="Ingresar mercancía" onClick={() => ingresar(p)}><i className="bi bi-box-arrow-in-down" /></button>
                  <Link className="btn btn-sm btn-outline-primary me-1" title="Editar" to={`/admin/productos/${p.id}`}><i className="bi bi-pencil" /></Link>
                  <button className="btn btn-sm btn-outline-danger" title="Eliminar" onClick={() => eliminar(p)}><i className="bi bi-trash" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="h5">Pedidos</h2>
      {pedidos.length === 0 ? <p className="text-muted">Aún no hay pedidos.</p> : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light"><tr><th>#</th><th>Cliente</th><th>Celular</th><th className="text-end">Total</th><th>Estado</th></tr></thead>
            <tbody>
              {pedidos.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td><td>{o.cliente_nombre}</td><td>{o.cliente_telefono}</td>
                  <td className="text-end">{pesos(o.total)}</td>
                  <td>
                    <select className={`form-select form-select-sm border-${COLORES[o.estado]}`} value={o.estado}
                      aria-label={`Estado del pedido ${o.id}`} disabled={o.estado === 'cancelado'}
                      onChange={(e) => cambiarEstado(o.id, e.target.value)}>
                      {Object.keys(COLORES).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
