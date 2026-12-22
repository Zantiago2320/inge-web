# App Web de Salud, Sueño y Hábitos

Base inicial para desarrollo local por integrante. El backend usa Java 25, Spring Boot, MySQL, Spring Security con JWT/BCrypt y validación. Maven Wrapper fija Maven 3.10.2 para todos los integrantes. El frontend usa React, Vite y Tailwind CSS.

> Esta aplicación es una herramienta de seguimiento de bienestar. No diagnostica, trata ni reemplaza la orientación de un profesional de la salud.

## Requisitos

- JDK 25.
- MySQL 8.0+ (Workbench es opcional; también puede usarse el cliente `mysql`).
- Node.js 22.12 o superior (incluye npm) para el frontend.
- Conexión a Internet en la primera ejecución del Maven Wrapper para descargar Maven 3.10.2 y dependencias.

## Inicio local

1. En MySQL Workbench, abre y ejecuta [`database/initial-schema.sql`](./database/initial-schema.sql). Crea `salud_habitos`, las tablas principales y el catálogo inicial.
2. Desde `backend`, configura `DB_USERNAME` y `DB_PASSWORD` en el entorno si tus credenciales locales no son `root`/vacía. La conexión predeterminada es `localhost:3306/salud_habitos`.
3. En una terminal, inicia la API:

   ```powershell
   cd backend
   $env:DB_USERNAME = "root"
   $env:DB_PASSWORD = "tu-clave-local"
   $bytes = New-Object byte[] 32
   [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
   $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
   .\mvnw.cmd spring-boot:run
   ```

   En macOS/Linux genera una clave local con `export JWT_SECRET="$(openssl rand -base64 32)"` y usa `./mvnw spring-boot:run`. El perfil `local` es el predeterminado. El backend escucha en `http://localhost:8080`; la comprobación pública está en `GET /api/health`.
4. En otra terminal, inicia el frontend. `npm.cmd install` solo hace falta la primera vez:

   ```powershell
   cd frontend
   npm.cmd install
   npm.cmd run dev
   ```

   Abre `http://localhost:5173`. En macOS/Linux usa `npm`. Si la API no está en `http://localhost:8080`, copia `frontend/.env.example` como `frontend/.env.local` y cambia `VITE_API_URL`.
5. Registra una cuenta desde la interfaz e inicia sesión. Primero se abre Resumen; usa el menú para ir a las demás secciones. La app almacena el JWT en `sessionStorage` y envía `Authorization: Bearer ...` a los endpoints protegidos.

No hay usuarios de demostración ni contraseñas precargados: registra una cuenta propia. Las opciones del catálogo se insertan de forma idempotente por el SQL y, como respaldo, por el seeder de Spring Boot.

## Pruebas

Desde `backend`, ejecuta `.\mvnw.cmd test` en Windows (`./mvnw test` en macOS/Linux). Las pruebas unitarias iniciales de `DailyEntryService` no requieren una conexión a MySQL. Para verificar flujos HTTP completos, inicia MySQL y la API y usa la interfaz local.

Desde `frontend`, ejecuta `npm.cmd test` para las pruebas de la interfaz y `npm.cmd run build` para generar la versión de publicación en `frontend/dist`.

## API disponible

| Método | Ruta | Acceso | Propósito |
| ------ | ---- | ------ | --------- |
| GET | `/api/health` | Público | Verificar disponibilidad |
| POST | `/api/auth/register` | Público | Crear cuenta y recibir JWT |
| POST | `/api/auth/login` | Público | Iniciar sesión y recibir JWT |
| DELETE | `/api/auth/me` | JWT | Borrar cuenta y registros asociados |
| GET | `/api/foods` | JWT | Consultar catálogo |
| GET | `/api/entries` | JWT | Consultar registros del usuario autenticado |
| POST | `/api/entries` | JWT | Registrar sueño, agua, ánimo y notas |

Cada consulta de registros usa el usuario autenticado por JWT; no acepta un ID de usuario enviado por el cliente. Se permite un registro diario por usuario y fecha.

## Perfiles y configuración

- `application.properties`: puerto, perfil local predeterminado y propiedades comunes.
- `application-local.properties`: valores convenientes solo para desarrollo local; `ddl-auto=update`.
- `application-deploy.properties`: requiere variables de entorno y usa `ddl-auto=validate`.
- `backend/.env.example`: lista de variables a configurar. Spring Boot no carga automáticamente archivos `.env`; exporta sus valores al entorno antes de iniciar.

Para despliegue, configura `SPRING_PROFILES_ACTIVE=deploy`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` y `APP_CORS_ALLOWED_ORIGINS`. `JWT_SECRET` debe ser aleatorio, privado y de al menos 32 bytes; no lo escribas en archivos versionados. Termina TLS/HTTPS en el proxy o plataforma de despliegue y usa una URL MySQL segura.

## Estructura

```text
database/
  initial-schema.sql
backend/
  mvnw / mvnw.cmd
  .mvn/wrapper/
  src/main/java/com/saludhabitos/
    config/       # Seguridad, CORS y catálogo inicial
    domain/       # Entidades JPA
    repository/   # Acceso a datos
    security/     # JWT
    service/      # Casos de uso
    web/          # Controladores REST y DTOs
  src/main/resources/
    application.properties
    application-local.properties
    application-deploy.properties
frontend/
  index.html
  vite.config.js
  assets/images/logo.svg
  src/main.jsx      # Entrada de React
  src/style.css     # Colores y estilos base
  src/reactApi.js   # Cliente HTTP y sesión
  src/data.js       # Llamadas a la API
  src/components/   # Pantallas y piezas reutilizables (ui/)
```

El SQL deja listas tablas para perfil, grupos de alimentos y ejercicio. Su API y formularios serán una siguiente fase; la primera pantalla conectada implementa cuenta, registro diario básico y consulta del catálogo.

Para responsabilidades, modelo y contratos por capa, consulta [`docs/architecture.md`](./docs/architecture.md). El documento técnico completo —incluidas variables, endpoints, modelo de datos e historias de usuario— está en [`docs/documentacion-tecnica.md`](./docs/documentacion-tecnica.md).

## Siguientes fases sugeridas

1. Añadir pruebas de controlador/API, perfiles personales, grupos alimentarios consumidos y sugerencias de balance.
2. Completar ejercicios con detalles de fuerza/cardio/yoga, historial y reglas de descanso.
3. Agregar análisis semanal/mensual y gestión de cuenta con confirmación y reautenticación.
4. Integrar opcionalmente chat con IA detrás de un módulo aislado; el flujo esencial no dependerá de él.

La eliminación de cuenta está implementada; requiere confirmación en la interfaz y borra en cascada los datos relacionales asociados en MySQL.
