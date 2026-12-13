import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import RutaProtegida from './components/RutaProtegida';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import Login from './pages/Login';
import Panel from './pages/admin/Panel';
import ProductoForm from './pages/admin/ProductoForm';
import Categorias from './pages/admin/Categorias';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/catalogo" element={<Catalogo />} />
              <Route path="/producto/:id" element={<DetalleProducto />} />
              <Route path="/carrito" element={<Carrito />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<RutaProtegida><Panel /></RutaProtegida>} />
              <Route path="/admin/productos/nuevo" element={<RutaProtegida><ProductoForm /></RutaProtegida>} />
              <Route path="/admin/productos/:id" element={<RutaProtegida><ProductoForm /></RutaProtegida>} />
              <Route path="/admin/categorias" element={<RutaProtegida><Categorias /></RutaProtegida>} />
              <Route path="*" element={<div className="container my-5"><h1 className="h4">Página no encontrada</h1></div>} />
            </Routes>
          </main>
          <footer className="bg-dark text-white-50 py-3 mt-5">
            <div className="container small d-flex flex-wrap justify-content-between">
              <span>© 2026 Farmanimal · Donde Torrez</span>
              <a className="text-white-50" href="https://wa.me/573212479748" target="_blank" rel="noreferrer">
                <i className="bi bi-whatsapp me-1" />321 247 9748
              </a>
            </div>
          </footer>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
