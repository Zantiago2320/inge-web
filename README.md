# App Web de Salud, Sueño y Hábitos

Aplicación web para registrar sueño, agua, ánimo, alimentos y ejercicio, y ver estadísticas personales. El backend usa Java 25, Spring Boot 3.5.16, MySQL, Spring Security con JWT/BCrypt y validación. Maven Wrapper fija Maven 3.10.2 para todos los integrantes. El frontend usa React, Vite y Tailwind CSS, y se adapta a celular, tableta y computador.

> Esta aplicación es una herramienta de seguimiento de bienestar. No diagnostica, trata ni reemplaza la orientación de un profesional de la salud.

## Funciones

- **Cuenta:** crear cuenta, iniciar y cerrar sesión, y eliminarla confirmando la contraseña actual.
- **Resumen:** promedios de la semana, últimos siete días y registros recientes.
- **Mi día:** crear y editar un registro por fecha con sueño, agua, ánimo, nota y alimentos.
- **Historial:** todos los registros con su detalle.
- **Ejercicio:** crear, editar y eliminar sesiones de cardio, yoga o pilates y pesas.
- **Estadísticas:** gráficas de sueño y agua, promedios, rachas y ánimo por semana o mes.
- **Alimentos:** catálogo por grupos.
- **Perfil:** peso, estatura y nivel de actividad, todos opcionales.
- **Ayuda:** guía de uso de cada sección.

## Requisitos

- JDK 25.
- MySQL 8.0+ (Workbench es opcional; también puede usarse el cliente `mysql`).
- Node.js 22.12 o superior (incluye npm) para el frontend.
- Conexión a Internet en la primera ejecución del Maven Wrapper para descargar Maven 3.10.2 y dependencias.

## Inicio local

1. En MySQL, crea la base de datos `railway` si aún no existe. Después abre y ejecuta [`database/initial-schema.sql`](./database/initial-schema.sql); el script selecciona `railway`, crea las tablas y carga el catálogo inicial.
2. Desde `backend`, configura `DB_USERNAME` y `DB_PASSWORD` en el entorno si tus credenciales locales no son `root`/vacía. La conexión predeterminada es `localhost:3306/railway`.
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

Desde `backend`, ejecuta `.\mvnw.cmd test` en Windows (`./mvnw test` en macOS/Linux). Las pruebas unitarias cubren registros diarios, ejercicio, resumen y reglas de bienestar, y no requieren una conexión a MySQL. Para verificar flujos HTTP completos, inicia MySQL y la API y usa la interfaz local.

Desde `frontend`, ejecuta `npm.cmd test` para las pruebas de la interfaz y `npm.cmd run build` para generar la versión de publicación en `frontend/dist`.

## API disponible

| Método | Ruta | Acceso | Propósito |
| ------ | ---- | ------ | --------- |
| GET | `/api/health` | Público | Verificar disponibilidad |
| POST | `/api/auth/register` | Público | Crear cuenta y recibir JWT |
| POST | `/api/auth/login` | Público | Iniciar sesión y recibir JWT |
| DELETE | `/api/auth/me` | JWT + contraseña actual en JSON (`{"password":"..."}`) | Borrar cuenta y registros asociados |
| GET | `/api/foods` | JWT | Consultar catálogo |
| GET | `/api/entries` | JWT | Consultar registros del usuario autenticado |
| POST | `/api/entries` | JWT | Registrar sueño, agua, ánimo, notas y alimentos |
| PUT | `/api/entries/{id}` | JWT | Editar un registro propio |
| GET | `/api/profile` | JWT | Consultar el perfil |
| PUT | `/api/profile` | JWT | Guardar peso, estatura y nivel de actividad |
| GET | `/api/exercises` | JWT | Consultar sesiones de ejercicio |
| POST | `/api/exercises` | JWT | Registrar una sesión |
| PUT | `/api/exercises/{id}` | JWT | Editar una sesión propia |
| DELETE | `/api/exercises/{id}` | JWT | Eliminar una sesión propia |
| GET | `/api/exercises/{sessionId}/strength` | JWT | Consultar los ejercicios de fuerza de una sesión propia |
| POST | `/api/exercises/{sessionId}/strength` | JWT | Agregar un ejercicio a una sesión propia de pesas |
| PUT | `/api/exercises/{sessionId}/strength/{strengthId}` | JWT | Actualizar un ejercicio de fuerza relacionado |
| DELETE | `/api/exercises/{sessionId}/strength/{strengthId}` | JWT | Eliminar un ejercicio de fuerza relacionado |
| GET | `/api/summary?period=WEEK` | JWT | Promedios, racha y datos por día; `WEEK` (7 días) o `MONTH` (30 días) |
| GET | `/api/suggestions` | JWT | Ideas de alimentos, aviso de sueño y recomendación de descanso activo; se muestra en el dashboard |

Cada consulta usa el usuario autenticado por JWT; no acepta un ID de usuario enviado por el cliente. Se permite un registro diario por usuario y fecha.

El CRUD relacional de ejercicios se realiza sobre `ExerciseSession` y `StrengthExercise`: la sesión es el padre y los ejercicios de fuerza son recursos anidados. Las operaciones anidadas verifican que la sesión pertenezca al usuario autenticado.

### Respuestas HTTP y errores

- `200`: lectura o actualización exitosa.
- `201`: creación exitosa.
- `204`: eliminación exitosa sin cuerpo.
- `400`: validación o datos incorrectos.
- `401`: token ausente, vencido o inválido.
- `403`: acceso denegado, contraseña actual incorrecta al eliminar la cuenta o preflight CORS desde un origen no permitido.
- `404`: recurso inexistente o que no pertenece al usuario; se evita revelar recursos ajenos.
- `500`: error inesperado; se registra en el servidor y se responde con Problem Details sin filtrar detalles internos.

