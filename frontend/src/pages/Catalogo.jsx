import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import Alerta from '../components/Alerta';

export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [texto, setTexto] = useState(params.get('q') || '');

  const categoria = params.get('categoria') || '';
  const q = params.get('q') || '';

  useEffect(() => { api.categorias().then(setCategorias).catch(setError); }, []);

  useEffect(() => {
    setCargando(true);
    api.productos({ categoria, q })
      .then(setProductos)
      .catch(setError)
      .finally(() => setCargando(false));
  }, [categoria, q]);

  function actualizar(nuevo) {
    const p = { categoria, q, ...nuevo };
    setParams(Object.fromEntries(Object.entries(p).filter(([, v]) => v)));
  }

  return (
    <div className="container my-4">
      <h1 className="h3 mb-3">Catálogo</h1>
      <form className="row g-2 mb-4" onSubmit={(e) => { e.preventDefault(); actualizar({ q: texto.trim() }); }}>
        <div className="col-12 col-md-6">
          <div className="input-group">
            <span className="input-group-text"><i className="bi bi-search" /></span>
            <input className="form-control" placeholder="Buscar producto..." value={texto}
              onChange={(e) => setTexto(e.target.value)} aria-label="Buscar producto" />
            <button className="btn btn-fa" type="submit">Buscar</button>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <select className="form-select" value={categoria} aria-label="Filtrar por categoría"
            onChange={(e) => actualizar({ categoria: e.target.value })}>
            <option value="">Todas las categorías</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        {(q || categoria) && (
          <div className="col-12 col-md-2">
            <button type="button" className="btn btn-outline-secondary w-100"
              onClick={() => { setTexto(''); setParams({}); }}>Limpiar</button>
          </div>
        )}
      </form>

      <Alerta error={error} />
      {cargando ? (
        <div className="text-center py-5"><div className="spinner-border text-success" role="status" /></div>
      ) : productos.length === 0 ? (
        <p className="text-muted">No se encontraron productos.</p>
      ) : (
        <div className="row g-3">
          {productos.map((p) => (
            <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={p.id}><ProductCard producto={p} /></div>
          ))}
        </div>
      )}
    </div>
  );
}
