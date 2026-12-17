import React, { createContext, useContext, useEffect, useState } from "react";
import { EVENTO_SESION_EXPIRADA, servicioLogin } from "../services/servicioLogin";

const ContextoSesion = createContext();

export const ProveedorSesion = ({ children }) => {
  const [usuario, setUsuario] = useState(() => servicioLogin.obtenerUsuarioActual());

  useEffect(() => {
    const manejarSesionExpirada = () => setUsuario(null);
    window.addEventListener(EVENTO_SESION_EXPIRADA, manejarSesionExpirada);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, manejarSesionExpirada);
  }, []);

  const ingresar = async (correo, clave) => {
    const usuarioAutenticado = await servicioLogin.iniciarSesion(correo, clave);
    setUsuario(usuarioAutenticado);
    return usuarioAutenticado;
  };

  const registrar = async (nombre, correo, clave, region, comuna) => {
    const nuevoUsuario = await servicioLogin.registrarUsuario(nombre, correo, clave, region, comuna);
    setUsuario(nuevoUsuario);
    return nuevoUsuario;
  };

  const salir = () => {
    setUsuario(null);
    return servicioLogin.cerrarSesion();
  };

  return (
    <ContextoSesion.Provider value={{ usuario, ingresar, registrar, salir }}>
      {children}
    </ContextoSesion.Provider>
  );
};

export const useSesion = () => {
  const context = useContext(ContextoSesion);
  if (!context) {
    throw new Error("useSesion debe usarse dentro de un ProveedorSesion");
  }
  return context;
};
