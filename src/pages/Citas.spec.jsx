import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import {
  actualizarCita,
  archivarCita,
  crearCita,
  listarCitas,
  listarHistorialCitas,
} from "../services/servicioCitas";
import Citas from "./Citas";

vi.mock("../services/servicioCitas", () => ({
  actualizarCita: vi.fn(),
  archivarCita: vi.fn(),
  crearCita: vi.fn(),
  listarCitas: vi.fn(),
  listarHistorialCitas: vi.fn(),
}));

const cita = {
  id: 12,
  nombreMascota: "Nube",
  especie: "Perro",
  fechaHora: "2027-01-10T10:00:00",
  motivo: "Control preventivo",
  estado: "SOLICITADA",
  recordatorioSolicitado: false,
  archivada: false,
};

function montarPagina() {
  return render(
    <MemoryRouter>
      <Citas />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  listarCitas.mockResolvedValue([]);
  listarHistorialCitas.mockResolvedValue([]);
});

afterEach(cleanup);

describe("gestión de citas del cliente", () => {
  it("muestra citas activas e historial recibidos desde los servicios", async () => {
    listarCitas.mockResolvedValue([cita]);
    listarHistorialCitas.mockResolvedValue([{ ...cita, id: 13, archivada: true, estado: "ATENDIDA" }]);

    montarPagina();

    expect(await screen.findAllByText("Nube (Perro)")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Historial archivado" })).toBeInTheDocument();
    expect(screen.getAllByText("Control preventivo")).toHaveLength(2);
    expect(listarCitas).toHaveBeenCalledOnce();
    expect(listarHistorialCitas).toHaveBeenCalledOnce();
  });

  it("envía los datos del formulario al registrar una cita", async () => {
    montarPagina();
    const nombre = await screen.findByLabelText("Nombre de la mascota");
    fireEvent.change(nombre, { target: { value: "Luna" } });
    fireEvent.change(screen.getByLabelText("Especie"), { target: { value: "Gato" } });
    fireEvent.change(screen.getByLabelText("Fecha y hora solicitadas"), {
      target: { value: "2027-01-11T11:30" },
    });
    fireEvent.change(screen.getByLabelText("Motivo de la consulta"), {
      target: { value: "Vacunación" },
    });
    fireEvent.click(screen.getByLabelText("Solicitar un recordatorio para esta cita"));
    crearCita.mockResolvedValue({ id: 14 });

    fireEvent.click(screen.getByRole("button", { name: "Registrar cita" }));

    await waitFor(() => expect(crearCita).toHaveBeenCalledWith({
      nombreMascota: "Luna",
      especie: "Gato",
      fechaHora: "2027-01-11T11:30",
      motivo: "Vacunación",
      recordatorioSolicitado: true,
    }));
    expect(await screen.findByRole("status")).toHaveTextContent("La cita fue registrada.");
  });

  it("edita una cita activa y conserva los cambios indicados", async () => {
    listarCitas.mockResolvedValue([cita]);
    actualizarCita.mockResolvedValue({ ...cita, motivo: "Vacunación anual" });
    montarPagina();

    fireEvent.click(await screen.findByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Motivo de la consulta"), {
      target: { value: "Vacunación anual" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(actualizarCita).toHaveBeenCalledWith(12, expect.objectContaining({
      nombreMascota: "Nube",
      especie: "Perro",
      fechaHora: "2027-01-10T10:00",
      motivo: "Vacunación anual",
    })));
    expect(await screen.findByRole("status")).toHaveTextContent("La cita fue actualizada.");
  });

  it("archiva una cita y vuelve a cargar el historial", async () => {
    listarCitas.mockResolvedValue([cita]);
    archivarCita.mockResolvedValue(null);
    montarPagina();

    fireEvent.click(await screen.findByRole("button", { name: "Archivar" }));

    await waitFor(() => expect(archivarCita).toHaveBeenCalledWith(12));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "La cita se archivó y quedó disponible en el historial.",
    );
    expect(listarCitas).toHaveBeenCalledTimes(2);
    expect(listarHistorialCitas).toHaveBeenCalledTimes(2);
  });

  it("muestra los errores del servicio sin borrar lo escrito", async () => {
    crearCita.mockRejectedValue(new Error("La fecha y hora deben ser futuras"));
    montarPagina();
    const nombre = await screen.findByLabelText("Nombre de la mascota");
    fireEvent.change(nombre, { target: { value: "Milo" } });
    fireEvent.change(screen.getByLabelText("Especie"), { target: { value: "Perro" } });
    fireEvent.change(screen.getByLabelText("Fecha y hora solicitadas"), {
      target: { value: "2027-01-11T11:30" },
    });
    fireEvent.change(screen.getByLabelText("Motivo de la consulta"), {
      target: { value: "Control" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Registrar cita" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("La fecha y hora deben ser futuras");
    expect(nombre).toHaveValue("Milo");
  });
});
