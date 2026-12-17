# Despliegue AWS — Veterinaria San Marcos

Procedimiento adaptado a la Guía Práctica 18 y a las rutas y nombres reales de estos tres repositorios. Despliega React, Auth y Citas en una instancia Ubuntu EC2: Nginx recibe el tráfico público, los dos servicios Spring Boot escuchan solo en localhost y cada uno usa una base de datos MySQL/MariaDB distinta.

## Antes de empezar

Se necesitan las URL reales de los repositorios, una instancia Ubuntu EC2, su archivo de llave .pem y su IP pública o dominio. Esos datos dependen del grupo y no se guardan en Git. Las contraseñas de base de datos y JWT_SECRET se crean solo en EC2.

En el grupo de seguridad de EC2 permite:

| Puerto | Origen |
| --- | --- |
| 22 (SSH) | Solo la IP pública actual del equipo |
| 80 (HTTP) | Internet |

No abras 8081, 8082 ni 3306 a Internet. Nginx es el único punto público. Esta configuración sigue la guía docente, que publica HTTP por el puerto 80.

En PowerShell, restringe el acceso a la llave y conéctate:

    icacls .\CLAVE.pem /inheritance:r
    icacls .\CLAVE.pem /grant:r "$($env:USERNAME):(R)"
    icacls .\CLAVE.pem /remove:g "Users" "Authenticated Users" "Everyone"
    ssh -i .\CLAVE.pem ubuntu@IP_PUBLICA

## 1. Preparar EC2 y las dos bases

En la sesión SSH de EC2:

    sudo apt update
    sudo apt install -y mariadb-server openjdk-21-jre-headless nginx curl
    sudo systemctl enable --now mariadb nginx
    java -version

Abre MariaDB:

    sudo mariadb

Crea una base y un usuario local independientes para cada backend. Reemplaza cada contraseña con un valor propio, distinto y sin espacios:

    CREATE DATABASE conecta_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    CREATE DATABASE conecta_actividades CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

    CREATE USER 'auth_app'@'localhost' IDENTIFIED BY 'CAMBIAR_CLAVE_AUTH';
    CREATE USER 'citas_app'@'localhost' IDENTIFIED BY 'CAMBIAR_CLAVE_CITAS';

    GRANT ALL PRIVILEGES ON conecta_auth.* TO 'auth_app'@'localhost';
    GRANT ALL PRIVILEGES ON conecta_actividades.* TO 'citas_app'@'localhost';
    FLUSH PRIVILEGES;
    EXIT;

Auth solo recibe acceso a conecta_auth; Citas solo recibe acceso a conecta_actividades.

## 2. Crear los archivos privados de entorno

En EC2, crea archivos legibles solo por root:

    sudo mkdir -p /etc/veterinaria
    sudo install -o root -g root -m 600 /dev/null /etc/veterinaria/auth.env
    sudo install -o root -g root -m 600 /dev/null /etc/veterinaria/citas.env
    sudo nano /etc/veterinaria/auth.env

Contenido de /etc/veterinaria/auth.env:

    SPRING_PROFILES_ACTIVE=prod
    AUTH_DB_URL=jdbc:mysql://localhost:3306/conecta_auth
    AUTH_DB_USER=auth_app
    AUTH_DB_PASSWORD=CAMBIAR_CLAVE_AUTH
    JWT_SECRET=SECRETO_BASE64_COMPARTIDO
    APP_CORS_ALLOWED_ORIGIN=http://IP_PUBLICA_O_DOMINIO

Contenido de /etc/veterinaria/citas.env:

    SPRING_PROFILES_ACTIVE=prod
    ACT_DB_URL=jdbc:mysql://localhost:3306/conecta_actividades
    ACT_DB_USER=citas_app
    ACT_DB_PASSWORD=CAMBIAR_CLAVE_CITAS
    JWT_SECRET=SECRETO_BASE64_COMPARTIDO
    APP_CORS_ALLOWED_ORIGIN=http://IP_PUBLICA_O_DOMINIO

Genera un JWT_SECRET Base64 aleatorio en PowerShell local; pega el resultado directamente en ambos archivos privados, sin guardarlo en el proyecto:

    $bytes = [byte[]]::new(64)
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    [Convert]::ToBase64String($bytes)
    $rng.Dispose()

Copia exactamente el mismo valor a ambos archivos. Las dos contraseñas MySQL son distintas. APP_CORS_ALLOWED_ORIGIN debe ser el origen real que abrirá React, por ejemplo http://IP_PUBLICA. No publiques ni incluyas estos archivos en capturas.

