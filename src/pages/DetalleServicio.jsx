import { useEffect, useState } from "react";
import { Alert, Button, Card, Container } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import { servicios as serviciosLocales } from "../data/catalogo";
import { IMAGENES_SERVICIO } from "../data/imagenesServicios";
import { useCarrito } from "../context/ContextoCarrito";
import { listarServiciosCatalogo } from "../services/servicioCatalogo";
import { formatearPrecio } from "../utils/precio";

const IMAGENES = {
  Consultas: "/img/servicios/consulta.jpg",
  Vacunación: "/img/servicios/vacunacion.jpg",
  Cirugía: "/img/servicios/procedimiento.jpg",
  Desparasitación: "/img/servicios/control.jpg",
  Exámenes: "/img/servicios/odontologia.jpg",
  Otros: "/img/servicios/felinos.jpg",
};

function DetalleServicio() {
  const { codigo } = useParams();
  const [servicio, setServicio] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const { agregar } = useCarrito();

  useEffect(() => {
    let activo = true;
    const local = serviciosLocales.find((item) => item.codigo === codigo);
    if (local && activo) setServicio({ ...local, imagen: IMAGENES_SERVICIO[local.codigo] || IMAGENES[local.categoria] || "/img/mascotas.jpg" });
    listarServiciosCatalogo().then((datos) => {
      const remoto = datos.find((item) => item.codigo === codigo);
      if (activo && remoto) setServicio({ ...remoto, imagen: remoto.imagen || IMAGENES_SERVICIO[remoto.codigo] || IMAGENES[remoto.categoria] || "/img/mascotas.jpg" });
    }).catch(() => {});
    return () => { activo = false; };
  }, [codigo]);

  if (!servicio) {
    return <Container className="py-5"><h1>Servicio no encontrado</h1><Link to="/catalogo">Volver al catálogo</Link></Container>;
  }

  return (
    <Container className="py-5 service-detail-page">
      <p><Link to="/catalogo">Servicios</Link> / {servicio.categoria}</p>
      <Card className="service-detail-card">
        <img src={servicio.imagen} alt={`Atención veterinaria: ${servicio.nombre}`} />
        <Card.Body>
          <span className="service-card__category service-detail-card__category">{servicio.categoria}</span>
          <h1>{servicio.nombre}</h1>
          <p>{servicio.descripcion || servicio.observaciones || "Atención profesional para tu mascota."}</p>
          <dl className="service-detail-facts">
            <div><dt>Especie</dt><dd>{servicio.especie}</dd></div>
            <div><dt>Duración aproximada</dt><dd>{servicio.duracion}</dd></div>
            <div><dt>Precio referencial</dt><dd>{formatearPrecio(servicio.precio)}</dd></div>
          </dl>
          {mensaje && <Alert variant="success" role="status">{mensaje}</Alert>}
          <Button onClick={() => setMensaje(`${servicio.nombre} se agregó al carrito.`) || agregar(servicio)}>
            Agregar al carrito
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default DetalleServicio;
