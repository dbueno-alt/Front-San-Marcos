import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ProveedorSesion } from "../context/ContextoSesion";
import { ProveedorCarrito } from "../context/ContextoCarrito";
import * as servicioCarrito from "../services/servicioCarrito";
import Carrito from "./Carrito";

const itemsIniciales = [
  {
    codigo: "SV001",
    tipo: "SERVICIO",
    categoria: "Consultas",
    nombre: "Consulta general",
    especie: "Perro / Gato",
    duracion: "30 min",
    precio: 15000,
    cantidad: 1,
  },
];

function renderCarrito() {
  return render(
    <MemoryRouter>
      <ProveedorSesion>
        <ProveedorCarrito>
          <Carrito />
        </ProveedorCarrito>
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

describe("Carrito", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.spyOn(servicioCarrito, "enviarSolicitudServicios");
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("muestra estado vacío cuando no hay ítems guardados", () => {
    renderCarrito();

    expect(screen.getByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
  });

  it("pide iniciar sesión si hay ítems pero no hay usuario autenticado y permite vaciar", async () => {
    localStorage.setItem("san_marcos_carrito", JSON.stringify(itemsIniciales));
    const usuario = userEvent.setup();
    renderCarrito();

    expect(screen.getByText("Consulta general")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login");

    await usuario.click(screen.getByRole("button", { name: "Vaciar carrito" }));
    expect(screen.getByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
  });

  it("envía la solicitud autenticada al microservicio Carrito y limpia el carrito", async () => {
    sessionStorage.setItem(
      "usuario_actual",
      JSON.stringify({ nombre: "Camila", rol: "USER", token: "jwt-1", refreshToken: "ref-1" }),
    );
    localStorage.setItem("san_marcos_carrito", JSON.stringify(itemsIniciales));
    servicioCarrito.enviarSolicitudServicios.mockResolvedValue({ id: 7, codigo: "SOL-7" });
    const usuario = userEvent.setup();
    renderCarrito();

    await usuario.click(screen.getByRole("button", { name: "Solicitar estos servicios" }));

    await waitFor(() => {
      expect(servicioCarrito.enviarSolicitudServicios).toHaveBeenCalledWith(itemsIniciales);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Solicitud SOL-7 recibida.");
    expect(screen.getByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
  });
});
