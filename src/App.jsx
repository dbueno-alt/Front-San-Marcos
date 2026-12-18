import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

// Contexto y Seguridad
import { ProveedorSesion } from "./context/ContextoSesion";
import { ProveedorCarrito } from "./context/ContextoCarrito";
import { RutaProtegida } from "./components/RutaProtegida";
import { RUTAS_POR_ROL } from "./config/roles";

// Componentes Generales
import Cabecera from "./components/Cabecera";
import Navegacion from "./components/Navegacion";
import PiePagina from "./components/PiePagina";

// Páginas principales y gestión de citas/usuarios
const Inicio = lazy(() => import("./pages/Inicio"));
const Catalogo = lazy(() => import("./pages/Catalogo"));
const DetalleServicio = lazy(() => import("./pages/DetalleServicio"));
const Carrito = lazy(() => import("./pages/Carrito"));
const Productos = lazy(() => import("./pages/Productos"));
const Citas = lazy(() => import("./pages/Citas"));
const Contacto = lazy(() => import("./pages/Contacto"));
const DetalleNoticia = lazy(() => import("./pages/DetalleNoticia"));
const Multimedia = lazy(() => import("./pages/Multimedia"));
const NoEncontrada = lazy(() => import("./pages/NoEncontrada"));
const Noticias = lazy(() => import("./pages/Noticias"));
const Nosotros = lazy(() => import("./pages/Nosotros"));
const Ubicacion = lazy(() => import("./pages/Ubicacion"));
const CitasAdmin = lazy(() => import("./pages/admin/CitasAdmin"));
const PanelAdministrador = lazy(() =>
  import("./pages/PanelAdministrador").then((modulo) => ({ default: modulo.PanelAdministrador })),
);
const VeterinarioAtenciones = lazy(() =>
  import("./pages/VeterinarioAtenciones").then((modulo) => ({ default: modulo.VeterinarioAtenciones })),
);
const Login = lazy(() =>
  import("./pages/Login").then((modulo) => ({ default: modulo.Login })),
);
const Registro = lazy(() =>
  import("./pages/Registro").then((modulo) => ({ default: modulo.Registro })),
);

const SinAcceso = () => (
  <div className="container py-4">
    <div className="alert alert-danger text-center my-4" role="alert">
      <h4>Acceso Denegado</h4>
      <p>No tienes los permisos necesarios para acceder a esta sección.</p>
    </div>
  </div>
);

export default function App() {
  return (
    <ProveedorSesion>
      <ProveedorCarrito>
      <Cabecera />
      <Navegacion />
      <Suspense fallback={<main className="container route-loading" role="status">Cargando página…</main>}>
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/" element={<Inicio />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/noticias" element={<Noticias />} />
          <Route path="/noticias/:id" element={<DetalleNoticia />} />
          <Route path="/multimedia" element={<Multimedia />} />
          <Route path="/contacto" element={<Contacto />} />

          {/* La información pública de servicios está disponible sin iniciar sesión. */}
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/servicios/:codigo" element={<DetalleServicio />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/carrito" element={<Carrito />} />

          {/* Rutas de Autenticación */}
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/sin-acceso" element={<SinAcceso />} />

          {/* Rutas Protegidas: Dueño de mascota (USER) */}
          <Route element={<RutaProtegida rolesPermitidos={RUTAS_POR_ROL.citas} />}>
            <Route path="/citas" element={<Citas />} />
          </Route>

          {/* Rutas Protegidas: Médico Veterinario (Atenciones, indicaciones y recetas) */}
          <Route element={<RutaProtegida rolesPermitidos={RUTAS_POR_ROL.atencionesVeterinarias} />}>
            <Route path="/veterinario/atenciones" element={<VeterinarioAtenciones />} />
          </Route>

          {/* Rutas Protegidas: Recepcionista y Administrador (Gestión operativa de citas) */}
          <Route element={<RutaProtegida rolesPermitidos={RUTAS_POR_ROL.administracionCitas} />}>
            <Route path="/admin/citas" element={<CitasAdmin />} />
          </Route>

          {/* Rutas Protegidas: Exclusivo Administrador (Gestión de usuarios y roles) */}
          <Route element={<RutaProtegida rolesPermitidos={RUTAS_POR_ROL.administracionUsuarios} />}>
            <Route path="/admin" element={<Navigate to="/admin/usuarios" replace />} />
            <Route path="/admin/usuarios" element={<PanelAdministrador />} />
          </Route>

          {/* Mapa de la clínica: cualquier usuario autenticado */}
          <Route element={<RutaProtegida />}>
            <Route path="/ubicacion" element={<Ubicacion />} />
          </Route>

          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </Suspense>
      <PiePagina />
      </ProveedorCarrito>
    </ProveedorSesion>
  );
}