La API habilita respuestas Problem Details para errores HTTP; `ApiExceptionHandler` normaliza errores inesperados.

## Arquitectura y modelo de datos

### Arquitectura de despliegue

```mermaid
flowchart LR
    subgraph R["Railway"]
        FE["Front_Salud<br/>Frontend React/Vite"]
        API["API Spring Boot<br/>Java 25"]
        DB[("MySQL")]
    end
    U["Persona usuaria<br/>Navegador"] -->|"HTTPS"| FE
    FE -->|"HTTPS · JSON · JWT<br/>VITE_API_URL"| API
    API -->|"JDBC<br/>DB_URL y credenciales"| DB
```

### Relaciones principales (MER)

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : tiene
    USERS ||--o{ DAILY_ENTRIES : registra
    DAILY_ENTRIES ||--o{ DAILY_ENTRY_FOODS : incluye
    FOOD_OPTIONS ||--o{ DAILY_ENTRY_FOODS : seleccionada
    USERS ||--o{ EXERCISE_SESSIONS : realiza
    EXERCISE_SESSIONS ||--o{ STRENGTH_EXERCISES : contiene
```

La arquitectura detallada, diagramas C4, componentes, definición del problema, requisitos y justificación del stack están en [`docs/ARQUITECTURA_Y_CLOUD.md`](./docs/ARQUITECTURA_Y_CLOUD.md).
La guía cronometrada para presentar el video entre cuatro integrantes está en [`docs/GUIA_VIDEO_SUSTENTACION.md`](./docs/GUIA_VIDEO_SUSTENTACION.md).

## Perfiles y configuración

- `application.properties`: puerto, perfil local predeterminado y propiedades comunes.
- `application-local.properties`: valores convenientes solo para desarrollo local; `ddl-auto=update`.
- `application-deploy.properties`: requiere variables de entorno y usa `ddl-auto=validate`.
- `backend/.env.example`: lista de variables a configurar. Spring Boot no carga automáticamente archivos `.env`; exporta sus valores al entorno antes de iniciar.

### Variables para Railway

Configura estas variables en el servicio backend de Railway. Usa como directorio raíz del servicio `backend`, donde se encuentra el `Dockerfile`. Si el servicio de base de datos tiene otro nombre, reemplaza `MySQL` en las referencias `${{MySQL.VARIABLE}}` por el nombre correspondiente.

| Variable | Valor |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `deploy` |
| `PORT` | Railway la proporciona automáticamente; no fijar un puerto manual. |
| `DB_URL` | `jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?serverTimezone=UTC` |
| `DB_USERNAME` | `${{MySQL.MYSQLUSER}}` |
| `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |
| `JWT_SECRET` | Secreto privado aleatorio de al menos 32 bytes. No lo agregues al repositorio. |
| `APP_CORS_ALLOWED_ORIGINS` | Origen público de `Front_Salud`, por ejemplo `https://<dominio-publico-frontend>`, sin ruta ni barra final. |
| `JWT_EXPIRATION_MINUTES` | Opcional; por defecto `720`. |

El perfil `deploy` usa `ddl-auto=validate`: crea/prepara primero la base `railway` e inicializa sus tablas con `database/initial-schema.sql`. El backend escucha en el `PORT` de Railway. En el servicio frontend `Front_Salud`, configura `VITE_API_URL=https://<dominio-publico-api>` antes del build; Vite incorpora esa URL durante la compilación y elimina las barras finales al construir las peticiones. `frontend/.env.example` contiene la URL local.

Para desarrollo local, crea `frontend/.env.local` si necesitas cambiar `VITE_API_URL`. En el backend define `JWT_SECRET` y, si aplica, `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` antes de ejecutar Spring Boot. No guardes secretos reales en `.env.example`, README ni otros archivos versionados.

El equipo confirmó que Railway y Free Tier ya fueron probados. La captura [`docs/despliegue.png`](./docs/despliegue.png) muestra en línea los servicios MySQL, backend y `Front_Salud`. `firebase.json` conserva una configuración alternativa para Firebase Hosting; no representa por sí sola el despliegue activo. Registra las URL públicas finales y el video de sustentación en la plataforma o documento externo de entrega ACA.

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

Los archivos de la versión anterior del frontend, sin React, siguen en el repositorio pero la aplicación no los usa: `config.js`, `assets/styles.css` y, en `src`, `api.js`, `auth.js`, `entries.js`, `exercises.js`, `main.js`, `profile.js` y `stats.js`.

Consulta [`docs/ARQUITECTURA_Y_CLOUD.md`](./docs/ARQUITECTURA_Y_CLOUD.md) para problema, requerimientos, diagramas C4/MER, stack y despliegue cloud; [`docs/MATRIZ_QA.md`](./docs/MATRIZ_QA.md) para las pruebas; y [`docs/GUIA_VIDEO_SUSTENTACION.md`](./docs/GUIA_VIDEO_SUSTENTACION.md) para organizar la sustentación en video.

## Siguientes fases sugeridas

1. Añadir pruebas de integración con MySQL además de las pruebas unitarias y de controlador existentes.
2. Integrar opcionalmente chat con IA detrás de un módulo aislado; el flujo esencial no dependerá de él.

El dashboard presenta sugerencias de alimentos y descanso calculadas por la API. Para eliminar la cuenta, la interfaz solicita la contraseña actual y el backend la verifica antes de borrar en cascada los datos asociados.
