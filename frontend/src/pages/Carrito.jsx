import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, pesos } from '../services/api';
import { useCart } from '../context/CartContext';
import Alerta from '../components/Alerta';

const TELEFONO_TIENDA = '573212479748';

export default function Carrito() {
  const { items, cambiarCantidad, quitar, vaciar, total } = useCart();
  const [form, setForm] = useState({ cliente_nombre: '', cliente_telefono: '' });
  const [validado, setValidado] = useState(false);
  const [error, setError] = useState(null);
  const [pedido, setPedido] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setValidado(true);
    if (!e.currentTarget.checkValidity()) return; // validación en cliente (HTML5 + Bootstrap)
    setEnviando(true);
    setError(null);
    try {
      const nuevo = await api.crearPedido({
        ...form,
        items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
      });
      setPedido(nuevo);
      vaciar();
    } catch (err) {
      setError(err);
    } finally {
      setEnviando(false);
    }
  }

  if (pedido) {
    const texto = encodeURIComponent(
      `Hola Farmanimal, hice el pedido #${pedido.id} por ${pesos(pedido.total)} a nombre de ${pedido.cliente_nombre}.`);
    return (
      <div className="container my-5 text-center" style={{ maxWidth: 560 }}>
        <i className="bi bi-check-circle-fill text-success display-1" />
        <h1 className="h3 mt-3">¡Pedido #{pedido.id} recibido!</h1>
        <p>Total: <strong>{pesos(pedido.total)}</strong>. Te contactaremos al {pedido.cliente_telefono}.</p>
        <a className="btn btn-success" href={`https://wa.me/${TELEFONO_TIENDA}?text=${texto}`} target="_blank" rel="noreferrer">
          <i className="bi bi-whatsapp me-1" />Avisar por WhatsApp
        </a>
        <div className="mt-3"><Link to="/catalogo">Seguir comprando</Link></div>
      </div>
    );
  }

  return (
    <div className="container my-4">
      <h1 className="h3 mb-3">Carrito</h1>
      {items.length === 0 ? (
        <p className="text-muted">Tu carrito está vacío. <Link to="/catalogo">Ir al catálogo</Link></p>
      ) : (
        <div className="row g-4">
          <div className="col-lg-7">
            <ul className="list-group">
              {items.map((i) => (
                <li key={i.id} className="list-group-item d-flex flex-wrap align-items-center gap-2">
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{i.nombre}</div>
                    <small className="text-muted">{i.presentacion} · {pesos(i.precio)}</small>
                  </div>
                  <input type="number" className="form-control form-control-sm" style={{ width: 80 }}
                    min="1" max={i.stock} value={i.cantidad} aria-label={`Cantidad de ${i.nombre}`}
                    onChange={(e) => cambiarCantidad(i.id, Number(e.target.value) || 1)} />
                  <span className="fw-bold" style={{ minWidth: 100, textAlign: 'right' }}>{pesos(i.precio * i.cantidad)}</span>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => quitar(i.id)} aria-label={`Quitar ${i.nombre}`}>
                    <i className="bi bi-trash" />
                  </button>
                </li>
              ))}
              <li className="list-group-item d-flex justify-content-between fs-5">
                <span>Total</span><strong className="text-fa">{pesos(total)}</strong>
              </li>
            </ul>
          </div>
          <div className="col-lg-5">
            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="h5">Datos para el pedido</h2>
                <Alerta error={error} />
                <form noValidate className={validado ? 'was-validated' : ''} onSubmit={enviar}>
                  <div className="mb-3">
                    <label htmlFor="nombre" className="form-label">Nombre completo</label>
                    <input id="nombre" className="form-control" required minLength={3} maxLength={100}
                      value={form.cliente_nombre} onChange={(e) => setForm({ ...form, cliente_nombre: e.target.value })} />
                    <div className="invalid-feedback">Escribe tu nombre (mínimo 3 letras).</div>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="telefono" className="form-label">Celular</label>
                    <input id="telefono" type="tel" className="form-control" required pattern="[0-9]{7,15}"
                      value={form.cliente_telefono} onChange={(e) => setForm({ ...form, cliente_telefono: e.target.value })} />
                    <div className="invalid-feedback">Solo números, entre 7 y 15 dígitos.</div>
                  </div>
                  <button className="btn btn-fa w-100" disabled={enviando}>
                    {enviando ? 'Enviando...' : 'Confirmar pedido'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
