import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

vi.mock("./pages/Citas", () => ({ default: () => <h2>VISTA_CITAS</h2> }));
vi.mock("./pages/VeterinarioAtenciones", () => ({
  VeterinarioAtenciones: () => <h2>VISTA_VETERINARIO</h2>,
}));
vi.mock("./pages/admin/CitasAdmin", () => ({ default: () => <h2>VISTA_ADMIN_CITAS</h2> }));
vi.mock("./pages/PanelAdministrador", () => ({
  PanelAdministrador: () => <h2>VISTA_ADMIN_USUARIOS</h2>,
}));
vi.mock("./pages/Ubicacion", () => ({ default: () => <h2>VISTA_UBICACION</h2> }));
vi.mock("./pages/Login", () => ({ Login: () => <h2>VISTA_LOGIN</h2> }));

const rutasPorRol = [
  ["USER", "/citas", "VISTA_CITAS"],
  ["ADMIN", "/veterinario/atenciones", "VISTA_VETERINARIO"],
  ["VETERINARIO", "/veterinario/atenciones", "VISTA_VETERINARIO"],
  ["ADMIN", "/admin/citas", "VISTA_ADMIN_CITAS"],
  ["RECEPCIONISTA", "/admin/citas", "VISTA_ADMIN_CITAS"],
  ["ADMIN", "/admin/usuarios", "VISTA_ADMIN_USUARIOS"],
  ["ADMIN", "/ubicacion", "VISTA_UBICACION"],
  ["USER", "/ubicacion", "VISTA_UBICACION"],
  ["RECEPCIONISTA", "/ubicacion", "VISTA_UBICACION"],
  ["VETERINARIO", "/ubicacion", "VISTA_UBICACION"],
];

const rutasDenegadas = [
  ["ADMIN", "/citas"],
  ["USER", "/veterinario/atenciones"],
  ["RECEPCIONISTA", "/citas"],
  ["RECEPCIONISTA", "/veterinario/atenciones"],
  ["RECEPCIONISTA", "/admin/usuarios"],
  ["VETERINARIO", "/citas"],
  ["VETERINARIO", "/admin/citas"],
  ["VETERINARIO", "/admin/usuarios"],
  ["USER", "/admin/citas"],
  ["USER", "/admin/usuarios"],
];

function renderEnRuta(rol, ruta) {
  if (rol) {
    sessionStorage.setItem("usuario_actual", JSON.stringify({
      id: 1,
      nombre: "Usuario de prueba",
      correo: "prueba@ejemplo.cl",
      rol,
      token: "token-prueba",
      refreshToken: "refresh-prueba",
    }));
  }

  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => sessionStorage.clear());
afterEach(cleanup);

describe("acceso a rutas según rol", () => {
  it.each(rutasPorRol)("permite a %s abrir %s", async (rol, ruta, vista) => {
    renderEnRuta(rol, ruta);

    expect(await screen.findByRole("heading", { name: vista })).toBeInTheDocument();
  });

  it.each(rutasDenegadas)("rechaza a %s en %s", async (rol, ruta) => {
    renderEnRuta(rol, ruta);

    expect(await screen.findByRole("heading", { name: "Acceso Denegado" })).toBeInTheDocument();
  });

  it("envía a login cuando se intenta abrir una ruta sin sesión", async () => {
    renderEnRuta(null, "/admin/usuarios");

    expect(await screen.findByRole("heading", { name: "VISTA_LOGIN" })).toBeInTheDocument();
  });
});
