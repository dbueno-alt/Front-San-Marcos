// Configuración central del front. Lee las mismas variables de entorno que ya usan
// los servicios existentes (servicioLogin.js y servicioCitas.js); no cambia su comportamiento.
const env = import.meta.env ?? {};

export const API = {
  // Microservicio de autenticación (usado por src/services/servicioLogin.js)
  auth: env.VITE_AUTH_API_URL || "http://localhost:8081/api",
  // Microservicio de actividades / citas (usado por src/services/servicioCitas.js)
  actividades: env.VITE_ACTIVIDADES_API_URL || "http://localhost:8082/api",
  servicios: env.VITE_SERVICIOS_API_URL || "http://localhost:8083/api",
  carrito: env.VITE_CARRITO_API_URL || "http://localhost:8084/api",
  productos: env.VITE_PRODUCTOS_API_URL || "http://localhost:8085/api",
};

const direccionClinica = String(env.VITE_CLINICA_DIRECCION ?? "").trim();
const latitudTexto = String(env.VITE_CLINICA_LAT ?? "").trim();
const longitudTexto = String(env.VITE_CLINICA_LNG ?? "").trim();
const latitud = Number(latitudTexto);
const longitud = Number(longitudTexto);
const coordenadasValidas =
  latitudTexto !== "" &&
  longitudTexto !== "" &&
  Number.isFinite(latitud) &&
  Number.isFinite(longitud) &&
  latitud >= -90 &&
  latitud <= 90 &&
  longitud >= -180 &&
  longitud <= 180;

export const CLINICA = {
  nombre: "Veterinaria San Marcos",
  direccion: direccionClinica,
  lat: coordenadasValidas ? latitud : null,
  lng: coordenadasValidas ? longitud : null,
  ubicacionConfirmada: direccionClinica !== "" && coordenadasValidas,
};
