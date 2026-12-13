import { Link } from 'react-router-dom';
import { pesos } from '../services/api';
import { useCart } from '../context/CartContext';

export const iconoCategoria = (nombre = '') => {
  const n = nombre.toLowerCase();
  if (n.includes('purina') || n.includes('concentrado')) return 'bi-basket2-fill';
  if (n.includes('bovino')) return 'bi-capsule';
  if (n.includes('mascota')) return 'bi-heart-fill';
  if (n.includes('vitamina')) return 'bi-droplet-fill';
  return 'bi-box-seam';
};

export default function ProductCard({ producto }) {
  const { agregar } = useCart();
  const agotado = producto.stock === 0;

  return (
    <div className="card h-100 shadow-sm producto-card">
      <div className="producto-img">
        {producto.imagen_url
          ? <img src={producto.imagen_url} alt={producto.nombre} />
          : <i className={`bi ${iconoCategoria(producto.categoria_nombre)}`} aria-hidden="true" />}
      </div>
      <div className="card-body d-flex flex-column">
        <span className="badge bg-fa-soft text-fa mb-2 align-self-start">{producto.categoria_nombre}</span>
        <h5 className="card-title mb-1">{producto.nombre}</h5>
        <p className="text-muted small mb-2">{producto.presentacion}</p>
        <p className="fs-5 fw-bold text-fa mb-1">{pesos(producto.precio)}</p>
        <p className={`small mb-3 ${agotado ? 'text-danger' : 'text-success'}`}>
          {agotado ? 'Agotado' : `${producto.stock} disponibles`}
        </p>
        <div className="mt-auto d-flex gap-2">
          <Link to={`/producto/${producto.id}`} className="btn btn-outline-secondary btn-sm flex-fill">Ver detalle</Link>
          <button className="btn btn-fa btn-sm flex-fill" disabled={agotado} onClick={() => agregar(producto)}>
            <i className="bi bi-cart-plus me-1" />Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
