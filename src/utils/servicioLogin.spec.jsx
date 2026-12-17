import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { RutaProtegida } from "../components/RutaProtegida";
import { ProveedorSesion, useSesion } from "../context/ContextoSesion";
import {
  EVENTO_SESION_EXPIRADA,
  servicioLogin,
  solicitarConSesion,
} from "../services/servicioLogin";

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

  it("solicita a Auth revocar el refresh token cuando el usuario cierra sesión", async () => {
    sessionStorage.setItem("usuario_actual", JSON.stringify(usuarioUser));
    fetch.mockResolvedValue({ ok: true, status: 204 });

    await expect(servicioLogin.cerrarSesion()).resolves.toBe(true);

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/cerrar-sesion"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ refreshToken: "refresh-de-prueba" }),
      }),
    );
    expect(sessionStorage.getItem("usuario_actual")).toBeNull();
  });

  it("renueva la sesión ante un 401 y reintenta la solicitud con el token nuevo", async () => {
    const sesionRenovada = {
      ...usuarioUser,
      token: "jwt-renovado",
      refreshToken: "refresh-renovado",
    };
    const respuestaFinal = { ok: true, status: 200, json: async () => [] };
    sessionStorage.setItem("usuario_actual", JSON.stringify(usuarioUser));
    fetch
      .mockResolvedValueOnce({ ok: false, status: 401 })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => sesionRenovada })
      .mockResolvedValueOnce(respuestaFinal);

    const respuesta = await solicitarConSesion("http://localhost:8082/api/v1/citas");

    expect(respuesta).toBe(respuestaFinal);
    expect(fetch).toHaveBeenNthCalledWith(
      1,
      "http://localhost:8082/api/v1/citas",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer jwt-de-prueba" }),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("/auth/renovar"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ refreshToken: "refresh-de-prueba" }),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      "http://localhost:8082/api/v1/citas",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer jwt-renovado" }),
      }),
    );
    expect(servicioLogin.obtenerUsuarioActual()).toEqual(sesionRenovada);
  });

  it("limpia la sesión y avisa cuando Auth rechaza el refresh token", async () => {
    const respuestaInicial = { ok: false, status: 401 };
    const sesionExpirada = vi.fn();
    const escucharExpiracion = () => sesionExpirada();
    sessionStorage.setItem("usuario_actual", JSON.stringify(usuarioUser));
    window.addEventListener(EVENTO_SESION_EXPIRADA, escucharExpiracion);
    fetch
      .mockResolvedValueOnce(respuestaInicial)
      .mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({ mensaje: "Refresh vencido" }) });

    const respuesta = await solicitarConSesion("http://localhost:8082/api/v1/citas");

    window.removeEventListener(EVENTO_SESION_EXPIRADA, escucharExpiracion);
    expect(respuesta).toBe(respuestaInicial);
    expect(servicioLogin.obtenerUsuarioActual()).toBeNull();
    expect(sesionExpirada).toHaveBeenCalledOnce();
  });

  it("comparte una sola renovación entre solicitudes protegidas concurrentes", async () => {
    const cuentasPorUrl = new Map();
    sessionStorage.setItem("usuario_actual", JSON.stringify(usuarioUser));
    fetch.mockImplementation(async (url) => {
      if (url.includes("/auth/renovar")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ...usuarioUser,
            token: "jwt-renovado",
            refreshToken: "refresh-renovado",
          }),
        };
      }

      const cuenta = (cuentasPorUrl.get(url) || 0) + 1;
      cuentasPorUrl.set(url, cuenta);
      return cuenta === 1
        ? { ok: false, status: 401 }
        : { ok: true, status: 200, json: async () => [] };
    });

    await Promise.all([
      solicitarConSesion("http://localhost:8082/api/v1/citas"),
      solicitarConSesion("http://localhost:8082/api/v1/admin/citas"),
    ]);

    expect(fetch.mock.calls.filter(([url]) => url.includes("/auth/renovar"))).toHaveLength(1);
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
