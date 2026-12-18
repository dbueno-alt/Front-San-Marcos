import { Card, Col, Container, Row } from "react-bootstrap";
import consulta from "../assets/consulta.jpg";
import mascotas from "../assets/mascotas.jpg";
import vacunacion from "../assets/vacunacion.jpg";

const galeria = [
  {
    titulo: "Revisión veterinaria",
    descripcion: "Evaluación y cuidado para acompañar la salud de cada mascota.",
    imagen: mascotas,
    textoAlternativo: "Veterinarios revisan a un perro y un gato durante una consulta"
  },
  {
    titulo: "Vacunación preventiva",
    descripcion: "La prevención forma parte del cuidado responsable de las mascotas.",
    imagen: vacunacion,
    textoAlternativo: "Un veterinario prepara una vacuna para un perro"
  },
  {
    titulo: "Atención clínica",
    descripcion: "Atención profesional para responder a las necesidades de cada paciente.",
    imagen: consulta,
    textoAlternativo: "Un equipo veterinario atiende a un perro en una consulta"
  }
];

export default function Multimedia() {
  return (
    <main className="py-4">
      <Container>
        <header className="mb-4">
          <p className="text-uppercase text-success fw-semibold mb-2">Veterinaria San Marcos</p>
          <h1>Multimedia</h1>
          <p className="text-muted mb-0">
            Una galería referencial de cuidados y atenciones veterinarias.
          </p>
        </header>

        <section aria-label="Galería de atención veterinaria" className="mb-5">
          <Row className="g-4">
            {galeria.map((elemento) => (
              <Col key={elemento.titulo} xs={12} md={6} lg={4}>
                <Card className="h-100 overflow-hidden">
                  <Card.Img
                    variant="top"
                    src={elemento.imagen}
                    alt={elemento.textoAlternativo}
                    style={{ height: "250px", objectFit: "cover" }}
                  />
                  <Card.Body>
                    <Card.Title as="h2" className="h5">{elemento.titulo}</Card.Title>
                    <Card.Text className="text-muted mb-0">{elemento.descripcion}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </section>

        <section aria-labelledby="titulo-video-informativo">
          <Card className="shadow-sm">
            <Card.Body className="p-4">
              <h2 id="titulo-video-informativo" className="h4 mb-2">
                Video informativo: cuidado preventivo de mascotas
              </h2>
              <p className="text-muted mb-3">
                Resumen audiovisual sobre controles periódicos, vacunación y atención clínica en Veterinaria San Marcos.
              </p>
              <div className="ratio ratio-16x9 mb-3">
                <video
                  controls
                  preload="metadata"
                  poster={mascotas}
                  aria-label="Video informativo de Veterinaria San Marcos"
                >
                  <source src="/media/cuidados-veterinarios.mp4" type="video/mp4" />
                  <track
                    src="/media/cuidados-veterinarios-es.vtt"
                    kind="captions"
                    srcLang="es"
                    label="Español"
                    default
                  />
                  Tu navegador no puede reproducir el video integrado.{" "}
                  <a href="/media/cuidados-veterinarios.mp4">Descargar video informativo</a>.
                </video>
              </div>
              <p className="small text-muted mb-0">
                Alternativa textual: la clínica ofrece atención preventiva, vacunación y consultas programadas para perros, gatos, conejos y aves.
              </p>
            </Card.Body>
          </Card>
        </section>
      </Container>
    </main>
  );
}
