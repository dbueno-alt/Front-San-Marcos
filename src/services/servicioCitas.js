import { solicitarConSesion } from "./servicioLogin";

const ACTIVIDADES_API_URL =
  import.meta.env.VITE_ACTIVIDADES_API_URL || "http://localhost:8082/api";
const RUTA_CITAS = `${ACTIVIDADES_API_URL}/v1/citas`;
const RUTA_ADMIN_CITAS = `${ACTIVIDADES_API_URL}/v1/admin/citas`;
const RUTA_VETERINARIO_CITAS = `${ACTIVIDADES_API_URL}/v1/veterinario/citas`;

async function mensajeError(respuesta) {
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (typeof cuerpo.error === "string") return cuerpo.error;
  if (typeof cuerpo.mensaje === "string") return cuerpo.mensaje;

  const mensajesPorEstado = {
    400: "Revisa los datos ingresados e inténtalo nuevamente.",
    401: "Tu sesión venció. Inicia sesión nuevamente para continuar.",
    403: "Tu cuenta no tiene permiso para realizar esta acción.",
    404: "No se encontró la cita solicitada.",
  };

  return mensajesPorEstado[respuesta.status]
    || "No se pudo completar la solicitud de citas. Inténtalo nuevamente.";
}

async function solicitar(ruta, opciones = {}, rutaBase = RUTA_CITAS) {
  let respuesta;
  try {
    respuesta = await solicitarConSesion(`${rutaBase}${ruta}`, opciones);
  } catch {
    throw new Error("No se pudo conectar con el servicio de citas.");
  }

  if (!respuesta.ok) {
    throw new Error(await mensajeError(respuesta));
  }

  return respuesta.status === 204 ? null : respuesta.json();
}

export const listarCitas = () => solicitar("");

export const listarHistorialCitas = () => solicitar("/historial");

export const obtenerCita = (id) => solicitar(`/${id}`);

export const crearCita = (cita) =>
  solicitar("", { method: "POST", body: JSON.stringify(cita) });

export const actualizarCita = (id, cita) =>
  solicitar(`/${id}`, { method: "PUT", body: JSON.stringify(cita) });

export const archivarCita = (id) => solicitar(`/${id}`, { method: "DELETE" });

export const listarTodasLasCitasAdmin = () => solicitar("", {}, RUTA_ADMIN_CITAS);

export const actualizarEstadoCitaAdmin = (id, estado) =>
  solicitar(`/${id}/estado`, {
    method: "PUT",
    body: JSON.stringify({ estado }),
  }, RUTA_ADMIN_CITAS);

export const actualizarCitaAdmin = (id, datos) =>
  solicitar(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  }, RUTA_ADMIN_CITAS);

export const listarCitasVeterinario = () =>
  solicitar("", {}, RUTA_VETERINARIO_CITAS);

export const registrarAtencionVeterinario = (id, datosAtencion) =>
  solicitar(`/${id}/atencion`, {
    method: "PUT",
    body: JSON.stringify(datosAtencion),
  }, RUTA_VETERINARIO_CITAS);
