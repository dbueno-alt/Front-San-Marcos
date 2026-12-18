import { API } from "../config/api";

export async function listarProductos() {
  const respuesta = await fetch(`${API.productos}/v1/productos`);
  if (!respuesta.ok) throw new Error("No se pudo conectar con el catálogo de productos.");
  return respuesta.json();
}
