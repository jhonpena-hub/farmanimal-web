import { useState } from 'react';
import { iconoCategoria } from './ProductCard';

/** Muestra la foto del producto; si no hay URL o la imagen no carga, muestra el icono de la categoría. */
export default function ImagenProducto({ producto, grande = false }) {
  const [fallo, setFallo] = useState(false);
  const usarFoto = producto.imagen_url && !fallo;

  return (
    <div className={`producto-img ${grande ? 'producto-img-lg rounded shadow-sm' : ''}`}>
      {usarFoto
        ? <img src={producto.imagen_url} alt={producto.nombre} onError={() => setFallo(true)} />
        : <i className={`bi ${iconoCategoria(producto.categoria_nombre)}`} aria-hidden="true" />}
    </div>
  );
}
