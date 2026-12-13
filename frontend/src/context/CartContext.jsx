import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('fa_carrito') || '[]'));

  useEffect(() => {
    localStorage.setItem('fa_carrito', JSON.stringify(items));
  }, [items]);

  function agregar(producto, cantidad = 1) {
    setItems((prev) => {
      const existe = prev.find((i) => i.id === producto.id);
      if (existe) {
        return prev.map((i) =>
          i.id === producto.id ? { ...i, cantidad: Math.min(i.cantidad + cantidad, producto.stock) } : i);
      }
      return [...prev, { id: producto.id, nombre: producto.nombre, precio: producto.precio,
        presentacion: producto.presentacion, stock: producto.stock, cantidad }];
    });
  }

  const cambiarCantidad = (id, cantidad) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.stock)) } : i)));
  const quitar = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const vaciar = () => setItems([]);

  const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const unidades = items.reduce((s, i) => s + i.cantidad, 0);

  return (
    <CartContext.Provider value={{ items, agregar, cambiarCantidad, quitar, vaciar, total, unidades }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
