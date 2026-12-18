import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ProveedorCarrito } from "../context/ContextoCarrito";
import * as servicioCatalogo from "../services/servicioCatalogo";
import DetalleServicio from "./DetalleServicio";

function renderDetalle(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProveedorCarrito>
        <Routes>
          <Route path="/servicios/:codigo" element={<DetalleServicio />} />
        </Routes>
      </ProveedorCarrito>
    </MemoryRouter>,
  );
}

describe("DetalleServicio", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(servicioCatalogo, "listarServiciosCatalogo").mockResolvedValue([]);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("muestra el detalle del servicio y permite agregarlo al carrito", async () => {
    const usuario = userEvent.setup();
    renderDetalle("/servicios/SV001");

    expect(screen.getByRole("heading", { name: "Consulta general" })).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Agregar al carrito" }));

    expect(screen.getByRole("status")).toHaveTextContent("Consulta general se agregó al carrito.");
  });

  it("muestra mensaje cuando el código de servicio no existe", () => {
    renderDetalle("/servicios/NO-EXISTE");

    expect(screen.getByRole("heading", { name: "Servicio no encontrado" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al catálogo" })).toHaveAttribute("href", "/catalogo");
  });
});
