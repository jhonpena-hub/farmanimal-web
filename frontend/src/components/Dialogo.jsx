import { useEffect, useRef, useState } from 'react';

/**
 * Ventana modal con el diseño de Bootstrap (reemplaza prompt() y confirm() del navegador).
 * Si se pasa `campoNumero`, muestra un campo numérico y lo valida antes de confirmar.
 */
export default function Dialogo({
  abierto, titulo, mensaje, textoConfirmar = 'Aceptar', variante = 'fa',
  campoNumero = null, onConfirmar, onCancelar,
}) {
  const [valor, setValor] = useState('1');
  const [error, setError] = useState('');
  const campo = useRef(null);

  useEffect(() => {
    if (!abierto) return;
    setValor('1');
    setError('');
    setTimeout(() => campo.current?.select(), 50);
    const alTeclear = (e) => { if (e.key === 'Escape') onCancelar(); };
    document.addEventListener('keydown', alTeclear);
    return () => document.removeEventListener('keydown', alTeclear);
  }, [abierto, onCancelar]);

  if (!abierto) return null;

  function confirmar(e) {
    e.preventDefault();
    if (campoNumero) {
      const n = Number(valor);
      if (!Number.isInteger(n) || n < 1) return setError('Escriba un número entero mayor que 0.');
      onConfirmar(n);
    } else {
      onConfirmar();
    }
  }

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onCancelar} />
      <div className="modal fade show d-block" role="dialog" aria-modal="true" aria-labelledby="dialogo-titulo" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content" onSubmit={confirmar} noValidate>
            <div className="modal-header">
              <h2 className="modal-title h5" id="dialogo-titulo">{titulo}</h2>
              <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCancelar} />
            </div>
            <div className="modal-body">
              {mensaje && <p className={campoNumero ? 'mb-2' : 'mb-0'}>{mensaje}</p>}
              {campoNumero && (
                <>
                  <label htmlFor="dialogo-numero" className="form-label">{campoNumero}</label>
                  <input id="dialogo-numero" ref={campo} type="number" min="1" step="1"
                    className={`form-control ${error ? 'is-invalid' : ''}`}
                    value={valor} onChange={(e) => { setValor(e.target.value); setError(''); }} />
                  <div className="invalid-feedback">{error}</div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>
              <button type="submit" className={`btn btn-${variante}`}>{textoConfirmar}</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
