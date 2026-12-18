import { API } from "../config/api";

export async function listarServiciosCatalogo() {
  const respuesta = await fetch(`${API.servicios}/v1/servicios`);
  if (!respuesta.ok) throw new Error("No se pudo cargar el catálogo de servicios.");
  return respuesta.json();
}
