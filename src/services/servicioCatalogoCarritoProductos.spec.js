import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listarServiciosCatalogo } from "./servicioCatalogo";
import { listarProductos } from "./servicioProductos";
import { enviarSolicitudServicios } from "./servicioCarrito";

function respuesta(status, cuerpo) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(cuerpo),
  };
}

describe("servicios de catálogo, productos y carrito", () => {
  beforeEach(() => {
    sessionStorage.clear();
    sessionStorage.setItem(
      "usuario_actual",
      JSON.stringify({ rol: "USER", token: "jwt-demo", refreshToken: "ref-demo" }),
    );
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("consulta servicios públicos en el microservicio 8083", async () => {
    fetch.mockResolvedValue(respuesta(200, [{ codigo: "SV001" }]));

    await expect(listarServiciosCatalogo()).resolves.toEqual([{ codigo: "SV001" }]);
    expect(fetch).toHaveBeenCalledWith("http://localhost:8083/api/v1/servicios");
  });

  it("consulta productos públicos y reporta error si falla la respuesta", async () => {
    fetch.mockResolvedValueOnce(respuesta(200, [{ codigo: "MED-1" }]));
    await expect(listarProductos()).resolves.toEqual([{ codigo: "MED-1" }]);
    expect(fetch).toHaveBeenCalledWith("http://localhost:8085/api/v1/productos");

    fetch.mockResolvedValueOnce(respuesta(500, {}));
    await expect(listarProductos()).rejects.toThrow("No se pudo conectar con el catálogo de productos.");
  });

  it("envía solicitud autenticada de carrito al microservicio 8084 con Bearer JWT", async () => {
    fetch.mockResolvedValue(respuesta(201, { id: 9, codigo: "SOL-9" }));

    await expect(
      enviarSolicitudServicios([{ codigo: "SV001", cantidad: 2, tipo: "SERVICIO" }]),
    ).resolves.toEqual({ id: 9, codigo: "SOL-9" });

    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8084/api/v1/carrito/pedidos",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer jwt-demo" }),
      }),
    );
  });
});
