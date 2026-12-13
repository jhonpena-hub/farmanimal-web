import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import ProductCard, { iconoCategoria } from '../components/ProductCard';
import Alerta from '../components/Alerta';

export default function Inicio() {
  const [categorias, setCategorias] = useState([]);
  const [destacados, setDestacados] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.categorias(), api.productos()])
      .then(([c, p]) => { setCategorias(c); setDestacados(p.slice(0, 4)); })
      .catch(setError);
  }, []);

  return (
    <>
      <section className="hero text-white">
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <p className="text-uppercase small fw-semibold opacity-75 mb-2">Donde Torrez</p>
              <h1 className="display-5 fw-bold">Todo para el cuidado de tus animales</h1>
              <p className="lead">Purinas, medicamentos para ganado, productos para mascotas y vitaminas.
                Arma tu pedido desde el celular y te lo tenemos listo.</p>
              <Link to="/catalogo" className="btn btn-warning btn-lg mt-2">
                <i className="bi bi-grid me-2" />Ver catálogo
              </Link>
            </div>
            <div className="col-lg-5 d-none d-lg-flex justify-content-center">
              <i className="bi bi-shield-plus hero-icon" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      <div className="container my-5">
        <Alerta error={error} />
        <h2 className="h4 mb-3">Categorías</h2>
        <div className="row g-3 mb-5">
          {categorias.map((c) => (
            <div className="col-6 col-md-3" key={c.id}>
              <Link to={`/catalogo?categoria=${c.id}`} className="card categoria-card text-decoration-none h-100">
                <div className="card-body text-center">
                  <i className={`bi ${iconoCategoria(c.nombre)} fs-1 text-fa`} />
                  <h3 className="h6 mt-2 mb-1 text-dark">{c.nombre}</h3>
                  <small className="text-muted">{c.total_productos} productos</small>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <h2 className="h4 mb-3">Productos destacados</h2>
        <div className="row g-3">
          {destacados.map((p) => (
            <div className="col-12 col-sm-6 col-lg-3" key={p.id}><ProductCard producto={p} /></div>
          ))}
        </div>
      </div>
    </>
  );
}
