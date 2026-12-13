import { createContext, useContext, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const raw = localStorage.getItem('fa_usuario');
    return raw ? JSON.parse(raw) : null;
  });

  async function login(email, password) {
    const { token, usuario } = await api.login(email, password);
    localStorage.setItem('fa_token', token);
    localStorage.setItem('fa_usuario', JSON.stringify(usuario));
    setUsuario(usuario);
  }

  function logout() {
    localStorage.removeItem('fa_token');
    localStorage.removeItem('fa_usuario');
    setUsuario(null);
  }

  return <AuthContext.Provider value={{ usuario, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
