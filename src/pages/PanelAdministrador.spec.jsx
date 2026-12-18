import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { servicioLogin } from "../services/servicioLogin";
import { PanelAdministrador } from "./PanelAdministrador";

const usuario = {
  id: 8,
  nombre: "Camila Soto",
  correo: "camila@ejemplo.cl",
  region: "Región del Libertador General Bernardo O'Higgins",
  comuna: "Rancagua",
  rol: "USER",
  activo: true,
};

beforeEach(() => {
  vi.spyOn(servicioLogin, "listarUsuariosAdmin").mockResolvedValue([usuario]);
  vi.spyOn(servicioLogin, "crearUsuarioAdmin").mockResolvedValue({ ...usuario, id: 9 });
  vi.spyOn(servicioLogin, "editarUsuarioAdmin").mockResolvedValue(usuario);
  vi.spyOn(servicioLogin, "cambiarEstadoUsuarioAdmin").mockResolvedValue({ ...usuario, activo: false });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("administración de usuarios", () => {
  it("lista usuarios y crea una cuenta administrativa con rol y ubicación", async () => {
    const user = userEvent.setup();
    render(<PanelAdministrador />);

    expect(await screen.findByText("camila@ejemplo.cl")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "+ Nuevo Usuario" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre completo")).toHaveAttribute("autocomplete", "name");
    expect(screen.getByLabelText("Correo electrónico")).toHaveAttribute("autocomplete", "email");
    await user.type(screen.getByLabelText("Nombre completo"), "Recepcionista de prueba");
    await user.type(screen.getByLabelText("Correo electrónico"), "recepcion@ejemplo.cl");
    await user.type(screen.getByLabelText("Contraseña"), "ClaveSegura2026!");
    await user.selectOptions(screen.getByLabelText("Rol del sistema"), "RECEPCIONISTA");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => expect(servicioLogin.crearUsuarioAdmin).toHaveBeenCalledWith({
      nombre: "Recepcionista de prueba",
      correo: "recepcion@ejemplo.cl",
      password: "ClaveSegura2026!",
      region: "Región del Libertador General Bernardo O'Higgins",
      comuna: "Rancagua",
      rol: "RECEPCIONISTA",
      activo: true,
    }));
    expect(await screen.findByRole("status")).toHaveTextContent("creado correctamente");
  });

  it("conserva el formulario y muestra el error si Auth rechaza una edición", async () => {
    const user = userEvent.setup();
    servicioLogin.editarUsuarioAdmin.mockRejectedValueOnce(new Error("No se pudo guardar el usuario."));
    render(<PanelAdministrador />);

    await user.click(await screen.findByRole("button", { name: "Editar / Rol" }));
    await user.selectOptions(screen.getByLabelText("Rol del sistema"), "VETERINARIO");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar el usuario.");
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Camila Soto");
    expect(servicioLogin.editarUsuarioAdmin).toHaveBeenCalledWith(usuario.id, expect.objectContaining({
      rol: "VETERINARIO",
      password: "",
    }));
  });

  it("cambia el estado activo con el endpoint correspondiente", async () => {
    const user = userEvent.setup();
    render(<PanelAdministrador />);

    await user.click(await screen.findByRole("button", { name: "Desactivar" }));

    await waitFor(() => expect(servicioLogin.cambiarEstadoUsuarioAdmin).toHaveBeenCalledWith(usuario.id, false));
    expect(await screen.findByRole("status")).toHaveTextContent("Estado de Camila Soto actualizado.");
  });
});
