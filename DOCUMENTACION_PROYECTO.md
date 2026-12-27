# Documentación del proyecto — Salud y Hábitos

## Estado actual

**Salud y Hábitos** es una aplicación web completa para registrar sueño, hidratación, estado de ánimo, alimentos y ejercicios. Tiene un backend REST desarrollado con Spring Boot y un frontend desarrollado con React.

El proyecto está dividido en cuatro áreas principales:

- `frontend/`: interfaz React y reglas auxiliares del navegador.
- `backend/`: API REST, seguridad JWT, lógica de negocio y acceso a datos.
- `database/`: esquema consolidado de MySQL.
- `firebase.json`: configuración para publicar el frontend compilado en Firebase Hosting.
- `.idea/`: configuración local del entorno IntelliJ/IDEA; no forma parte de la ejecución.

Las dependencias ya instaladas y los resultados de compilación presentes en el equipo son:

- `frontend/node_modules/`: dependencias de Node.js.
- `frontend/dist/`: salida compilada del frontend.
- `backend/target/`: clases compiladas, pruebas y resultados de Maven.

Estos directorios son artefactos generados y no deben editarse manualmente.

## Arquitectura

```text
Navegador React
    |
    | HTTP + JSON + Bearer JWT
    v
Spring Boot REST API
    |
    | Spring Data JPA
    v
MySQL
```

La sesión actual se guarda en `sessionStorage` del navegador. Cuando se recibe una respuesta `401`, el frontend elimina la sesión y devuelve al usuario a la pantalla de autenticación.

El backend funciona sin sesiones de servidor (`STATELESS`) y protege las rutas excepto autenticación, salud y manejo de errores mediante un filtro JWT.

## Funcionalidades implementadas

- Registro e inicio de sesión con contraseñas cifradas mediante BCrypt.
- Emisión y validación de tokens JWT.
- Eliminación completa de la cuenta y sus registros asociados.
- Perfil con peso, altura y nivel de actividad.
- Registro diario con fecha, sueño, vasos de agua, estado de ánimo, notas y alimentos.
- Consulta, creación, edición y eliminación de registros diarios.
- Catálogo de alimentos agrupado por categorías.
- Registro de sesiones de ejercicio aeróbico o de fuerza.
- Detalle de ejercicios de fuerza con series, repeticiones y peso.
- Resumen estadístico y gráficas de sueño y agua.
- Rachas, conteo de estados de ánimo y sugerencias generales de bienestar.
- Navegación por hash entre las secciones de la aplicación.
- Estados de carga, error, vacío y reintento en la interfaz.

## API REST

| Ruta | Métodos | Función |
|---|---|---|
| `/api/health` | `GET` | Comprueba que el backend responde. |
| `/api/auth/register` | `POST` | Crea una cuenta y devuelve token y datos del usuario. |
| `/api/auth/login` | `POST` | Valida las credenciales y devuelve token y datos del usuario. |
| `/api/auth/me` | `DELETE` | Elimina la cuenta autenticada después de verificar la contraseña actual enviada en el JSON. |
| `/api/profile` | `GET`, `PUT` | Consulta o actualiza el perfil. |
| `/api/entries` | `GET`, `POST` | Lista o crea registros diarios. |
| `/api/entries/{id}` | `PUT`, `DELETE` | Modifica o elimina un registro propio. |
| `/api/foods` | `GET` | Devuelve el catálogo de alimentos. |
| `/api/exercises` | `GET`, `POST` | Lista o crea sesiones de ejercicio. |
| `/api/exercises/{id}` | `PUT`, `DELETE` | Modifica o elimina una sesión propia. |
| `/api/summary` | `GET` | Calcula estadísticas por periodo. |
| `/api/suggestions` | `GET` | Genera ideas de alimentos y avisos de sueño/descanso que se muestran en el dashboard. |

Todas las rutas protegidas requieren `Authorization: Bearer <token>`.

## Archivos raíz

| Archivo | Qué hace actualmente |
|---|---|
| `DOCUMENTACION_PROYECTO.md` | Describe el estado, la arquitectura y los archivos de mantenimiento del proyecto. |
| URLs y video ACA | Entregar la página, API, health check y video en la plataforma o documento externo de entrega; no se almacenan en este repositorio. |
| `database/initial-schema.sql` | Crea las tablas MySQL, restricciones, relaciones y catálogo inicial de alimentos. Está preparado para MySQL 8.0+ y actualmente usa la base `railway`. |
| `firebase.json` | Configuración alternativa de Firebase Hosting: apunta a `frontend/dist` y reescribe rutas de cliente a `index.html`; el despliegue activo está evidenciado en Railway. |

