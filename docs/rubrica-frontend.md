# Guía de estudio y evidencia de la rúbrica frontend

Esta guía vincula los indicadores de la rúbrica EFT con el código que debes saber explicar y la evidencia que puedes mostrar. El frontend está implementado con React y Vite; Auth y Back son servicios separados.

## Indicadores de tu parte

| Indicador | Qué debes explicar | Código y evidencia para mostrar |
| --- | --- | --- |
| IE1.1.1, IE1.1.2 | Las páginas se escriben como componentes JSX y React los convierte en HTML semántico. CSS personalizado define la identidad visual y Bootstrap aporta grillas y utilidades adaptables. | `src/App.jsx`, páginas en `src/pages/`, estilos en `src/index.css`. Muestra Inicio, Catálogo y una página interna. |
| IE1.2.1, IE1.2.2 | Los formularios relacionan cada etiqueta con su control, limitan datos con `required`, longitudes y tipos, y usan autocompletado. La lógica adicional valida reglas de negocio, por ejemplo correo, contraseña y fecha futura. Región determina las comunas disponibles. | `src/pages/Login.jsx`, `Registro.jsx`, `Contacto.jsx`, `Citas.jsx` y `PanelAdministrador.jsx`. Muestra el registro y un error de validación. |
| IE1.3.1, IE1.3.2 | Los cambios se guardan en Git con commits descriptivos y se suben al repositorio remoto. `git status` comprueba el árbol de trabajo y `git log` muestra el historial. | Historial de GitHub del repositorio Front. Muestra commits y el estado de la rama; no describas operaciones que no hayas realizado. |
| IE2.1.1, IE2.1.2 | React permite separar páginas, componentes, contexto y servicios. Bootstrap y las reglas responsive adaptan tablas, formularios, navegación y grillas a pantallas pequeñas. | `src/components/`, `src/context/`, `src/services/`, `src/index.css`. Muestra la navegación y una tabla en ancho móvil. |
| IE2.3.1, IE2.3.2 | Vitest ejecuta las pruebas y React Testing Library verifica resultados visibles e interacciones. Los dobles de servicio aíslan la interfaz de las APIs; la prueba de contrato del servicio y las verificaciones Docker cubren la comunicación aparte. | Pruebas `*.spec.jsx` y `*.spec.js`. Ejecuta `npm run test:run`, `npm run lint` y `npm run build`. GitHub Actions ejecutará los tres pasos cuando subas cambios. |

## Indicadores grupales con aporte frontend

| Indicador | Aporte de frontend | Responsabilidad compartida |
| --- | --- | --- |
| IE3.1.1, IE3.1.2 | Envía y presenta los datos de las citas. | Back define el modelo, reglas de negocio y persistencia MySQL. |
| IE3.2.1, IE3.2.2 | `src/services/servicioCitas.js` llama a Auth y Back; las páginas muestran carga, error, datos y resultado CRUD. | Back publica los endpoints REST y Swagger; ambos repositorios deben estar activos para demostrar la comunicación. |
| IE3.3.1, IE3.3.2 | `ContextoSesion` conserva la sesión en `sessionStorage`; `RutaProtegida`, `Navegacion` y `config/roles.js` controlan rutas y enlaces por rol. | Auth emite y renueva JWT; Back valida la firma y vuelve a comprobar permisos. La restricción visual del frontend no sustituye la autorización del servidor. |

## Recorrido breve para demostrarlo

1. En Catálogo, explica la estructura de contenido y los estilos responsive.
2. En Registro, muestra etiquetas, autocompletado, selección de comuna según región y mensajes de validación.
3. Inicia sesión con una cuenta de demostración y recarga la pestaña para explicar `sessionStorage`.
4. Intenta abrir una ruta de otro rol y muestra el rechazo. Explica que Back aplica una segunda autorización.
5. Con una cuenta USER, crea, edita y archiva una cita; muestra el historial.
6. Enseña una prueba y la ejecución de `npm run test:run`; explica qué verifica y qué depende de Auth o Back.
7. En GitHub, muestra los commits de Front y el resultado de la acción **Verificación del frontend** después de subir esta rama.

## Límites que debes declarar con precisión

- `sessionStorage` se conserva al recargar la pestaña y termina al cerrarla; no es almacenamiento disponible para otras pestañas.
- Los recordatorios se muestran dentro del sitio; no se envían por correo ni SMS.
- Los servicios y valores visibles de `VITE_` no son secretos.
- Un resultado local de pruebas no demuestra que la acción de GitHub terminó: para mostrarla, primero debes subir el commit y revisar la pestaña Actions.
- El mapa necesita dirección y coordenadas confirmadas. Si faltan, la página avisa que la ubicación está pendiente.
