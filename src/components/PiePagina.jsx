import React from "react";

import { Link } from "react-router-dom";

function PiePagina() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <span className="site-brand__mark" aria-hidden="true">SM</span>
          <div>
            <strong>Veterinaria San Marcos</strong>
            <p>Cuidamos la salud y el bienestar de tus mascotas en Rancagua.</p>
          </div>
        </div>
        <nav className="site-footer__links" aria-label="Enlaces del pie de página">
          <Link to="/nosotros">Conócenos</Link>
          <Link to="/catalogo">Servicios</Link>
          <Link to="/noticias">Noticias</Link>
          <Link to="/multimedia">Multimedia</Link>
          <Link to="/contacto">Contacto</Link>
        </nav>
        <p className="site-footer__copyright mb-0">
          © {new Date().getFullYear()} Veterinaria San Marcos
        </p>
      </div>
    </footer>
  );
}

export default PiePagina;
