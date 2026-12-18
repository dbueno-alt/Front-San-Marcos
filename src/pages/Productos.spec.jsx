import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ProveedorCarrito } from "../context/ContextoCarrito";
import * as servicioProductos from "../services/servicioProductos";
import Productos from "./Productos";

const productosDemo = [
  {
    codigo: "MED-1",
    categoria: "Farmacia",
    nombre: "Antiparasitario Oral",
    especie: "Perros",
    presentacion: "Caja x 2",
    descripcion: "Control interno mensual.",
    precio: 14500,
    stock: 5,
  },
  {
    codigo: "ALI-1",
    categoria: "Nutrición",
    nombre: "Alimento Renal",
    especie: "Gatos",
    presentacion: "Bolsa 2 kg",
    descripcion: "Soporte renal clínico.",
    precio: 28900,
    stock: 0,
  },
];

function renderProductos() {
  return render(
    <MemoryRouter>
      <ProveedorCarrito>
        <Productos />
      </ProveedorCarrito>
    </MemoryRouter>,
  );
}

describe("Productos", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(servicioProductos, "listarProductos").mockResolvedValue(productosDemo);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("carga productos, filtra por categoría y deshabilita los sin stock", async () => {
    const usuario = userEvent.setup();
    renderProductos();

    expect(await screen.findByText("Antiparasitario Oral")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sin stock" })).toBeDisabled();

    await usuario.selectOptions(screen.getByLabelText("Filtrar por categoría"), "Farmacia");

    expect(screen.getByText("Antiparasitario Oral")).toBeInTheDocument();
    expect(screen.queryByText("Alimento Renal")).not.toBeInTheDocument();
  });

  it("agrega un producto con stock al carrito", async () => {
    const usuario = userEvent.setup();
    renderProductos();

    await screen.findByText("Antiparasitario Oral");
    await usuario.click(screen.getByRole("button", { name: "Agregar al carrito" }));

    expect(screen.getByRole("status")).toHaveTextContent("Antiparasitario Oral se agregó al carrito.");
    const guardado = JSON.parse(localStorage.getItem("san_marcos_carrito"));
    expect(guardado).toHaveLength(1);
    expect(guardado[0]).toMatchObject({ codigo: "MED-1", tipo: "PRODUCTO", cantidad: 1 });
  });

  it("muestra una alerta si falla la conexión con el microservicio de productos", async () => {
    servicioProductos.listarProductos.mockRejectedValueOnce(new Error("No se pudo conectar con el catálogo de productos."));
    renderProductos();

    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo conectar con el catálogo de productos.");
  });
});
