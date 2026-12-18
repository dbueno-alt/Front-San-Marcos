import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { servicios as serviciosLocales } from "../data/catalogo";
import { IMAGENES_SERVICIO } from "../data/imagenesServicios";
import { useCarrito } from "../context/ContextoCarrito";
import { listarServiciosCatalogo } from "../services/servicioCatalogo";
import { formatearPrecio } from "../utils/precio";

const IMAGENES_CATEGORIA = {
  Consultas: "/img/servicios/consulta.jpg",
  Vacunación: "/img/servicios/vacunacion.jpg",
  Cirugía: "/img/servicios/procedimiento.jpg",
  Desparasitación: "/img/servicios/control.jpg",
  Exámenes: "/img/servicios/odontologia.jpg",
  Otros: "/img/servicios/felinos.jpg",
};

const catalogoLocal = serviciosLocales.map((servicio) => ({
  ...servicio,
  descripcion: servicio.observaciones || `Atención veterinaria para ${servicio.especie.toLowerCase()}.`,
  imagen: IMAGENES_SERVICIO[servicio.codigo] || IMAGENES_CATEGORIA[servicio.categoria] || "/img/mascotas.jpg",
}));

function Catalogo() {
  const [servicios, setServicios] = useState(catalogoLocal);
  const [categoria, setCategoria] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [catalogoRemoto, setCatalogoRemoto] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const { agregar } = useCarrito();

  useEffect(() => {
    let activo = true;
    listarServiciosCatalogo()
      .then((datos) => {
        if (!activo || !Array.isArray(datos) || datos.length === 0) return;
        setServicios(datos.map((servicio) => ({
          ...servicio,
          imagen: servicio.imagen || IMAGENES_SERVICIO[servicio.codigo] || IMAGENES_CATEGORIA[servicio.categoria] || "/img/mascotas.jpg",
        })));
        setCatalogoRemoto(true);
      })
      .catch(() => { if (activo) setCatalogoRemoto(false); });
    return () => { activo = false; };
  }, []);

  const categorias = useMemo(() => ["Todas", ...new Set(servicios.map((servicio) => servicio.categoria))], [servicios]);
  const visibles = servicios.filter((servicio) => {
    const coincideCategoria = categoria === "Todas" || servicio.categoria === categoria;
    const texto = `${servicio.nombre} ${servicio.especie} ${servicio.categoria}`.toLocaleLowerCase("es-CL");
    return coincideCategoria && texto.includes(busqueda.trim().toLocaleLowerCase("es-CL"));
  });

  function agregarServicio(servicio) {
    agregar(servicio);
    setMensaje(`${servicio.nombre} se agregó al carrito.`);
  }

  return (
    <main className="container catalog-page py-5">
      <header className="catalog-page__heading">
        <p className="eyebrow">Veterinaria San Marcos · Rancagua</p>
        <h1>Servicios para el bienestar de tu mascota</h1>
        <p>Conoce cada prestación, revisa el valor referencial y agrégala a tu solicitud.</p>
        <span className="catalog-page__count">{visibles.length} servicios disponibles</span>
      </header>

      {!catalogoRemoto && (
        <Alert variant="info" className="mb-4">
          Mostrando el catálogo de demostración. Las solicitudes se confirman con la clínica.
        </Alert>
      )}
      {mensaje && <Alert variant="success" role="status" dismissible onClose={() => setMensaje("")}>{mensaje}</Alert>}

      <div className="catalog-toolbar mb-4">
        <Form.Group controlId="buscar-servicio">
          <Form.Label>Buscar un servicio</Form.Label>
          <Form.Control
            type="search"
            placeholder="Consulta, vacuna, examen…"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
        </Form.Group>
        <Form.Group controlId="categoria-servicio">
          <Form.Label>Filtrar por categoría</Form.Label>
          <Form.Select value={categoria} onChange={(evento) => setCategoria(evento.target.value)}>
            {categorias.map((opcion) => <option key={opcion}>{opcion}</option>)}
          </Form.Select>
        </Form.Group>
      </div>

      {visibles.length === 0 ? (
        <p role="status">No encontramos servicios con esos filtros.</p>
      ) : (
        <div className="service-grid">
          {visibles.map((servicio) => (
            <Card className="service-card" key={servicio.codigo}>
              <div className="service-card__image-wrap">
                <Card.Img
                  variant="top"
                  src={servicio.imagen}
                  alt={`Atención veterinaria: ${servicio.nombre}`}
                  loading="lazy"
                />
                <span className="service-card__category">{servicio.categoria}</span>
              </div>
              <Card.Body className="d-flex flex-column">
                <div className="service-card__meta">{servicio.especie} <span>·</span> {servicio.duracion}</div>
                <Card.Title>{servicio.nombre}</Card.Title>
                <Card.Text className="service-card__description">
                  {servicio.descripcion || servicio.observaciones || "Atención profesional para tu mascota."}
                </Card.Text>
                <div className="service-card__footer mt-auto">
                  <div>
                    <span className="service-card__price-label">Precio referencial</span>
                    <strong>{formatearPrecio(servicio.precio)}</strong>
                  </div>
                  <Button variant="primary" onClick={() => agregarServicio(servicio)}>
                    Agregar al carrito
                  </Button>
                </div>
                <Link className="service-card__detail" to={`/servicios/${servicio.codigo}`}>
                  Ver detalles del servicio
                </Link>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      <div className="catalog-note mt-4">
        Los valores son referenciales. El carrito prepara una solicitud; no procesa pagos ni reserva una hora.
      </div>
    </main>
  );
}

export default Catalogo;
