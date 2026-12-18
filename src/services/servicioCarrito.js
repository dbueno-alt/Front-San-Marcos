import { API } from "../config/api";
import { solicitarConSesion } from "./servicioLogin";

export async function enviarSolicitudServicios(items) {
  let respuesta;
  try {
    respuesta = await solicitarConSesion(`${API.carrito}/v1/carrito/pedidos`, {
      method: "POST",
      body: JSON.stringify({ items: items.map(({ codigo, cantidad, tipo }) => ({ tipo: tipo || "SERVICIO", codigo, cantidad })) }),
    });
  } catch {
    throw new Error("No se pudo conectar con el servicio de carrito.");
  }

  const resultado = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new Error(resultado.mensaje || "No se pudo enviar la solicitud. Inténtalo nuevamente.");
  }
  return resultado;
}
