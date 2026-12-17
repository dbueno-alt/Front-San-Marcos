import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  actualizarCita,
  actualizarCitaAdmin,
  actualizarEstadoCitaAdmin,
  archivarCita,
  crearCita,
  listarCitas,
  listarCitasVeterinario,
  listarTodasLasCitasAdmin,
  registrarAtencionVeterinario,
} from "./servicioCitas";

const sesionPrueba = {
  rol: "USER",
  token: "access-prueba",
  refreshToken: "refresh-prueba",
};

function respuesta(status, cuerpo) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(cuerpo),
  };
}

beforeEach(() => {
  sessionStorage.clear();
  sessionStorage.setItem("usuario_actual", JSON.stringify(sesionPrueba));
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => vi.unstubAllGlobals());

describe("integración REST del servicio de citas", () => {
  it("consulta las citas del cliente con su token Bearer", async () => {
    fetch.mockResolvedValue(respuesta(200, [{ id: 12 }]));

    await expect(listarCitas()).resolves.toEqual([{ id: 12 }]);

    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8082/api/v1/citas",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer access-prueba" }),
      }),
    );
  });

  it("crea una cita enviando solo los datos del formulario", async () => {
    const cita = {
      nombreMascota: "Nube",
      especie: "Perro",
      fechaHora: "2027-01-10T10:00:00",
      motivo: "Control",
      recordatorioSolicitado: true,
    };
    fetch.mockResolvedValue(respuesta(201, { id: 13, ...cita }));

    await expect(crearCita(cita)).resolves.toEqual({ id: 13, ...cita });

    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8082/api/v1/citas",
      expect.objectContaining({ method: "POST", body: JSON.stringify(cita) }),
    );
  });

  it("actualiza una cita propia usando PUT", async () => {
    const cambios = { motivo: "Vacunación anual" };
    fetch.mockResolvedValue(respuesta(200, { id: 12, ...cambios }));

    await expect(actualizarCita(12, cambios)).resolves.toEqual({ id: 12, ...cambios });

    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8082/api/v1/citas/12",
      expect.objectContaining({ method: "PUT", body: JSON.stringify(cambios) }),
    );
  });

  it("archiva una cita y acepta la respuesta sin contenido 204", async () => {
    fetch.mockResolvedValue(respuesta(204));

    await expect(archivarCita(12)).resolves.toBeNull();

    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8082/api/v1/citas/12",
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("consulta y actualiza citas desde las rutas administrativas", async () => {
    fetch
      .mockResolvedValueOnce(respuesta(200, [{ id: 12 }]))
      .mockResolvedValueOnce(respuesta(200, { id: 12, estado: "CONFIRMADA" }))
      .mockResolvedValueOnce(respuesta(200, { id: 12, motivo: "Control" }));

    await expect(listarTodasLasCitasAdmin()).resolves.toEqual([{ id: 12 }]);
    await expect(actualizarEstadoCitaAdmin(12, "CONFIRMADA"))
      .resolves.toEqual({ id: 12, estado: "CONFIRMADA" });
    await expect(actualizarCitaAdmin(12, { motivo: "Control" }))
      .resolves.toEqual({ id: 12, motivo: "Control" });

    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "http://localhost:8082/api/v1/admin/citas",
      "http://localhost:8082/api/v1/admin/citas/12/estado",
      "http://localhost:8082/api/v1/admin/citas/12",
    ]);
    expect(fetch.mock.calls[1][1]).toEqual(expect.objectContaining({
      method: "PUT",
      body: JSON.stringify({ estado: "CONFIRMADA" }),
    }));
  });

  it("consulta la agenda y registra atenciones veterinarias", async () => {
    const atencion = { diagnostico: "Otitis", indicaciones: "Aplicar tratamiento", receta: "Gotas" };
    fetch
      .mockResolvedValueOnce(respuesta(200, [{ id: 12 }]))
      .mockResolvedValueOnce(respuesta(200, { id: 12, estado: "ATENDIDA" }));

    await expect(listarCitasVeterinario()).resolves.toEqual([{ id: 12 }]);
    await expect(registrarAtencionVeterinario(12, atencion))
      .resolves.toEqual({ id: 12, estado: "ATENDIDA" });

    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "http://localhost:8082/api/v1/veterinario/citas",
      "http://localhost:8082/api/v1/veterinario/citas/12/atencion",
    ]);
    expect(fetch.mock.calls[1][1]).toEqual(expect.objectContaining({
      method: "PUT",
      body: JSON.stringify(atencion),
    }));
  });

  it("muestra el mensaje de validación enviado por el backend", async () => {
    fetch.mockResolvedValue(respuesta(400, { error: "La fecha y hora deben ser futuras" }));

    await expect(crearCita({})).rejects.toThrow("La fecha y hora deben ser futuras");
  });
});
