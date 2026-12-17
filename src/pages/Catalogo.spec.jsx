import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Catalogo from "./Catalogo";

describe("Catalogo", () => {
  it("filtra los servicios por categoría", async () => {
    const usuario = userEvent.setup();
    render(<MemoryRouter><Catalogo /></MemoryRouter>);

    expect(screen.getByText("Consulta general")).toBeInTheDocument();

    await usuario.selectOptions(screen.getByLabelText("Filtrar por categoría"), "Vacunación");

    expect(screen.getByText("Vacuna antirrábica canina")).toBeInTheDocument();
    expect(screen.queryByText("Consulta general")).not.toBeInTheDocument();
  });
});
