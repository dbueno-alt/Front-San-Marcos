import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CLAVE_CARRITO = "san_marcos_carrito";
const ContextoCarrito = createContext(null);

function leerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");
    if (!Array.isArray(guardado)) return [];
    return guardado.filter((item) => item?.codigo && Number(item.cantidad) > 0);
  } catch {
    return [];
  }
}

export function ProveedorCarrito({ children }) {
  const [items, setItems] = useState(leerCarrito);

  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
  }, [items]);

  const agregar = (servicio) => setItems((actuales) => {
    const encontrado = actuales.find((item) => item.codigo === servicio.codigo);
    return encontrado
      ? actuales.map((item) => item.codigo === servicio.codigo
        ? { ...item, cantidad: item.cantidad + 1 }
        : item)
      : [...actuales, { ...servicio, tipo: servicio.tipo || "SERVICIO", cantidad: 1 }];
  });

  const cambiarCantidad = (codigo, cantidad) => setItems((actuales) => {
    const valor = Math.max(0, Math.min(20, Number(cantidad) || 0));
    return valor === 0
      ? actuales.filter((item) => item.codigo !== codigo)
      : actuales.map((item) => item.codigo === codigo ? { ...item, cantidad: valor } : item);
  });

  const quitar = (codigo) => setItems((actuales) => actuales.filter((item) => item.codigo !== codigo));
  const vaciar = () => setItems([]);
  const cantidadTotal = items.reduce((total, item) => total + item.cantidad, 0);
  const subtotal = items.reduce((total, item) => total + item.precio * item.cantidad, 0);

  const valor = useMemo(() => ({ items, agregar, cambiarCantidad, quitar, vaciar, cantidadTotal, subtotal }),
    [items, cantidadTotal, subtotal]);

  return <ContextoCarrito.Provider value={valor}>{children}</ContextoCarrito.Provider>;
}

export function useCarrito() {
  const contexto = useContext(ContextoCarrito);
  if (!contexto) throw new Error("useCarrito debe usarse dentro de ProveedorCarrito");
  return contexto;
}
