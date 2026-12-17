import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { RutaProtegida } from "../components/RutaProtegida";
import { ProveedorSesion, useSesion } from "../context/ContextoSesion";
import { servicioLogin } from "../services/servicioLogin";

const usuarioUser = {
  id: 7,
  nombre: "Cliente de prueba",
  correo: "cliente@ejemplo.cl",
  rol: "USER",
  token: "jwt-de-prueba",
  refreshToken: "refresh-de-prueba",
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("sesión y permisos del frontend", () => {
  it("guarda la respuesta de Auth en sessionStorage al iniciar sesión", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => usuarioUser,
    });

    const respuesta = await servicioLogin.iniciarSesion(" cliente@ejemplo.cl ", "clave-prueba");

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/login"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ correo: "cliente@ejemplo.cl", password: "clave-prueba" }),
      }),
    );
    expect(respuesta).toEqual(usuarioUser);
    expect(JSON.parse(sessionStorage.getItem("usuario_actual"))).toEqual(usuarioUser);
  });

  it("restaura la sesión guardada al montar el proveedor", () => {
    sessionStorage.setItem("usuario_actual", JSON.stringify(usuarioUser));

    function EstadoSesion() {
      const { usuario } = useSesion();
      return <p>{usuario ? usuario.correo : "Sin sesión"}</p>;
    }

    render(
      <ProveedorSesion>
        <EstadoSesion />
      </ProveedorSesion>,
    );

    expect(screen.getByText("cliente@ejemplo.cl")).toBeInTheDocument();
  });

  it("limpia la sesión cuando el contenido guardado no es JSON válido", () => {
    sessionStorage.setItem("usuario_actual", "sesión dañada");

    expect(servicioLogin.obtenerUsuarioActual()).toBeNull();
    expect(sessionStorage.getItem("usuario_actual")).toBeNull();
  });

  it("no restaura una sesión sin refresh token o con un rol desconocido", () => {
    sessionStorage.setItem("usuario_actual", JSON.stringify({ ...usuarioUser, refreshToken: "" }));
    expect(servicioLogin.obtenerUsuarioActual()).toBeNull();

    sessionStorage.setItem("usuario_actual", JSON.stringify({ ...usuarioUser, rol: "SUPERADMIN" }));
    expect(servicioLogin.obtenerUsuarioActual()).toBeNull();
    expect(sessionStorage.getItem("usuario_actual")).toBeNull();
  });

  it("envía a login cuando una ruta protegida no tiene sesión", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <ProveedorSesion>
          <Routes>
            <Route path="/login" element={<h2>Iniciar sesión</h2>} />
            <Route element={<RutaProtegida rolesPermitidos={["ADMIN"]} />}>
              <Route path="/admin" element={<h2>Panel de administración</h2>} />
            </Route>
          </Routes>
        </ProveedorSesion>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("bloquea la ruta administrativa para el rol USER", () => {
    sessionStorage.setItem("usuario_actual", JSON.stringify(usuarioUser));

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <ProveedorSesion>
          <Routes>
            <Route path="/sin-acceso" element={<h2>Sin acceso</h2>} />
            <Route element={<RutaProtegida rolesPermitidos={["ADMIN"]} />}>
              <Route path="/admin" element={<h2>Panel de administración</h2>} />
            </Route>
          </Routes>
        </ProveedorSesion>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Sin acceso" })).toBeInTheDocument();
  });
});
