import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import Alerta from '../../components/Alerta';

const VACIO = { nombre: '', descripcion: '', presentacion: '', dosis: '', precio: '', stock: '0', imagen_url: '', categoria_id: '' };

/** Formulario de creación / edición de productos (validación en cliente + servidor). */
export default function ProductoForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(VACIO);
  const [categorias, setCategorias] = useState([]);
  const [validado, setValidado] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.categorias().then(setCategorias).catch(setError);
    if (editando) {
      api.producto(id).then((p) => setForm({
        ...VACIO, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v ?? ''])),
        precio: String(p.precio), stock: String(p.stock), categoria_id: String(p.categoria_id),
      })).catch(setError);
    }
  }, [id, editando]);

  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    setValidado(true);
    if (!e.currentTarget.checkValidity()) return;
    const datos = {
      nombre: form.nombre.trim(), descripcion: form.descripcion, presentacion: form.presentacion,
      dosis: form.dosis, imagen_url: form.imagen_url,
      precio: Number(form.precio), stock: Number(form.stock), categoria_id: Number(form.categoria_id),
    };
    try {
      if (editando) await api.actualizarProducto(id, datos);
      else await api.crearProducto(datos);
      navigate('/admin');
    } catch (err) {
      setError(err);
    }
  }

  return (
    <div className="container my-4" style={{ maxWidth: 760 }}>
      <h1 className="h3 mb-3">{editando ? 'Editar producto' : 'Nuevo producto'}</h1>
      <Alerta error={error} />
      <form noValidate className={`card card-body shadow-sm ${validado ? 'was-validated' : ''}`} onSubmit={guardar}>
        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label" htmlFor="nombre">Nombre *</label>
            <input id="nombre" className="form-control" required minLength={3} maxLength={120} value={form.nombre} onChange={set('nombre')} />
            <div className="invalid-feedback">Mínimo 3 caracteres.</div>
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="categoria">Categoría *</label>
            <select id="categoria" className="form-select" required value={form.categoria_id} onChange={set('categoria_id')}>
              <option value="">Seleccione...</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <div className="invalid-feedback">Seleccione una categoría.</div>
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="descripcion">Descripción</label>
            <textarea id="descripcion" className="form-control" rows="2" maxLength={500} value={form.descripcion} onChange={set('descripcion')} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="presentacion">Presentación / gramaje</label>
            <input id="presentacion" className="form-control" placeholder="Ej: Bulto 40 kg" value={form.presentacion} onChange={set('presentacion')} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="dosis">Dosis</label>
            <input id="dosis" className="form-control" placeholder="Ej: 1 cm por cada 50 kg" value={form.dosis} onChange={set('dosis')} />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="precio">Precio (COP) *</label>
            <input id="precio" type="number" className="form-control" required min="0" step="50" value={form.precio} onChange={set('precio')} />
            <div className="invalid-feedback">Ingrese un precio válido (≥ 0).</div>
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="stock">Stock *</label>
            <input id="stock" type="number" className="form-control" required min="0" step="1" value={form.stock} onChange={set('stock')} />
            <div className="invalid-feedback">Entero mayor o igual a 0.</div>
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="imagen">URL de imagen</label>
            <input id="imagen" type="text" className="form-control" placeholder="/productos/foto.jpg o https://..."
              pattern="(https?://|/).+" value={form.imagen_url} onChange={set('imagen_url')} />
            <div className="invalid-feedback">Use /productos/archivo.jpg o una dirección que empiece por https://</div>
          </div>
        </div>
        <div className="d-flex gap-2 mt-4">
          <button className="btn btn-fa"><i className="bi bi-save me-1" />Guardar</button>
          <Link to="/admin" className="btn btn-outline-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  );
}
