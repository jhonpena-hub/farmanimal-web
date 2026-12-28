import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const { unidades } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [abierto, setAbierto] = useState(false);

  // En celular, el menú se cierra solo al cambiar de página
  useEffect(() => { setAbierto(false); }, [pathname]);

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-fa sticky-top shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-heart-pulse-fill me-2" />Farmanimal
        </Link>
        <button className="navbar-toggler" type="button" onClick={() => setAbierto(!abierto)}
          aria-controls="menu" aria-expanded={abierto} aria-label="Abrir menú">
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${abierto ? 'show' : ''}`} id="menu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/" end>Inicio</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/catalogo">Catálogo</NavLink></li>
            {usuario && <li className="nav-item"><NavLink className="nav-link" to="/admin">Panel</NavLink></li>}
          </ul>
          <div className="d-flex align-items-center gap-2">
            <Link to="/carrito" className="btn btn-light position-relative" aria-label="Ver carrito">
              <i className="bi bi-cart3" />
              {unidades > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark">
                  {unidades}
                </span>
              )}
            </Link>
            {usuario ? (
              <button className="btn btn-outline-light" onClick={() => { logout(); navigate('/'); }}>
                <i className="bi bi-box-arrow-right me-1" />Salir
              </button>
            ) : (
              <Link to="/login" className="btn btn-outline-light"><i className="bi bi-person me-1" />Ingresar</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
