import { useState } from "react";
import { Alert, Container, Nav, Navbar, Button } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { useSesion } from "../context/ContextoSesion";
import { useCarrito } from "../context/ContextoCarrito";
import {
  puedeAdministrarUsuarios,
  puedeAtenderClinicamente,
  puedeGestionarCitas,
  RUTAS_POR_ROL,
} from "../config/roles";

function Navegacion() {
  const { usuario, salir } = useSesion();
  const { cantidadTotal } = useCarrito();
  const navigate = useNavigate();
  const [avisoCierre, setAvisoCierre] = useState("");

  const handleSalir = async () => {
    setAvisoCierre("");
    const revocacion = salir();
    navigate("/login");
    if (!(await revocacion)) {
      setAvisoCierre("La sesión se cerró en este navegador, pero Auth no confirmó la revocación del refresh token.");
    }
  };

  return (
    <>
      <Navbar expand="lg" data-bs-theme="light" className="site-nav">
      <Container>
        <Navbar.Toggle aria-controls="menu-principal" aria-label="Abrir menú principal" />

        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto site-nav__links" aria-label="Secciones principales">
            <Nav.Link as={NavLink} to="/" end>Inicio</Nav.Link>
            <Nav.Link as={NavLink} to="/catalogo">Servicios</Nav.Link>
            <Nav.Link as={NavLink} to="/productos">Productos</Nav.Link>
            <Nav.Link as={NavLink} to="/carrito" aria-label={`Carrito, ${cantidadTotal} servicios`}>
              Carrito <span className="cart-count">{cantidadTotal}</span>
            </Nav.Link>
            <Nav.Link as={NavLink} to="/nosotros">
              Nosotros
            </Nav.Link>
            <Nav.Link as={NavLink} to="/noticias">
              Noticias
            </Nav.Link>
            <Nav.Link as={NavLink} to="/multimedia">
              Multimedia
            </Nav.Link>
            <Nav.Link as={NavLink} to="/contacto">
              Contacto
            </Nav.Link>
          </Nav>

          {/* Opciones de Autenticación y Roles */}
          <Nav className="ms-lg-auto align-items-lg-center gap-2 site-nav__account">
            {!usuario ? (
              <>
                <Nav.Link as={NavLink} to="/login" className="site-nav__login">
                  Iniciar sesión
                </Nav.Link>
                <Nav.Link as={NavLink} to="/registro" className="site-nav__register">
                  Crear cuenta
                </Nav.Link>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/ubicacion">
                  Cómo llegar
                </Nav.Link>
                {RUTAS_POR_ROL.citas.includes(usuario.rol) && (
                  <Nav.Link as={NavLink} to="/citas">
                    Mis citas
                  </Nav.Link>
                )}
                {puedeAtenderClinicamente(usuario) && (
                  <Nav.Link as={NavLink} to="/veterinario/atenciones">
                    Atenciones veterinarias
                  </Nav.Link>
                )}
                {puedeGestionarCitas(usuario) && (
                  <Nav.Link as={NavLink} to="/admin/citas">
                    Administrar citas
                  </Nav.Link>
                )}
                {puedeAdministrarUsuarios(usuario) && (
                  <Nav.Link as={NavLink} to="/admin/usuarios">
                    Usuarios y Roles
                  </Nav.Link>
                )}
                <Navbar.Text className="site-user-label">
                  <span>Sesión de</span>
                  <strong>{usuario.nombre}</strong>
                  <span className="site-user-role">{usuario.rol}</span>
                </Navbar.Text>
                <Button variant="outline-danger" size="sm" onClick={handleSalir}>
                  Cerrar Sesión
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
      </Navbar>
      {avisoCierre && (
        <Container className="mt-2">
          <Alert variant="warning" role="alert">{avisoCierre}</Alert>
        </Container>
      )}
    </>
  );
}

export default Navegacion;
