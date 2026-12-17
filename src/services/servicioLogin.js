import { ROLES } from "../config/roles";

const CLAVE_SESION_ACTUAL = "usuario_actual";
const AUTH_API_URL = import.meta.env.VITE_AUTH_API_URL || "http://localhost:8081/api";
export const EVENTO_SESION_EXPIRADA = "sesion:expirada";

let renovacionEnCurso = null;

const opcionesConToken = (opciones, token) => ({
  ...opciones,
  headers: {
    "Content-Type": "application/json",
    ...opciones.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
});

const expirarSesion = (refreshToken) => {
  const sesionActual = servicioLogin.obtenerUsuarioActual();
  if (!sesionActual || sesionActual.refreshToken !== refreshToken) return;

  sessionStorage.removeItem(CLAVE_SESION_ACTUAL);
  window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
};

const renovarSesion = () => {
  if (renovacionEnCurso) return renovacionEnCurso;

  const sesionInicial = servicioLogin.obtenerUsuarioActual();
  const refreshToken = sesionInicial?.refreshToken;
  if (!refreshToken) {
    expirarSesion(refreshToken);
    return Promise.resolve(false);
  }

  renovacionEnCurso = (async () => {
    let respuesta;
    try {
      respuesta = await fetch(`${AUTH_API_URL}/auth/renovar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken })
      });
    } catch {
      return false;
    }
    const nuevaSesion = await respuesta.json().catch(() => ({}));
    const sesionActual = servicioLogin.obtenerUsuarioActual();

    // Evita restaurar una sesión que se cerró o cambió mientras se renovaba.
    if (sesionActual?.refreshToken !== refreshToken) return false;
    if (!respuesta.ok || !nuevaSesion.token || !nuevaSesion.refreshToken) {
      expirarSesion(refreshToken);
      return false;
    }

    sessionStorage.setItem(CLAVE_SESION_ACTUAL, JSON.stringify(nuevaSesion));
    return true;
  })().finally(() => {
    renovacionEnCurso = null;
  });

  return renovacionEnCurso;
};

export const solicitarConSesion = async (url, opciones = {}) => {
  const tokenInicial = servicioLogin.obtenerToken();
  const respuesta = await fetch(url, opcionesConToken(opciones, tokenInicial));
  if (respuesta.status !== 401 || !tokenInicial) return respuesta;

  const sesionRenovada = await renovarSesion();
  if (!sesionRenovada) return respuesta;

  const nuevoToken = servicioLogin.obtenerToken();
  const respuestaReintentada = await fetch(url, opcionesConToken(opciones, nuevoToken));
  if (respuestaReintentada.status === 401) {
    const sesionActual = servicioLogin.obtenerUsuarioActual();
    expirarSesion(sesionActual?.refreshToken);
  }
  return respuestaReintentada;
};

export const REGIONES_Y_COMUNAS = [
  {
    region: "Región Metropolitana de Santiago",
    comunas: ["Santiago", "Providencia", "Las Condes", "Ñuñoa", "Maipú", "San Bernardo", "Puente Alto"]
  },
  {
    region: "Región del Libertador General Bernardo O'Higgins",
    comunas: ["Rancagua"]
  },
  {
    region: "Valparaíso",
    comunas: ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana", "Concón"]
  },
  {
    region: "Biobío",
    comunas: ["Concepción", "Talcahuano", "San Pedro de la Paz", "Chiguayante", "Los Ángeles"]
  }
];

export const validarCamposVacios = (...campos) => {
  return campos.every((campo) => campo && String(campo).trim() !== "");
};

export const validarFormatoCorreo = (correo) => {
  const expresion = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return expresion.test(String(correo).toLowerCase());
};

export const esAdministrador = (usuario) => {
  return Boolean(usuario && usuario.rol === "ADMIN");
};

export const obtenerComunasPorRegion = (nombreRegion) => {
  const regionEncontrada = REGIONES_Y_COMUNAS.find((r) => r.region === nombreRegion);
  return regionEncontrada ? regionEncontrada.comunas : [];
};

export const servicioLogin = {
  async iniciarSesion(correo, clave) {
    let respuesta;
    try {
      respuesta = await fetch(`${AUTH_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: correo.trim(),
          password: clave
        })
      });
    } catch {
      throw new Error("No se pudo conectar con el servidor de autenticación.");
    }

    const data = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(data.mensaje || "Credenciales inválidas. Verifica tu correo y contraseña.");
    }

    sessionStorage.setItem(CLAVE_SESION_ACTUAL, JSON.stringify(data));
    return data;
  },

  async registrarUsuario(nombre, correo, clave, region, comuna) {
    let respuesta;
    try {
      respuesta = await fetch(`${AUTH_API_URL}/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim(),
          password: clave,
          region,
          comuna
        })
      });
    } catch {
      throw new Error("No se pudo conectar con el servidor de autenticación.");
    }

    const data = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(data.mensaje || "No se pudo completar el registro.");
    }

    sessionStorage.setItem(CLAVE_SESION_ACTUAL, JSON.stringify(data));
    return data;
  },

  async listarUsuariosAdmin() {
    const respuesta = await solicitarConSesion(`${AUTH_API_URL}/admin/usuarios`);
    const data = await respuesta.json().catch(() => ([]));
    if (!respuesta.ok) {
      throw new Error(data.mensaje || "No se pudo obtener la lista de usuarios.");
    }
    return data;
  },

  async crearUsuarioAdmin(datosUsuario) {
    const respuesta = await solicitarConSesion(`${AUTH_API_URL}/admin/usuarios`, {
      method: "POST",
      body: JSON.stringify(datosUsuario)
    });
    const data = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(data.mensaje || "No se pudo crear el usuario.");
    }
    return data;
  },

  async editarUsuarioAdmin(id, datosUsuario) {
    const respuesta = await solicitarConSesion(`${AUTH_API_URL}/admin/usuarios/${id}`, {
      method: "PUT",
      body: JSON.stringify(datosUsuario)
    });
    const data = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(data.mensaje || "No se pudo actualizar el usuario.");
    }
    return data;
  },

  async cambiarEstadoUsuarioAdmin(id, activo) {
    const respuesta = await solicitarConSesion(`${AUTH_API_URL}/admin/usuarios/${id}/estado`, {
      method: "PATCH",
      body: JSON.stringify({ activo })
    });
    const data = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(data.mensaje || "No se pudo cambiar el estado del usuario.");
    }
    return data;
  },

  obtenerUsuarioActual() {
    const sesionGuardada = sessionStorage.getItem(CLAVE_SESION_ACTUAL);
    if (!sesionGuardada) return null;

    try {
      const sesion = JSON.parse(sesionGuardada);
      const esSesionValida = sesion
        && typeof sesion === "object"
        && !Array.isArray(sesion)
        && typeof sesion.token === "string"
        && sesion.token.trim() !== ""
        && typeof sesion.refreshToken === "string"
        && sesion.refreshToken.trim() !== ""
        && Object.values(ROLES).includes(sesion.rol);

      if (esSesionValida) return sesion;
    } catch {
      // Una sesión incompleta o ilegible no debe impedir que se monte la aplicación.
    }

    sessionStorage.removeItem(CLAVE_SESION_ACTUAL);
    return null;
  },

  obtenerToken() {
    const usuario = this.obtenerUsuarioActual();
    return usuario ? usuario.token : null;
  },

  async cerrarSesion() {
    const sesion = this.obtenerUsuarioActual();
    sessionStorage.removeItem(CLAVE_SESION_ACTUAL);
    if (!sesion?.refreshToken) return true;

    try {
      const respuesta = await fetch(`${AUTH_API_URL}/auth/cerrar-sesion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: sesion.refreshToken }),
      });
      return respuesta.ok;
    } catch {
      return false;
    }
  }
};
