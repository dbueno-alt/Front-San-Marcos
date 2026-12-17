// Roles que existen en el sistema (los asigna el microservicio de auth en el campo "rol").
export const ROLES = {
  ADMIN: "ADMIN",
  USER: "USER",
  VETERINARIO: "VETERINARIO",
  RECEPCIONISTA: "RECEPCIONISTA",
};

// Quiénes administran y gestionan las citas de los clientes (/admin/citas).
// Un cliente (USER) solo ve las suyas en "Mis citas".
export const ROLES_GESTION_CITAS = [ROLES.ADMIN, ROLES.RECEPCIONISTA];

// Quiénes pueden emitir diagnósticos, indicaciones médicas y recetas (/veterinario/atenciones).
export const ROLES_ATENCION_CLINICA = [ROLES.VETERINARIO, ROLES.ADMIN];

// Quiénes pueden administrar usuarios y asignar roles en el sistema (/admin/usuarios).
export const ROLES_ADMIN_USUARIOS = [ROLES.ADMIN];

// Estas políticas se comparten entre las rutas y el menú para evitar que la
// interfaz muestre una opción que luego la ruta rechace.
export const RUTAS_POR_ROL = {
  citas: [ROLES.USER],
  atencionesVeterinarias: ROLES_ATENCION_CLINICA,
  administracionCitas: ROLES_GESTION_CITAS,
  administracionUsuarios: ROLES_ADMIN_USUARIOS,
};

export const puedeGestionarCitas = (usuario) =>
  Boolean(usuario) && ROLES_GESTION_CITAS.includes(usuario.rol);

export const puedeAtenderClinicamente = (usuario) =>
  Boolean(usuario) && ROLES_ATENCION_CLINICA.includes(usuario.rol);

export const puedeAdministrarUsuarios = (usuario) =>
  Boolean(usuario) && ROLES_ADMIN_USUARIOS.includes(usuario.rol);
