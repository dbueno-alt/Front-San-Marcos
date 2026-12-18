# Veterinaria San Marcos — Frontend

Interfaz React para consultar los servicios de la veterinaria, crear una cuenta e iniciar sesión, y gestionar citas e historial.

La [guía de estudio de la rúbrica frontend](docs/rubrica-frontend.md) relaciona cada indicador con los archivos y la evidencia que debes presentar.

## Requisitos

- Node.js y npm.
- Docker Desktop con Docker Compose para levantar Auth y Back.

## Configuración local

Las URL de desarrollo están en `.env.development` y pueden ajustarse para el entorno local:

- `VITE_AUTH_API_URL`: URL base de Auth.
- `VITE_ACTIVIDADES_API_URL`: URL base del API de citas.

Los valores que empiezan con `VITE_` son visibles en el navegador. No guardar secretos en estos valores.

## Verificar el frontend

Desde esta carpeta, ejecuta las comprobaciones antes de subir cambios:

```powershell
npm ci
npm run test:run
npm run lint
npm run build
```

La acción de GitHub **Verificación del frontend** ejecuta pruebas, lint y compilación en cada push o pull request.

## Levantar el sistema completo en Windows

Los repositorios Auth y Back tienen cada uno su propio Docker Compose y su propia base MySQL. Mantén abiertos tres terminales.

1. En la carpeta `Auth-San-Marcos-`, copia `.env.example` a `.env`, completa las contraseñas de la base y pega un secreto aleatorio Base64 en `JWT_SECRET`.
2. En esa misma terminal, inicia Auth:

```powershell
docker compose up --build -d
docker compose ps
```

3. En la carpeta `Back-San-Marcos`, copia `.env.example` a `.env`, completa sus contraseñas y configura en `JWT_SECRET` exactamente el mismo secreto que usa Auth. Inicia Back:

```powershell
docker compose up --build -d
docker compose ps
```

4. En esta carpeta (`Front-San-Marcos`), instala dependencias e inicia la interfaz:

```powershell
npm ci
npm run dev
```

La interfaz estará en `http://localhost:5173`, Auth en `http://localhost:8081` y Back en `http://localhost:8082`. `.env.development` ya apunta a esas direcciones. Auth y Back esperan a que su propia base MySQL esté saludable antes de iniciar; guardan sus datos en volúmenes distintos.

Para detener los contenedores, ejecuta `docker compose down` desde cada carpeta de servicio. Esto conserva las bases de datos.

Para generar la versión de producción del frontend:

```text
npm run build
```

La configuración `.env.production` dirige las solicitudes a los prefijos que Nginx reenvía a Auth y Back.

## Despliegue AWS

El procedimiento del proyecto, las unidades systemd y la configuración Nginx están en [docs/despliegue-aws.md](docs/despliegue-aws.md) y [deploy](deploy/).

## Ubicación de la clínica

La ruta /ubicacion muestra el mapa y las indicaciones cuando estén configuradas las variables VITE_CLINICA_DIRECCION, VITE_CLINICA_LAT y VITE_CLINICA_LNG. Completa esos valores con la dirección y coordenadas confirmadas por el equipo; mientras falten, la página avisa que la ubicación está pendiente. Los valores VITE_ quedan visibles en el frontend y no deben contener secretos.
