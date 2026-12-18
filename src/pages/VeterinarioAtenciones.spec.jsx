import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { listarCitasVeterinario, registrarAtencionVeterinario } from "../services/servicioCitas";
import { VeterinarioAtenciones } from "./VeterinarioAtenciones";

vi.mock("../services/servicioCitas", () => ({
  listarCitasVeterinario: vi.fn(),
  registrarAtencionVeterinario: vi.fn(),
}));

const cita = {
  id: 31,
  nombreMascota: "Nube",
  especie: "Perro",
  correoUsuario: "tutor@ejemplo.cl",
  fechaHora: "2027-01-10T10:00:00",
  motivo: "Control preventivo",
  estado: "CONFIRMADA",
  diagnostico: "",
  indicaciones: "",
  receta: "",
};

beforeEach(() => {
  vi.clearAllMocks();
  listarCitasVeterinario.mockResolvedValue([cita]);
  registrarAtencionVeterinario.mockResolvedValue({ ...cita, estado: "ATENDIDA" });
});

afterEach(cleanup);

describe("agenda y ficha clínica veterinaria", () => {
  it("guarda diagnóstico, indicaciones y receta para una cita", async () => {
    const user = userEvent.setup();
    render(<VeterinarioAtenciones />);

    expect(await screen.findByText("Control preventivo")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Atender y Recetar" }));

    const diagnostico = screen.getByLabelText("Diagnóstico Clínico *");
    const indicaciones = screen.getByLabelText("Indicaciones y Cuidados al Tutor *");
    const receta = screen.getByLabelText("Receta Médica (Fármacos, dosis y frecuencia)");
    await user.type(diagnostico, "Dermatitis leve");
    await user.type(indicaciones, "Aplicar tratamiento por siete días");
    await user.type(receta, "Crema tópica cada doce horas");
    await user.click(screen.getByRole("button", { name: "Guardar Ficha y Emitir Receta" }));

    await waitFor(() => expect(registrarAtencionVeterinario).toHaveBeenCalledWith(31, {
      diagnostico: "Dermatitis leve",
      indicaciones: "Aplicar tratamiento por siete días",
      receta: "Crema tópica cada doce horas",
    }));
    expect(await screen.findByRole("status")).toHaveTextContent("Atención y receta emitidas para Nube.");
    expect(listarCitasVeterinario).toHaveBeenCalledTimes(2);
  });

  it("conserva la ficha y muestra el error si falla el guardado", async () => {
    const user = userEvent.setup();
    registrarAtencionVeterinario.mockRejectedValueOnce(new Error("No se pudo guardar la ficha."));
    render(<VeterinarioAtenciones />);

    await user.click(await screen.findByRole("button", { name: "Atender y Recetar" }));
    await user.type(screen.getByLabelText("Diagnóstico Clínico *"), "Otitis");
    await user.type(screen.getByLabelText("Indicaciones y Cuidados al Tutor *"), "Control en diez días");
    await user.click(screen.getByRole("button", { name: "Guardar Ficha y Emitir Receta" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar la ficha.");
    expect(screen.getByLabelText("Diagnóstico Clínico *")).toHaveValue("Otitis");
  });
});
