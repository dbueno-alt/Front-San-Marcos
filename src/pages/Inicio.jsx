import { Link } from "react-router-dom";
import mascotas from "../assets/mascotas.jpg";
import NoticiasDestacadas from "../components/NoticiasDestacadas";

const aspectosAtencion = [
  {
    numero: "01",
    titulo: "Atención para distintas mascotas",
    descripcion: "Atendemos perros, gatos, conejos y aves en Veterinaria San Marcos.",
  },
  {
    numero: "02",
    titulo: "Agenda y seguimiento",
    descripcion: "Solicita citas, revisa su estado y consulta el historial desde tu cuenta.",
  },
  {
    numero: "03",
    titulo: "Información clínica a mano",
    descripcion: "El equipo puede registrar diagnósticos, indicaciones y recetas asociadas a cada atención.",
  },
];

function Inicio() {
  return (
    <main className="home-page">
      <section className="home-hero" aria-labelledby="titulo-inicio">
        <div className="container home-hero__grid">
          <div className="home-hero__copy">
            <p className="eyebrow"><span /> Veterinaria San Marcos · Rancagua</p>
            <h1 id="titulo-inicio">Cuidamos la salud y el bienestar de tus mascotas</h1>
            <p className="home-hero__lead">
              Atención veterinaria cercana para perros, gatos, conejos y aves. Organiza
              las citas de tu mascota y mantén su información clínica a mano.
            </p>
            <div className="home-hero__actions">
              <Link className="btn btn-primary btn-lg" to="/registro">
                Crear cuenta y agendar
              </Link>
              <Link className="btn btn-outline-primary btn-lg" to="/catalogo">
                Explorar servicios
              </Link>
            </div>
            <div className="home-hero__facts" aria-label="Datos de la clínica">
              <span><strong>Desde 2009</strong> en Rancagua</span>
              <span><strong>4 especies</strong> de mascotas</span>
            </div>
          </div>
          <div className="home-hero__visual">
            <div className="home-hero__image-wrap">
              <img
                src={mascotas}
                alt="Un perro y un gato atendidos en Veterinaria San Marcos"
              />
              <div className="home-hero__image-note">
                <span className="home-hero__image-mark" aria-hidden="true">SM</span>
                <span><strong>Su bienestar,</strong><br />nuestra prioridad</span>
              </div>
            </div>
            <span className="home-hero__deco" aria-hidden="true">+</span>
          </div>
        </div>
      </section>

      <section className="container home-benefits" aria-labelledby="titulo-atencion">
        <div className="section-heading">
          <p className="eyebrow">Cuidado y seguimiento</p>
          <h2 id="titulo-atencion">Una atención más fácil de organizar</h2>
          <p>Conoce los servicios y gestiona cada paso de la atención de tu mascota.</p>
        </div>
        <div className="row g-4">
          {aspectosAtencion.map((aspecto) => (
            <div className="col-12 col-md-4" key={aspecto.numero}>
              <article className="benefit-card h-100">
                <div className="benefit-card__number">{aspecto.numero}</div>
                <div>
                  <h3>{aspecto.titulo}</h3>
                  <p>{aspecto.descripcion}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>

      <section className="home-news" aria-label="Noticias y consejos de la clínica">
        <div className="container">
          <NoticiasDestacadas />
        </div>
      </section>

      <section className="container home-cta" aria-labelledby="titulo-cta">
        <div>
          <p className="eyebrow">Tu próxima visita comienza aquí</p>
          <h2 id="titulo-cta">¿Necesitas atención para tu mascota?</h2>
          <p>Revisa nuestros servicios y crea tu cuenta para solicitar una cita.</p>
        </div>
        <Link className="btn btn-primary btn-lg" to="/registro">Comenzar</Link>
      </section>
    </main>
  );
}

export default Inicio;