Los documentos de arquitectura, QA, guía del video y evidencia cloud están en `docs/`: `ARQUITECTURA_Y_CLOUD.md`, `MATRIZ_QA.md`, `GUIA_VIDEO_SUSTENTACION.md`, `postman/salud-habitos.postman_collection.json` y `despliegue.png`. La evidencia actual muestra los servicios Railway en línea; `firebase.json` es configuración alternativa, no evidencia del despliegue activo.

## Frontend

### Configuración y punto de entrada

| Archivo | Qué hace actualmente |
|---|---|
| `frontend/package.json` | Declara React, Vite, Vitest, Tailwind y los scripts `dev`, `build`, `preview` y `test`. |
| `frontend/package-lock.json` | Fija las versiones exactas de las dependencias instaladas. |
| `frontend/vite.config.js` | Configura React, Tailwind, el servidor de Vite en el puerto 5173 y las pruebas jsdom. |
| `frontend/.env.example` | Define el ejemplo de `VITE_API_URL`. |
| `frontend/config.js` | Contiene una configuración global antigua para la URL de la API; el flujo React principal usa `VITE_API_URL` en `reactApi.js`. |
| `frontend/index.html` | Documento HTML que monta `<div id="root">` y carga `src/main.jsx`. |
| `frontend/assets/images/logo.svg` | Logo utilizado por la aplicación. |
| `frontend/assets/styles.css` | Hoja de estilos alternativa o heredada. No es la hoja cargada por `src/main.jsx`. |

### Código React actual

| Archivo | Qué hace actualmente |
|---|---|
| `frontend/src/main.jsx` | Punto de entrada React; crea el root y activa `React.StrictMode`. |
| `frontend/src/App.jsx` | Decide entre autenticación y aplicación según la sesión. Atiende la expiración JWT. |
| `frontend/src/reactApi.js` | Maneja token, usuario, sesión, URL base, fetch, errores HTTP y evento de sesión vencida. |
| `frontend/src/reactAuth.js` | Envuelve registro, login y eliminación de cuenta usando `reactApi.js`. |
| `frontend/src/data.js` | Contiene las llamadas principales a recursos REST, incluidos resumen y sugerencias de la API. |
| `frontend/src/useResource.js` | Hook para cargar recursos, conservar datos al recargar y gestionar errores concurrentes. |
| `frontend/src/style.css` | Tema visual principal de Tailwind 4 y estilos globales del frontend React. |

### Utilidades y modelos del navegador

| Archivo | Qué hace actualmente |
|---|---|
| `frontend/src/dates.js` | Obtiene la fecha local y formatea fechas. |
| `frontend/src/labels.js` | Define estados de ánimo, grupos de alimentos, tipos de actividad e intensidades. |
| `frontend/src/utils.js` | Funciones de formato, comentarios diarios, resumen semanal y agrupación de alimentos. |
| `frontend/src/statsUtils.js` | Calcula rachas, rellena rangos de días y cuenta estados de ánimo. |
| `frontend/src/charts.js` | Construye gráficas de barras SVG para sueño y agua. |

### Componentes React de alto nivel

| Archivo | Qué hace actualmente |
|---|---|
| `frontend/src/components/Workspace.jsx` | Administra navegación y recursos de cuenta, incluidas sugerencias que recarga al modificar registros o ejercicios. |
| `frontend/src/components/AppShell.jsx` | Muestra encabezado, navegación y estructura general de la aplicación autenticada. |
| `frontend/src/components/AuthScreen.jsx` | Muestra los formularios de registro e inicio de sesión. |
| `frontend/src/components/Dashboard.jsx` | Página principal con resumen, sugerencias de alimentos/sueño/descanso de la API y acceso a secciones. |
| `frontend/src/components/Entries.jsx` | Coordina el formulario y la lista de registros diarios. |
| `frontend/src/components/EntryForm.jsx` | Permite crear o editar sueño, agua, ánimo, notas y alimentos. |
| `frontend/src/components/EntryDetails.jsx` | Presenta el detalle de una entrada y comentarios derivados de sus datos. |
| `frontend/src/components/History.jsx` | Muestra el historial de registros. |
| `frontend/src/components/Exercises.jsx` | Coordina listado y formularios de sesiones de ejercicio. |
| `frontend/src/components/ExerciseForm.jsx` | Permite crear o editar ejercicio aeróbico o ejercicios de fuerza. |
| `frontend/src/components/Foods.jsx` | Presenta el catálogo de alimentos disponible. |
| `frontend/src/components/Stats.jsx` | Controla periodos, estadísticas y gráficas. |
| `frontend/src/components/Profile.jsx` | Permite consultar/actualizar el perfil y eliminar la cuenta tras confirmar la contraseña actual. |
| `frontend/src/components/Help.jsx` | Explica el uso de la aplicación y muestra avisos de bienestar. |
| `frontend/src/components/BarChart.jsx` | Componente React para representar una serie mediante barras. |
| `frontend/src/components/Brand.jsx` | Presenta la marca y el nombre de la aplicación. |

