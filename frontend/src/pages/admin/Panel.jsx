import { Fragment, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, pesos } from '../../services/api';
import Alerta from '../../components/Alerta';
import Dialogo from '../../components/Dialogo';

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

  const [dialogo, setDialogo] = useState(null); // { tipo: 'stock' | 'eliminar', producto }
  const [detalle, setDetalle] = useState({}); // pedidos abiertos: { id: pedido con items }
  const cerrarDialogo = useCallback(() => setDialogo(null), []);

  async function confirmarDialogo(cantidad) {
    const { tipo, producto: p } = dialogo;
    setDialogo(null);
    try {
      if (tipo === 'stock') {
        await api.ingresarStock(p.id, cantidad);
        setAviso(`Se ingresaron ${cantidad} unidades de ${p.nombre}`);
      } else {
        await api.eliminarProducto(p.id);
        setAviso(`Producto "${p.nombre}" eliminado`);
      }
      cargar();
    } catch (e) { setError(e); }
  }

  async function verDetalle(id) {
    if (detalle[id]) {
      const { [id]: _, ...resto } = detalle;
      return setDetalle(resto);
    }
    try { setDetalle({ ...detalle, [id]: await api.pedido(id) }); }
    catch (e) { setError(e); }
  }

  async function cambiarEstado(id, estado) {
    try {
      await api.cambiarEstadoPedido(id, estado);
      if (detalle[id]) setDetalle({ ...detalle, [id]: await api.pedido(id) });
      cargar();
    }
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
                  <button className="btn btn-sm btn-outline-success me-1" title="Ingresar mercancía" onClick={() => setDialogo({ tipo: 'stock', producto: p })}><i className="bi bi-box-arrow-in-down" /></button>
                  <Link className="btn btn-sm btn-outline-primary me-1" title="Editar" to={`/admin/productos/${p.id}`}><i className="bi bi-pencil" /></Link>
                  <button className="btn btn-sm btn-outline-danger" title="Eliminar" onClick={() => setDialogo({ tipo: 'eliminar', producto: p })}><i className="bi bi-trash" /></button>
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
            <thead className="table-light"><tr><th>#</th><th>Cliente</th><th>Celular</th><th className="text-end">Total</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {pedidos.map((o) => (
                <Fragment key={o.id}>
                <tr>
                  <td>{o.id}</td><td>{o.cliente_nombre}</td><td>{o.cliente_telefono}</td>
                  <td className="text-end">{pesos(o.total)}</td>
                  <td>
                    <select className={`form-select form-select-sm border-${COLORES[o.estado]}`} value={o.estado}
                      aria-label={`Estado del pedido ${o.id}`} disabled={o.estado === 'cancelado'}
                      onChange={(e) => cambiarEstado(o.id, e.target.value)}>
                      {Object.keys(COLORES).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-secondary text-nowrap" onClick={() => verDetalle(o.id)}
                      aria-expanded={Boolean(detalle[o.id])} aria-label={`Ver productos del pedido ${o.id}`}>
                      <i className={`bi ${detalle[o.id] ? 'bi-chevron-up' : 'bi-chevron-down'} me-1`} />Productos
                    </button>
                  </td>
                </tr>
                {detalle[o.id] && (
                  <tr className="table-light">
                    <td colSpan={6}>
                      <table className="table table-sm mb-0 bg-transparent">
                        <thead><tr><th>Producto</th><th className="text-end">Cantidad</th><th className="text-end">Precio unitario</th><th className="text-end">Subtotal</th></tr></thead>
                        <tbody>
                          {detalle[o.id].items.map((it) => (
                            <tr key={it.producto_id}>
                              <td>{it.nombre}</td><td className="text-end">{it.cantidad}</td>
                              <td className="text-end">{pesos(it.precio_unitario)}</td><td className="text-end">{pesos(it.subtotal)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialogo
        abierto={Boolean(dialogo)}
        titulo={dialogo?.tipo === 'stock' ? 'Ingreso de mercancía' : 'Eliminar producto'}
        mensaje={dialogo?.tipo === 'stock'
          ? `${dialogo.producto.nombre} · stock actual: ${dialogo.producto.stock}`
          : dialogo && `¿Seguro que desea eliminar "${dialogo.producto.nombre}"? Esta acción no se puede deshacer.`}
        campoNumero={dialogo?.tipo === 'stock' ? 'Unidades que ingresan' : null}
        textoConfirmar={dialogo?.tipo === 'stock' ? 'Ingresar' : 'Eliminar'}
        variante={dialogo?.tipo === 'stock' ? 'fa' : 'danger'}
        onConfirmar={confirmarDialogo}
        onCancelar={cerrarDialogo}
      />
    </div>
  );
}
