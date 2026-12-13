import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alerta from '../components/Alerta';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validado, setValidado] = useState(false);
  const [error, setError] = useState(null);

  async function enviar(e) {
    e.preventDefault();
    setValidado(true);
    if (!e.currentTarget.checkValidity()) return;
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err);
    }
  }

  return (
    <div className="container my-5" style={{ maxWidth: 420 }}>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h1 className="h4 mb-1"><i className="bi bi-lock me-2" />Ingreso del personal</h1>
          <p className="text-muted small">Solo para administrador y empleados de Farmanimal.</p>
          <Alerta error={error} />
          <form noValidate className={validado ? 'was-validated' : ''} onSubmit={enviar}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Correo</label>
              <input id="email" type="email" className="form-control" required value={email}
                onChange={(e) => setEmail(e.target.value)} />
              <div className="invalid-feedback">Escribe un correo válido.</div>
            </div>
            <div className="mb-3">
              <label htmlFor="password" className="form-label">Contraseña</label>
              <input id="password" type="password" className="form-control" required minLength={6} value={password}
                onChange={(e) => setPassword(e.target.value)} />
              <div className="invalid-feedback">Mínimo 6 caracteres.</div>
            </div>
            <button className="btn btn-fa w-100">Ingresar</button>
          </form>
        </div>
      </div>
    </div>
  );
}
