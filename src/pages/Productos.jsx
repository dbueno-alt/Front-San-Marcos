import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useCarrito } from "../context/ContextoCarrito";
import { listarProductos } from "../services/servicioProductos";
import { formatearPrecio } from "../utils/precio";

function Productos() {
  const [productos, setProductos] = useState([]);
  const [categoria, setCategoria] = useState("Todas");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const { agregar } = useCarrito();

  useEffect(() => {
    let activo = true;
    listarProductos().then((datos) => { if (activo) setProductos(datos); })
      .catch((problema) => { if (activo) setError(problema.message); });
    return () => { activo = false; };
  }, []);

  const categorias = useMemo(() => ["Todas", ...new Set(productos.map((p) => p.categoria))], [productos]);
  const visibles = categoria === "Todas" ? productos : productos.filter((p) => p.categoria === categoria);

  return (
    <Container className="py-5 catalog-page">
      <p className="eyebrow">Veterinaria San Marcos</p>
      <h1>Productos para tu mascota</h1>
      <p>Catálogo conectado al servicio de Productos. La disponibilidad se confirma al coordinar con la clínica.</p>
      {error && <Alert variant="warning" role="alert">{error} Inicia el microservicio Productos para consultar el inventario.</Alert>}
      {mensaje && <Alert variant="success" role="status">{mensaje}</Alert>}
      <Form.Group className="mb-4" controlId="categoria-producto">
        <Form.Label>Filtrar por categoría</Form.Label>
        <Form.Select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          {categorias.map((c) => <option key={c}>{c}</option>)}
        </Form.Select>
      </Form.Group>
      {!error && visibles.length === 0 ? (
        <Alert variant="info">No hay productos disponibles en esta categoría.</Alert>
      ) : (
        <div className="service-grid">
          {visibles.map((producto) => (
            <Card className="service-card" key={producto.codigo}>
              <div className="service-card__image-wrap">
                <Card.Img src={producto.imagen || "/img/mascotas.jpg"} alt={producto.nombre} loading="lazy" />
                <span className="service-card__category">{producto.categoria}</span>
              </div>
              <Card.Body className="d-flex flex-column">
                <div className="service-card__meta">{producto.especie} · {producto.presentacion}</div>
                <Card.Title>{producto.nombre}</Card.Title>
                <Card.Text className="service-card__description">{producto.descripcion}</Card.Text>
                <div className="service-card__footer mt-auto">
                  <div><span className="service-card__price-label">Precio referencial</span><strong>{formatearPrecio(producto.precio)}</strong></div>
                  <Button disabled={producto.stock <= 0} onClick={() => {
                    agregar({ ...producto, tipo: "PRODUCTO" });
                    setMensaje(`${producto.nombre} se agregó al carrito.`);
                  }}>{producto.stock > 0 ? "Agregar al carrito" : "Sin stock"}</Button>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
      <p className="catalog-note mt-4">Los medicamentos requieren indicación veterinaria. La solicitud de carrito no cobra ni confirma una compra por sí sola.</p>
      <Link to="/carrito">Ver carrito</Link>
    </Container>
  );
}

export default Productos;
