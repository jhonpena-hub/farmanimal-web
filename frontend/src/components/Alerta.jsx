export default function Alerta({ error, tipo = 'danger' }) {
  if (!error) return null;
  const mensaje = typeof error === 'string' ? error : error.message;
  const detalles = error.detalles || [];
  return (
    <div className={`alert alert-${tipo}`} role="alert">
      {mensaje}
      {detalles.length > 0 && <ul className="mb-0 mt-1">{detalles.map((d) => <li key={d}>{d}</li>)}</ul>}
    </div>
  );
}
