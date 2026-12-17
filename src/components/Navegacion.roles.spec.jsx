import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Navegacion from "./Navegacion";
import { ProveedorSesion } from "../context/ContextoSesion";

const enlacesPrivados = [
  ["USER", "Mis citas", false, false, false],
  ["VETERINARIO", "Atenciones veterinarias", false, true, false],
  ["RECEPCIONISTA", "Administrar citas", true, false, false],
  ["ADMIN", "Usuarios y Roles", true, true, true],
];

function renderizarNavegacion(rol) {
  sessionStorage.setItem("usuario_actual", JSON.stringify({
    id: 1,
    nombre: "Usuario de prueba",
    correo: "prueba@ejemplo.cl",
    rol,
    token: "token-prueba",
    refreshToken: "refresh-prueba",
  }));

  render(
    <MemoryRouter>
      <ProveedorSesion>
        <Navegacion />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

beforeEach(() => sessionStorage.clear());
afterEach(cleanup);

describe("navegación según el rol", () => {
  it.each(enlacesPrivados)(
    "%s solo ve los enlaces autorizados",
    (rol, enlaceEsperado, puedeGestionarCitas, puedeAtender, puedeAdministrarUsuarios) => {
      renderizarNavegacion(rol);

      expect(screen.getByRole("link", { name: enlaceEsperado })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Cómo llegar" })).toBeInTheDocument();
      expect(Boolean(screen.queryByRole("link", { name: "Mis citas" }))).toBe(rol === "USER");
      expect(Boolean(screen.queryByRole("link", { name: "Atenciones veterinarias" })))
        .toBe(puedeAtender);
      expect(Boolean(screen.queryByRole("link", { name: "Administrar citas" })))
        .toBe(puedeGestionarCitas);
      expect(Boolean(screen.queryByRole("link", { name: "Usuarios y Roles" })))
        .toBe(puedeAdministrarUsuarios);
      expect(screen.getByRole("button", { name: "Cerrar Sesión" })).toBeInTheDocument();
    },
  );
});
