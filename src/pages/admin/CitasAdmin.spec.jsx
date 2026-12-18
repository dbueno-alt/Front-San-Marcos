import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  actualizarCitaAdmin,
  actualizarEstadoCitaAdmin,
  listarTodasLasCitasAdmin,
} from "../../services/servicioCitas";
import CitasAdmin from "./CitasAdmin";

vi.mock("../../services/servicioCitas", () => ({
  actualizarCitaAdmin: vi.fn(),
  actualizarEstadoCitaAdmin: vi.fn(),
  listarTodasLasCitasAdmin: vi.fn(),
}));

const cita = {
  id: 18,
  correoUsuario: "tutor@ejemplo.cl",
  nombreMascota: "Luna",
  especie: "Gato",
  fechaHora: "2027-01-10T10:00:00",
  motivo: "Control preventivo",
  estado: "SOLICITADA",
  archivada: false,
  recordatorioSolicitado: false,
  observaciones: "",
};

beforeEach(() => {
  vi.clearAllMocks();
  listarTodasLasCitasAdmin.mockResolvedValue([cita]);
  actualizarEstadoCitaAdmin.mockResolvedValue({ ...cita, estado: "CONFIRMADA" });
  actualizarCitaAdmin.mockResolvedValue(cita);
});

afterEach(cleanup);

describe("gestión administrativa de citas", () => {
  it("filtra por estado y guarda el nuevo estado de una cita", async () => {
    const user = userEvent.setup();
    render(<CitasAdmin />);

    expect(await screen.findByText("Luna (Gato)")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Filtrar citas"), "SOLICITADAS");
    await user.selectOptions(screen.getByLabelText("Nuevo estado de cita 18 (Luna)"), "CONFIRMADA");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => expect(actualizarEstadoCitaAdmin).toHaveBeenCalledWith(18, "CONFIRMADA"));
    expect(await screen.findByRole("status")).toHaveTextContent("Estado de la cita de Luna actualizado.");
    expect(listarTodasLasCitasAdmin).toHaveBeenCalledTimes(2);
  });

  it("mantiene abierto el formulario y explica si falla una corrección", async () => {
    const user = userEvent.setup();
    actualizarCitaAdmin.mockRejectedValueOnce(new Error("No se pudo actualizar la cita."));
    render(<CitasAdmin />);

    await user.click(await screen.findByRole("button", { name: "Editar" }));
    const mascota = screen.getByLabelText("Mascota");
    await user.clear(mascota);
    await user.type(mascota, "Luna actualizada");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo actualizar la cita.");
    expect(screen.getByLabelText("Mascota")).toHaveValue("Luna actualizada");
  });
});