### Componentes reutilizables

| Archivo | Qué hace actualmente |
|---|---|
| `frontend/src/components/ui/Button.jsx` | Botón reutilizable con variantes visuales. |
| `frontend/src/components/ui/Fields.jsx` | Campos, áreas de texto, pasos numéricos y grupos de opciones reutilizables. |
| `frontend/src/components/ui/HealthNotice.jsx` | Aviso reutilizable sobre el carácter informativo de la aplicación. |
| `frontend/src/components/ui/Icon.jsx` | Renderiza iconos SVG usados por la interfaz. |
| `frontend/src/components/ui/Layout.jsx` | Encabezados, tarjetas, insignias, contadores y bloques de estructura. |
| `frontend/src/components/ui/Modal.jsx` | Ventana modal reutilizable. |
| `frontend/src/components/ui/Segmented.jsx` | Selector visual con varias opciones. |
| `frontend/src/components/ui/States.jsx` | Estados reutilizables de carga, error, vacío y mensajes de formulario. |

### Código heredado o alternativo

Estos archivos pertenecen a una implementación anterior o paralela en JavaScript sin React. No son cargados por `frontend/src/main.jsx`, pero siguen formando parte del repositorio:

| Archivo | Qué hace actualmente |
|---|---|
| `frontend/src/main.js` | Controlador DOM del frontend antiguo. Busca elementos HTML y administra autenticación y navegación. |
| `frontend/src/api.js` | Cliente HTTP para la implementación antigua; mantiene token y usuario con `sessionStorage`. |
| `frontend/src/auth.js` | Registro, login y cierre de sesión para la implementación antigua. |
| `frontend/src/entries.js` | Llamadas REST de registros, alimentos, resumen y perfil para la implementación antigua. |
| `frontend/src/exercises.js` | Estado y operaciones de ejercicios para la implementación antigua. |
| `frontend/src/profile.js` | Estado y operaciones del perfil para la implementación antigua. |
| `frontend/src/stats.js` | Estado y carga de estadísticas para la implementación antigua. |

### Pruebas frontend

| Archivo | Qué verifica |
|---|---|
| `frontend/src/App.test.jsx` | Comportamiento principal de selección entre autenticación y workspace. |
| `frontend/src/reactApi.test.js` | Persistencia de sesión, solicitudes HTTP y errores/expiración. |
| `frontend/src/utils.test.js` | Utilidades de fechas, saludos diarios, resumen y agrupación. |
| `frontend/src/statsUtils.test.js` | Rachas, rangos de fechas y conteo de estados de ánimo. |
| `frontend/src/components/Entries.test.jsx` | Renderizado y comportamiento de registros. |
| `frontend/src/components/Workspace.test.jsx` | Coordinación y renderizado de las secciones principales. |
| `frontend/src/components/Profile.test.jsx` | Confirmación con contraseña actual, error de credenciales y borrado exitoso de cuenta. |
| `frontend/src/components/forms.test.jsx` | Comportamiento de los formularios React. |

## Backend

### Arranque y configuración

| Archivo | Qué hace actualmente |
|---|---|
| `backend/pom.xml` | Configura Maven, Java 25, Spring Boot 3.5.16, JPA, Security, Validation, MySQL, JWT y pruebas. |
| `backend/mvnw.cmd` | Wrapper de Maven para Windows. |
| `backend/.mvn/wrapper/maven-wrapper.properties` | Versión y origen del wrapper Maven. |
| `backend/.env.example` | Ejemplo de conexión a MySQL, puerto, secreto JWT y CORS. |
| `backend/src/main/java/com/saludhabitos/SaludHabitosApplication.java` | Punto de entrada de Spring Boot. |
| `backend/src/main/resources/application.properties` | Perfil predeterminado, puerto, zona horaria y parámetros generales JWT. |
| `backend/src/main/resources/application-local.properties` | Configuración local de MySQL, CORS y `ddl-auto=update`. |
| `backend/src/main/resources/application-deploy.properties` | Configuración de despliegue con variables externas y `ddl-auto=validate`. |

