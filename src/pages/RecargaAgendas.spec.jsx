import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const servicios = vi.hoisted(() => ({
  listarTodasLasCitasAdmin: vi.fn(),
  listarCitasVeterinario: vi.fn(),
}));

vi.mock("../services/servicioCitas", () => servicios);

import CitasAdmin from "./admin/CitasAdmin";
import { VeterinarioAtenciones } from "./VeterinarioAtenciones";

const citaAdmin = {
  id: 7,
  correoUsuario: "tutora@ejemplo.cl",
  nombreMascota: "Luna",
  especie: "Gato",
  fechaHora: "2030-05-10T12:00:00",
  motivo: "Control",
  estado: "SOLICITADA",
  archivada: false,
  recordatorioSolicitado: false,
};

const citaVeterinaria = {
  ...citaAdmin,
  correoUsuario: "tutora@ejemplo.cl",
};

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("recuperación de agenda cuando una API falla", () => {
  it("permite reintentar la carga de citas administrativas", async () => {
    const usuario = userEvent.setup();
    servicios.listarTodasLasCitasAdmin
      .mockRejectedValueOnce(new Error("Servicio no disponible"))
      .mockResolvedValueOnce([citaAdmin]);

    render(<CitasAdmin />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Servicio no disponible");
    await usuario.click(screen.getByRole("button", { name: "Actualizar citas" }));

    expect(await screen.findByText("Luna (Gato)")).toBeInTheDocument();
    expect(servicios.listarTodasLasCitasAdmin).toHaveBeenCalledTimes(2);
  });

  it("permite reintentar la carga de la agenda veterinaria", async () => {
    const usuario = userEvent.setup();
    servicios.listarCitasVeterinario
      .mockRejectedValueOnce(new Error("Servicio no disponible"))
      .mockResolvedValueOnce([citaVeterinaria]);

    render(<VeterinarioAtenciones />);

    expect(await screen.findByText("Servicio no disponible")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Actualizar agenda" }));

    expect(await screen.findByText("Luna")).toBeInTheDocument();
    expect(servicios.listarCitasVeterinario).toHaveBeenCalledTimes(2);
  });
});
