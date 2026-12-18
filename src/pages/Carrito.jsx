import { useState } from "react";
import { Alert, Button, Container, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useCarrito } from "../context/ContextoCarrito";
import { useSesion } from "../context/ContextoSesion";
import { enviarSolicitudServicios } from "../services/servicioCarrito";
import { formatearPrecio } from "../utils/precio";

function Carrito() {
  const { items, cambiarCantidad, quitar, vaciar, subtotal } = useCarrito();
  const { usuario } = useSesion();
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function solicitarServicios() {
    setError("");
    setMensaje("");
    setEnviando(true);
    try {
      const solicitud = await enviarSolicitudServicios(items);
      vaciar();
      setMensaje(`Solicitud ${solicitud.codigo || `#${solicitud.id}`} recibida. La clínica confirmará disponibilidad y horario.`);
    } catch (solicitudError) {
      setError(solicitudError.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Container className="py-5 cart-page">
      <p className="eyebrow">Tu selección</p>
      <h1>Carrito de servicios</h1>
      <p>Revisa las prestaciones antes de enviar una solicitud a la clínica.</p>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {mensaje && <Alert variant="success" role="status">{mensaje}</Alert>}

      {items.length === 0 ? (
        <section className="cart-empty">
          <span aria-hidden="true">♡</span>
          <h2>Tu carrito está vacío</h2>
          <p>Explora los servicios y agrega los que necesitas para tu mascota.</p>
          <Link className="btn btn-primary" to="/catalogo">Ver servicios</Link>
        </section>
      ) : (
        <div className="cart-layout">
          <div className="cart-lines">
            {items.map((item) => (
              <article className="cart-line" key={item.codigo}>
                <img src={item.imagen || "/img/mascotas.jpg"} alt="" />
                <div className="cart-line__description">
                  <span>{item.categoria}</span>
                  <h2>{item.nombre}</h2>
                  <p>{item.especie} · {item.duracion}</p>
                  <strong>{formatearPrecio(item.precio)}</strong>
                </div>
                <Form.Group className="cart-line__quantity" controlId={`cantidad-${item.codigo}`}>
                  <Form.Label>Cantidad</Form.Label>
                  <Form.Control type="number" min="0" max="20" value={item.cantidad}
                    onChange={(evento) => cambiarCantidad(item.codigo, evento.target.value)} />
                </Form.Group>
                <Button variant="link" className="cart-line__remove" onClick={() => quitar(item.codigo)}>
                  Quitar
                </Button>
              </article>
            ))}
          </div>

          <aside className="cart-summary">
            <h2>Resumen</h2>
            <p><span>Servicios seleccionados</span><strong>{items.reduce((suma, item) => suma + item.cantidad, 0)}</strong></p>
            <p><span>Subtotal referencial</span><strong>{formatearPrecio(subtotal)}</strong></p>
            {!usuario ? (
              <>
                <p className="small">Inicia sesión para enviar la solicitud y que la clínica pueda contactarte.</p>
                <Link className="btn btn-primary w-100" to="/login">Iniciar sesión</Link>
              </>
            ) : (
              <Button className="w-100" disabled={enviando} onClick={solicitarServicios}>
                {enviando ? "Enviando…" : "Solicitar estos servicios"}
              </Button>
            )}
            <Button variant="outline-secondary" className="w-100 mt-2" onClick={vaciar}>Vaciar carrito</Button>
            <small>La solicitud no genera un cobro ni reserva automáticamente una hora. La clínica confirmará disponibilidad y precio final.</small>
          </aside>
        </div>
      )}
    </Container>
  );
}

export default Carrito;