### Configuración

| Archivo | Qué hace actualmente |
|---|---|
| `backend/src/main/java/com/saludhabitos/config/SecurityConfig.java` | Configura JWT, rutas públicas solo para registro/login/salud, CORS, BCrypt y sesiones stateless; protege el borrado de cuenta. |
| `backend/src/main/java/com/saludhabitos/config/ClockConfig.java` | Expone o configura la zona horaria utilizada por las reglas temporales. |
| `backend/src/main/java/com/saludhabitos/config/CatalogSeeder.java` | Inserta datos iniciales o complementarios del catálogo mediante el arranque de Spring. |

### Dominio JPA

| Archivo | Qué representa |
|---|---|
| `UserAccount.java` | Usuario, nombre, correo, contraseña cifrada y cuenta creada. |
| `UserProfile.java` | Peso, altura y nivel de actividad asociados a un usuario. |
| `DailyEntry.java` | Registro diario de sueño, agua, ánimo, notas y relación con alimentos. |
| `FoodOption.java` | Alimento del catálogo, grupo y descripción. |
| `ExerciseSession.java` | Sesión de ejercicio, fecha, tipo, duración, intensidad y notas. |
| `StrengthExercise.java` | Detalle de una sesión de fuerza: ejercicio, series, repeticiones y peso. |

### Repositorios

| Archivo | Qué ofrece |
|---|---|
| `repository/UserAccountRepository.java` | Búsqueda por correo y operaciones JPA de usuarios. |
| `repository/UserProfileRepository.java` | Acceso JPA al perfil por usuario. |
| `repository/DailyEntryRepository.java` | Consultas por usuario, fecha y propiedad de un registro. |
| `repository/FoodOptionRepository.java` | Catálogo de alimentos y consulta de opciones por identificador. |
| `repository/ExerciseSessionRepository.java` | Consultas de sesiones por usuario y fecha. |

### Seguridad

| Archivo | Qué hace actualmente |
|---|---|
| `security/JwtService.java` | Genera y valida tokens JWT con secreto y expiración configurables. |
| `security/JwtAuthenticationFilter.java` | Lee el Bearer token de cada petición y establece la identidad autenticada. |

### Servicios

| Archivo | Qué hace actualmente |
|---|---|
| `service/AuthService.java` | Registro, login, cifrado, generación JWT y eliminación de cuentas. |
| `service/UserProfileService.java` | Consulta y actualización del perfil del usuario autenticado. |
| `service/DailyEntryService.java` | CRUD, propiedad de registros, unicidad por fecha y resolución de alimentos. |
| `service/ExerciseService.java` | CRUD de sesiones y CRUD anidado de ejercicios de fuerza, con validación y control de propiedad. |
| `service/InsightsService.java` | Calcula resúmenes, estadísticas y sugerencias a partir de registros. |
| `service/WellnessRulesService.java` | Contiene las reglas de sueño, agua y bienestar usadas por las estadísticas. |

### Controladores web

| Archivo | Qué expone actualmente |
|---|---|
| `web/AuthController.java` | Registro, login y eliminación de cuenta. |
| `web/ProfileController.java` | Consulta y actualización del perfil. |
| `web/DailyEntryController.java` | CRUD de registros diarios y sus solicitudes/respuestas JSON. |
| `web/FoodController.java` | Consulta del catálogo de alimentos. |
| `web/ExerciseController.java` | CRUD de sesiones y recursos anidados de fuerza. |
| `web/ApiExceptionHandler.java` | Registra excepciones inesperadas y devuelve `500` con Problem Details sin filtrar detalles internos. |
| `web/InsightsController.java` | Resúmenes estadísticos y sugerencias. |
| `web/HealthController.java` | Endpoint público de comprobación de salud. |

### Pruebas backend

