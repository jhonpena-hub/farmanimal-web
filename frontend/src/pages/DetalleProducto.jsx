import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, pesos } from '../services/api';
import { useCart } from '../context/CartContext';
import { iconoCategoria } from '../components/ProductCard';
import Alerta from '../components/Alerta';

export default function DetalleProducto() {
  const { id } = useParams();
  const { agregar } = useCart();
  const [p, setP] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [error, setError] = useState(null);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => { api.producto(id).then(setP).catch(setError); }, [id]);

  if (error) return <div className="container my-4"><Alerta error={error} /><Link to="/catalogo">Volver al catálogo</Link></div>;
  if (!p) return <div className="text-center py-5"><div className="spinner-border text-success" /></div>;

  return (
    <div className="container my-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/catalogo">Catálogo</Link></li>
          <li className="breadcrumb-item"><Link to={`/catalogo?categoria=${p.categoria_id}`}>{p.categoria_nombre}</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{p.nombre}</li>
        </ol>
      </nav>
      <div className="row g-4">
        <div className="col-md-5">
          <div className="producto-img producto-img-lg rounded shadow-sm">
            {p.imagen_url ? <img src={p.imagen_url} alt={p.nombre} /> : <i className={`bi ${iconoCategoria(p.categoria_nombre)}`} />}
          </div>
        </div>
        <div className="col-md-7">
          <h1 className="h2">{p.nombre}</h1>
          <p className="text-muted">{p.descripcion}</p>
          <p className="display-6 fw-bold text-fa">{pesos(p.precio)}</p>
          <table className="table table-sm w-auto">
            <tbody>
              <tr><th scope="row">Presentación</th><td>{p.presentacion || '—'}</td></tr>
              <tr><th scope="row">Dosis</th><td>{p.dosis || '—'}</td></tr>
              <tr><th scope="row">Disponibles</th><td>{p.stock}</td></tr>
            </tbody>
          </table>
          {p.stock > 0 ? (
            <div className="d-flex gap-2 align-items-center" style={{ maxWidth: 320 }}>
              <input type="number" className="form-control" min="1" max={p.stock} value={cantidad}
                aria-label="Cantidad"
                onChange={(e) => setCantidad(Math.max(1, Math.min(Number(e.target.value) || 1, p.stock)))} />
              <button className="btn btn-fa text-nowrap" onClick={() => { agregar(p, cantidad); setAgregado(true); }}>
                <i className="bi bi-cart-plus me-1" />Agregar al carrito
              </button>
            </div>
          ) : <div className="alert alert-warning">Producto agotado</div>}
          {agregado && <div className="alert alert-success mt-3">Agregado. <Link to="/carrito">Ir al carrito</Link></div>}
          <p className="small text-muted mt-3"><i className="bi bi-info-circle me-1" />
            La dosis es orientativa; consulte siempre con el médico veterinario.</p>
        </div>
      </div>
    </div>
  );
}
