import { useState } from "react";
import { Link } from "react-router-dom";
import { servicios } from "../data/catalogo";
import { formatearPrecio } from "../utils/precio";

function Catalogo() {
  const [categoriaServicio, setCategoriaServicio] = useState("Todas");
  const serviciosVisibles = categoriaServicio === "Todas"
    ? servicios
    : servicios.filter((servicio) => servicio.categoria === categoriaServicio);

  return (
    <main className="container catalog-page py-5">
      <header className="catalog-page__heading">
        <p className="eyebrow">Veterinaria San Marcos · Rancagua</p>
        <h1>Servicios veterinarios</h1>
        <p>Explora las prestaciones disponibles para la atención de tu mascota.</p>
        <span className="catalog-page__count">
          {serviciosVisibles.length} de {servicios.length} prestaciones
        </span>
      </header>

      <div className="catalog-page__filter mb-4">
        <label htmlFor="categoria-servicio" className="form-label">
          Filtrar por categoría
        </label>
        <select
          id="categoria-servicio"
          className="form-select"
          value={categoriaServicio}
          onChange={(evento) => setCategoriaServicio(evento.target.value)}
        >
          <option>Todas</option>
          <option>Consultas</option>
          <option>Vacunación</option>
          <option>Cirugía</option>
          <option>Desparasitación</option>
          <option>Exámenes</option>
          <option>Otros</option>
        </select>
      </div>

      {serviciosVisibles.length === 0 ? (
        <p>No hay servicios en esta categoría.</p>
      ) : (
        <div className="table-responsive catalog-page__table-wrap">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Categoría</th>
                <th scope="col">Servicio</th>
                <th scope="col">Especies</th>
                <th scope="col">Duración</th>
                <th scope="col">Precio referencial</th>
              </tr>
            </thead>
            <tbody>
              {serviciosVisibles.map((servicio) => (
                <tr key={servicio.codigo}>
                  <td>{servicio.categoria}</td>
                  <td>{servicio.nombre}</td>
                  <td>{servicio.especie}</td>
                  <td>{servicio.duracion}</td>
                  <td>{formatearPrecio(servicio.precio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Link className="btn btn-primary btn-lg mt-4" to="/login">
        Iniciar sesión para solicitar una cita
      </Link>
      <p className="small text-body-secondary mt-2 mb-0">
        Los precios son referenciales. Confirma con la clínica la disponibilidad y el valor final.
      </p>
      <p className="small mt-2">
        ¿Aún no tienes cuenta? <Link to="/registro">Regístrate aquí</Link>.
      </p>
    </main>
  );
}

export default Catalogo;
