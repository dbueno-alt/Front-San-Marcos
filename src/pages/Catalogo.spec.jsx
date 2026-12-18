import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ProveedorCarrito } from "../context/ContextoCarrito";
import * as servicioCatalogo from "../services/servicioCatalogo";
import Catalogo from "./Catalogo";

describe("Catalogo", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(servicioCatalogo, "listarServiciosCatalogo").mockResolvedValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("filtra los servicios por categoría", async () => {
    const usuario = userEvent.setup();
    render(
      <MemoryRouter>
        <ProveedorCarrito>
          <Catalogo />
        </ProveedorCarrito>
      </MemoryRouter>,
    );

    expect(screen.getByText("Consulta general")).toBeInTheDocument();

    await usuario.selectOptions(screen.getByLabelText("Filtrar por categoría"), "Vacunación");

    expect(screen.getByText("Vacuna antirrábica canina")).toBeInTheDocument();
    expect(screen.queryByText("Consulta general")).not.toBeInTheDocument();
  });
});