Después de editarlos:

    sudo chown root:root /etc/veterinaria/*.env
    sudo chmod 600 /etc/veterinaria/*.env

## 3. Empaquetar los dos backends en Windows

En una terminal PowerShell dentro de cada repositorio:

    .\mvnw.cmd clean package

Auth genera target\auth-0.0.1-SNAPSHOT.jar; Back genera target\veterinaria-api-0.0.1-SNAPSHOT.jar. El empaquetado de Maven ejecuta las pruebas configuradas en cada backend.

Copia los JAR a EC2, cambiando RUTA\CLAVE.pem e IP_PUBLICA:

Desde Auth-San-Marcos-:

    scp -i "RUTA\CLAVE.pem" target\auth-0.0.1-SNAPSHOT.jar ubuntu@IP_PUBLICA:/tmp/veterinaria-auth.jar

Desde Back-San-Marcos:

    scp -i "RUTA\CLAVE.pem" target\veterinaria-api-0.0.1-SNAPSHOT.jar ubuntu@IP_PUBLICA:/tmp/veterinaria-citas.jar

En EC2, instala cada artefacto en su directorio:

    sudo mkdir -p /opt/veterinaria/auth /opt/veterinaria/citas
    sudo install -o root -g root -m 644 /tmp/veterinaria-auth.jar /opt/veterinaria/auth/app.jar
    sudo install -o root -g root -m 644 /tmp/veterinaria-citas.jar /opt/veterinaria/citas/app.jar

## 4. Instalar y activar los servicios systemd

Desde Front-San-Marcos, copia las dos unidades incluidas en deploy:

    scp -i "RUTA\CLAVE.pem" .\deploy\veterinaria-auth.service ubuntu@IP_PUBLICA:/tmp/
    scp -i "RUTA\CLAVE.pem" .\deploy\veterinaria-citas.service ubuntu@IP_PUBLICA:/tmp/

En EC2:

    sudo install -o root -g root -m 644 /tmp/veterinaria-auth.service /etc/systemd/system/veterinaria-auth.service
    sudo install -o root -g root -m 644 /tmp/veterinaria-citas.service /etc/systemd/system/veterinaria-citas.service
    sudo systemctl daemon-reload
    sudo systemctl enable --now veterinaria-auth veterinaria-citas
    sudo systemctl status veterinaria-auth --no-pager
    sudo systemctl status veterinaria-citas --no-pager

Comprueba primero desde EC2:

    curl -i http://127.0.0.1:8081/api/auth/health
    curl -i http://127.0.0.1:8082/api/v1/citas
    sudo ss -lntp | grep -E '8081|8082'

Auth debe responder 200; Citas sin JWT debe responder 401. Ambos puertos deben escuchar en 127.0.0.1, no en una interfaz pública.

## 5. Compilar React e instalar Nginx

En Front-San-Marcos, .env.production ya configura los prefijos públicos /api/auth-service y /api/activity-service. Compila:

    npm ci
    npm run build

Copia el contenido generado a EC2:

    scp -i "RUTA\CLAVE.pem" -r .\dist ubuntu@IP_PUBLICA:/tmp/

En EC2:

    sudo mkdir -p /var/www/veterinaria-san-marcos
    sudo cp -a /tmp/dist/. /var/www/veterinaria-san-marcos/
    sudo chown -R www-data:www-data /var/www/veterinaria-san-marcos
    sudo find /var/www/veterinaria-san-marcos -type d -exec chmod 755 {} \;
    sudo find /var/www/veterinaria-san-marcos -type f -exec chmod 644 {} \;

Desde Front-San-Marcos, copia la configuración Nginx existente:

    scp -i "RUTA\CLAVE.pem" .\deploy\nginx.conf ubuntu@IP_PUBLICA:/tmp/veterinaria-san-marcos.nginx

En EC2, instálala y valida la sintaxis antes de recargar:

    sudo install -o root -g root -m 644 /tmp/veterinaria-san-marcos.nginx /etc/nginx/sites-available/veterinaria-san-marcos
    sudo ln -sfn /etc/nginx/sites-available/veterinaria-san-marcos /etc/nginx/sites-enabled/veterinaria-san-marcos
    sudo unlink /etc/nginx/sites-enabled/default 2>/dev/null || true
    sudo nginx -t
    sudo systemctl reload nginx

Nginx publica React en /, envía /api/auth-service/** a Auth y /api/activity-service/** a Citas. Por ejemplo, /api/activity-service/v1/citas llega a /api/v1/citas en el backend. La palabra activity en el prefijo conserva el nombre ya configurado en el frontend; el servicio administra citas.

## 6. Verificar el flujo público y Swagger

Desde el computador del grupo:

    curl.exe -i http://IP_PUBLICA/api/auth-service/auth/health
    curl.exe -i http://IP_PUBLICA/api/activity-service/v1/citas

La primera ruta debe responder 200; la segunda, 401 sin un JWT. Después, abre la IP pública en el navegador, registra/inicia sesión y prueba el flujo de citas.

Para consultar Swagger sin abrir 8081 ni 8082 en el grupo de seguridad, deja esta sesión SSH abierta:

    ssh -i "RUTA\CLAVE.pem" -L 18081:127.0.0.1:8081 -L 18082:127.0.0.1:8082 ubuntu@IP_PUBLICA

Abre:

- Auth: http://localhost:18081/swagger-ui/index.html
- Citas: http://localhost:18082/swagger-ui/index.html

Citas requiere JWT para sus rutas protegidas. Usa el token emitido por Auth en el botón Authorize de Swagger.

## Diagnóstico y actualización

En EC2:

    sudo systemctl status nginx --no-pager
    sudo systemctl status veterinaria-auth --no-pager
    sudo systemctl status veterinaria-citas --no-pager
    sudo journalctl -u veterinaria-auth -n 80 --no-pager
    sudo journalctl -u veterinaria-citas -n 80 --no-pager
    sudo tail -n 80 /var/log/nginx/error.log

Al actualizar Auth o Citas, copia e instala solamente el JAR de ese servicio y reinicia su unidad (sudo systemctl restart veterinaria-auth o sudo systemctl restart veterinaria-citas). Al actualizar React, recompila dist y copia los archivos; no es necesario reiniciar los backends.

## Evidencias de la Guía 18

Al ejecutar el despliegue, guarden capturas que muestren sin secretos: reglas del grupo de seguridad (solo 22 restringido y 80 público), las dos bases y usuarios, servicios activos, listeners locales, Nginx válido, login y consulta protegida con JWT, y React funcionando desde la IP pública. La carpeta y archivos .env, las contraseñas y el secreto JWT no deben aparecer en las capturas.
