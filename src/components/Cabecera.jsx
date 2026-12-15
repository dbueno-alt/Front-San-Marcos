import { Link } from "react-router-dom";

function Cabecera() {
  return (
    <header className="site-masthead">
      <div className="container site-masthead__inner">
        <Link className="site-brand" to="/" aria-label="Veterinaria San Marcos, inicio">
          <span className="site-brand__mark" aria-hidden="true">SM</span>
          <span className="site-brand__copy">
            <span className="site-brand__name">Veterinaria San Marcos</span>
            <span className="site-brand__tagline">Cuidado veterinario cercano · Rancagua</span>
          </span>
        </Link>
        <p className="site-masthead__specialties mb-0">
          Atención para perros, gatos, conejos y aves
        </p>
      </div>
    </header>
  );
}

export default Cabecera;
