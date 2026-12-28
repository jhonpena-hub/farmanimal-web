import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import Alerta from '../../components/Alerta';
import Dialogo from '../../components/Dialogo';

const VACIA = { nombre: '', descripcion: '', especie: '' };

export default function Categorias() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VACIA);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState(null);

  const cargar = () => api.categorias().then(setLista).catch(setError);
  useEffect(() => { cargar(); }, []);

  async function guardar(e) {
    e.preventDefault();
    setError(null);
    if (form.nombre.trim().length < 3) return setError('El nombre debe tener al menos 3 caracteres');
    try {
      if (editId) await api.actualizarCategoria(editId, form);
      else await api.crearCategoria(form);
      setForm(VACIA); setEditId(null); cargar();
    } catch (err) { setError(err); }
  }

  const [porEliminar, setPorEliminar] = useState(null);
  const cancelar = useCallback(() => setPorEliminar(null), []);

  async function eliminar() {
    const c = porEliminar;
    setPorEliminar(null);
    try { await api.eliminarCategoria(c.id); cargar(); } catch (err) { setError(err); }
  }

  return (
    <div className="container my-4">
      <Link to="/admin" className="small"><i className="bi bi-arrow-left" /> Volver al panel</Link>
      <h1 className="h3 my-3">Categorías</h1>
      <Alerta error={error} />
      <form className="row g-2 mb-4" onSubmit={guardar}>
        <div className="col-md-4"><input className="form-control" placeholder="Nombre *" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} aria-label="Nombre" /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Descripción" value={form.descripcion || ''} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} aria-label="Descripción" /></div>
        <div className="col-md-2"><input className="form-control" placeholder="Especie" value={form.especie || ''} onChange={(e) => setForm({ ...form, especie: e.target.value })} aria-label="Especie" /></div>
        <div className="col-md-2 d-flex gap-1">
          <button className="btn btn-fa flex-fill">{editId ? 'Actualizar' : 'Agregar'}</button>
          {editId && <button type="button" className="btn btn-outline-secondary" onClick={() => { setEditId(null); setForm(VACIA); }}>✕</button>}
        </div>
      </form>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead className="table-light"><tr><th>Nombre</th><th>Descripción</th><th>Especie</th><th className="text-end">Productos</th><th /></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <td>{c.nombre}</td><td>{c.descripcion}</td><td>{c.especie}</td>
                <td className="text-end">{c.total_productos}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-primary me-1" onClick={() => { setEditId(c.id); setForm({ nombre: c.nombre, descripcion: c.descripcion, especie: c.especie }); }}><i className="bi bi-pencil" /></button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => setPorEliminar(c)}><i className="bi bi-trash" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialogo
        abierto={Boolean(porEliminar)}
        titulo="Eliminar categoría"
        mensaje={porEliminar && `¿Seguro que desea eliminar la categoría "${porEliminar.nombre}"?`}
        textoConfirmar="Eliminar"
        variante="danger"
        onConfirmar={eliminar}
        onCancelar={cancelar}
      />
    </div>
  );
}
