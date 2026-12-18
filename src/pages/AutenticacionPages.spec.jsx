import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { ProveedorSesion } from "../context/ContextoSesion";
import { servicioLogin } from "../services/servicioLogin";
import { Login } from "./Login";
import { Registro } from "./Registro";

function RutaActual() {
  const location = useLocation();
  return <output aria-label="Ruta actual">{location.pathname}</output>;
}

function renderizarPagina(Pagina) {
  return render(
    <MemoryRouter initialEntries={["/formulario"]}>
      <ProveedorSesion>
        <Pagina />
        <RutaActual />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

const usuario = {
  id: 4,
  nombre: "Persona de prueba",
  correo: "persona@ejemplo.cl",
  token: "jwt-prueba",
  refreshToken: "refresh-prueba",
  region: "Región del Libertador General Bernardo O'Higgins",
  comuna: "Rancagua",
};

beforeEach(() => {
  sessionStorage.clear();
  vi.spyOn(servicioLogin, "iniciarSesion");
  vi.spyOn(servicioLogin, "registrarUsuario");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("formulario de inicio de sesión", () => {
  it.each([
    ["USER", "/citas"],
    ["ADMIN", "/admin/usuarios"],
    ["RECEPCIONISTA", "/admin/citas"],
    ["VETERINARIO", "/veterinario/atenciones"],
  ])("redirige a %s a su área autorizada", async (rol, ruta) => {
    const user = userEvent.setup();
    servicioLogin.iniciarSesion.mockResolvedValue({ ...usuario, rol });
    renderizarPagina(Login);

    await user.type(screen.getByLabelText("Correo electrónico"), usuario.correo);
    await user.type(screen.getByLabelText("Contraseña"), "ClavePrueba123!");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(screen.getByLabelText("Ruta actual")).toHaveTextContent(ruta));
    expect(servicioLogin.iniciarSesion).toHaveBeenCalledWith(usuario.correo, "ClavePrueba123!");
  });

  it("informa el rechazo de Auth y mantiene al usuario en el formulario", async () => {
    const user = userEvent.setup();
    servicioLogin.iniciarSesion.mockRejectedValue(new Error("Credenciales inválidas"));
    renderizarPagina(Login);

    await user.type(screen.getByLabelText("Correo electrónico"), usuario.correo);
    await user.type(screen.getByLabelText("Contraseña"), "clave-incorrecta");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Credenciales inválidas")).toBeInTheDocument();
    expect(screen.getByLabelText("Ruta actual")).toHaveTextContent("/formulario");
  });

  it("marca los campos obligatorios y su propósito de autocompletado", () => {
    renderizarPagina(Login);

    expect(screen.getByLabelText("Correo electrónico")).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText("Correo electrónico")).toBeRequired();
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByLabelText("Contraseña")).toBeRequired();
  });
});

describe("formulario de registro", () => {
  it("asocia cada comuna con su región y registra una cuenta USER", async () => {
    const user = userEvent.setup();
    servicioLogin.registrarUsuario.mockResolvedValue({ ...usuario, rol: "USER" });
    renderizarPagina(Registro);

    const nombre = screen.getByLabelText("Nombre completo");
    const correo = screen.getByLabelText("Correo electrónico");
    const clave = screen.getByLabelText("Contraseña");
    const region = screen.getByLabelText("Región");
    const comuna = screen.getByLabelText("Comuna");
    expect(nombre).toHaveAttribute("autocomplete", "name");
    expect(correo).toHaveAttribute("autocomplete", "email");
    expect(clave).toHaveAttribute("autocomplete", "new-password");
    expect(comuna).toBeDisabled();

    await user.type(nombre, "  Camila Soto  ");
    await user.type(correo, usuario.correo);
    await user.type(clave, "ClavePrueba123!");
    await user.selectOptions(region, "Región del Libertador General Bernardo O'Higgins");
    expect(comuna).toBeEnabled();
    expect(screen.getByRole("option", { name: "Rancagua" })).toBeInTheDocument();
    await user.selectOptions(comuna, "Rancagua");
    await user.click(screen.getByRole("button", { name: "Registrarse" }));

    await waitFor(() => expect(servicioLogin.registrarUsuario).toHaveBeenCalledWith(
      "  Camila Soto  ", usuario.correo, "ClavePrueba123!",
      "Región del Libertador General Bernardo O'Higgins", "Rancagua",
    ));
    expect(await screen.findByLabelText("Ruta actual")).toHaveTextContent("/citas");
  });

  it("rechaza un correo incorrecto antes de llamar a Auth", () => {
    renderizarPagina(Registro);
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Camila Soto" } });
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "correo-invalido" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "Clave123456" } });
    fireEvent.change(screen.getByLabelText("Región"), {
      target: { value: "Región del Libertador General Bernardo O'Higgins" },
    });
    fireEvent.change(screen.getByLabelText("Comuna"), { target: { value: "Rancagua" } });
    fireEvent.submit(screen.getByRole("button", { name: "Registrarse" }).closest("form"));

    expect(screen.getByRole("alert")).toHaveTextContent("El formato del correo electrónico no es válido");
    expect(servicioLogin.registrarUsuario).not.toHaveBeenCalled();
  });
});
