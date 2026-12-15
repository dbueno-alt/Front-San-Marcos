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

        <section aria-label="Galería de atención veterinaria">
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
      </Container>
    </main>
  );
}