| Archivo | Qué verifica |
|---|---|
| `backend/src/test/java/com/saludhabitos/service/DailyEntryServiceTest.java` | Creación, edición y eliminación de registros y reglas de propiedad. |
| `backend/src/test/java/com/saludhabitos/service/AuthServiceTest.java` | Verifica que solo la contraseña actual correcta autorice el borrado de la cuenta. |
| `backend/src/test/java/com/saludhabitos/web/AuthControllerTest.java` | Contrato HTTP de eliminación con contraseña en el cuerpo JSON. |
| `backend/src/test/java/com/saludhabitos/config/AuthSecurityTest.java` | Asegura autenticación en la ruta de borrado y mantiene público el login. |
| `backend/src/test/java/com/saludhabitos/service/ExerciseServiceTest.java` | CRUD, validaciones y propiedad de sesiones y ejercicios de fuerza relacionados. |
| `backend/src/test/java/com/saludhabitos/config/SecurityConfigTest.java` | Respuestas `403` por acceso denegado y origen CORS no permitido. |
| `backend/src/test/java/com/saludhabitos/web/ApiExceptionHandlerTest.java` | Respuesta `500` estructurada y preservación de estados HTTP de negocio. |
| `backend/src/test/java/com/saludhabitos/service/InsightsServiceTest.java` | Cálculo de resúmenes y sugerencias. |
| `backend/src/test/java/com/saludhabitos/service/WellnessRulesServiceTest.java` | Reglas de interpretación de sueño y hábitos. |
| `backend/src/test/java/com/saludhabitos/web/DailyEntryControllerTest.java` | Contratos HTTP del controlador de registros diarios. |

## Base de datos

El esquema contiene siete entidades principales:

1. `users`: cuenta y contraseña cifrada.
2. `user_profiles`: datos personales opcionales.
3. `food_options`: catálogo de alimentos.
4. `daily_entries`: registro diario por usuario y fecha.
5. `daily_entry_foods`: relación entre registros y alimentos.
6. `exercise_sessions`: sesiones de actividad.
7. `strength_exercises`: detalle de fuerza asociado a una sesión; se indexa por `session_id` para consultar recursos anidados.

Las reglas principales son:

- Un correo solo puede pertenecer a una cuenta.
- Un usuario solo puede tener un registro diario por fecha.
- Los registros no pueden existir sin usuario.
- Las horas de sueño deben estar entre 0 y 24.
- El agua no puede tener cantidades negativas.
- Las sesiones y perfiles se eliminan en cascada con su usuario.
- Los ejercicios de fuerza usan restricciones positivas para series y repeticiones.

## Cómo ejecutar

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Por defecto, Vite inicia en `http://localhost:5173`.

### Backend

Configurar MySQL y las variables descritas en `backend/.env.example`, y luego ejecutar:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Por defecto, Spring Boot inicia en `http://localhost:8080`.

El perfil local y `database/initial-schema.sql` usan la base `railway`; debe existir antes de ejecutar el script. `JWT_SECRET` debe ser una clave privada de al menos 32 bytes. El perfil de despliegue usa `ddl-auto=validate`, por lo que la base MySQL de Railway debe inicializarse con el esquema antes de desplegar la API.

### Railway y frontend publicado

El backend ya incluye `backend/Dockerfile`, que compila con Maven y Java 25 y ejecuta la imagen JRE 25. En Railway, configura el directorio raíz del servicio como `backend` para que encuentre ese Dockerfile. No hace falta un `Procfile` ni `railway.json` para este flujo.

Define en el servicio backend:

- `SPRING_PROFILES_ACTIVE=deploy`
- `DB_URL=jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?serverTimezone=UTC`
- `DB_USERNAME=${{MySQL.MYSQLUSER}}`
- `DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}`
- `JWT_SECRET`: secreto aleatorio privado de al menos 32 bytes.
- `APP_CORS_ALLOWED_ORIGINS`: URL pública del frontend, sin ruta ni barra final.
- `PORT`: lo proporciona Railway automáticamente.

En Firebase Hosting, establece `VITE_API_URL` con la URL pública del servicio backend **antes de ejecutar el build** y publica `frontend/dist`. Vite incorpora esta variable durante la compilación.

## Ejecución de pruebas

```powershell
cd frontend
npm test
```

```powershell
cd backend
.\mvnw.cmd test
```

## Nota de mantenimiento

El frontend React actual es el que se carga desde `index.html` mediante `src/main.jsx`. Los módulos antiguos basados en DOM siguen presentes en `src/main.js` y módulos relacionados, así que deben considerarse legado hasta que se confirme su retiro.
