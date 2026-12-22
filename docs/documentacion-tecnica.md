# Documento técnico del proyecto

## 1. Identificación

| Dato | Descripción |
| ---- | ----------- |
| Nombre | App Web de Salud, Sueño y Hábitos |
| Tipo | Aplicación web con frontend en React y API REST |
| Estado | Base funcional inicial; algunas tablas y funcionalidades están reservadas para fases futuras |
| Propósito | Registrar hábitos diarios y mostrar retroalimentación sencilla y amable |
| Idioma inicial | Español |
| Audiencia | Integrantes que desarrollan y prueban el proyecto localmente |

> **Aviso de salud:** la aplicación no diagnostica, trata ni reemplaza la atención de un profesional de la salud. Sus mensajes son orientativos y no constituyen consejo médico.

## 2. Alcance y estado funcional

### Disponible en esta versión

- Registro de cuenta e inicio de sesión con correo y contraseña.
- Contraseñas almacenadas como hash BCrypt.
- Autenticación stateless mediante JWT Bearer.
- Registro de un día por usuario y fecha: sueño, vasos de agua, ánimo y nota opcional.
- Consulta del historial del usuario autenticado.
- Mensaje orientativo si el registro del día tiene menos de 6 horas o entre 7 y 9 horas de sueño.
- Consulta de opciones de alimentos agrupadas por catálogo.
- Vista de ayuda posterior al inicio de sesión.
- Eliminación de cuenta, con borrado relacional en cascada.
- Perfiles locales y de despliegue separados; CORS configurable por variables.

### Preparado, pero todavía no funcional en la interfaz/API

- Perfil editable con peso, altura y nivel de actividad.
- Registro de grupos de alimentos consumidos y sugerencias de balance por grupo faltante.
- Registro de ejercicios; tablas SQL reservadas para sesiones y detalle de fuerza.
- Gráficas semanales/mensuales y cálculo de rachas.
- Reglas de carga acumulada, intensidad y descanso.
- Chat opcional con IA.

Las tablas SQL para perfil, alimentos vinculados al día y ejercicio son una base de esquema; no deben interpretarse como funciones ya expuestas por la API.

## 3. Stack tecnológico

| Capa | Tecnología | Uso |
| ---- | ---------- | --- |
| Frontend | HTML5, CSS3, JavaScript ES modules | Interfaz responsiva sin compilación ni dependencias de Node |
| Backend | Java 25, Spring Boot 3.4.4 | API HTTP y lógica de aplicación |
| API | Spring Web, Bean Validation | Controladores REST y validación de entradas |
| Persistencia | Spring Data JPA, Hibernate | Entidades y repositorios |
| Seguridad | Spring Security, JJWT, BCrypt | JWT Bearer, autorización y hash de contraseña |
| Base de datos | MySQL 8+ | Datos relacionales locales o futuros |
| Build | Maven Wrapper 3.10.2 | Build común entre equipos |
| Entorno de trabajo | Visual Studio Code | Edición y desarrollo local |

## 4. Arquitectura y estructura

```text
database/
  initial-schema.sql               Esquema y catálogo inicial para MySQL Workbench
backend/
  .mvn/wrapper/                    Versión Maven fijada
  src/main/java/com/saludhabitos/
    config/                        Spring Security, CORS y catálogo
    domain/                        UserAccount, DailyEntry, FoodOption
    repository/                    Repositorios Spring Data
    security/                      Filtro JWT y servicio de tokens
    service/                       AuthService y DailyEntryService
    web/                           Controladores REST y DTOs
  src/main/resources/
    application.properties         Configuración común y perfil predeterminado
    application-local.properties   Valores de desarrollo local
    application-deploy.properties Preparación para despliegue
  src/test/java/                   Pruebas unitarias
frontend/
  index.html                       Página que carga la aplicación
  vite.config.js                   Servidor de desarrollo, compilación y pruebas
  src/main.jsx                     Entrada de React
  src/style.css                    Colores y estilos base (Tailwind CSS)
  src/reactApi.js                  Cliente HTTP y token
  src/reactAuth.js                 Registro, login y baja
  src/data.js                      Llamadas a la API
  src/components/                  Pantallas y piezas reutilizables (ui/)
docs/
  architecture.md                  Decisiones arquitectónicas
  documentacion-tecnica.md         Este documento
```

### Responsabilidades

- **`web`**: traduce HTTP a solicitudes de servicio, valida DTOs y define respuestas.
- **`service`**: aplica reglas de caso de uso y determina el usuario por identidad autenticada.
- **`repository`**: consulta y persiste datos mediante Spring Data.
- **`domain`**: entidades JPA y relaciones.
- **`security`**: emite/verifica JWT y establece el principal de la solicitud.
- **Frontend `src`**: mantiene separadas llamadas API, autenticación e interacción de vistas; el estilo puede reemplazarse sin cambiar los servicios HTTP.

## 5. Perfiles de ejecución

| Perfil | Configuración | Uso |
| ------ | ------------- | --- |
| `local` (predeterminado) | MySQL en localhost; Hibernate `ddl-auto=update`; secreto JWT local de desarrollo; CORS localhost | Desarrollo y pruebas por integrante |
| `deploy` | Credenciales, secreto JWT, puerto y orígenes CORS requeridos; Hibernate `ddl-auto=validate` | Validar esquema y conectar una futura plataforma |

Para activar despliegue, define `SPRING_PROFILES_ACTIVE=deploy`. Prepara el esquema antes de arrancar: el perfil `deploy` valida la estructura y no crea/actualiza tablas automáticamente. En producción, sirve la aplicación detrás de HTTPS y no reutilices secretos locales.

## 6. Variables y configuración

Las variables de entorno prevalecen sobre los valores por defecto de Spring. El archivo [`backend/.env.example`](../backend/.env.example) es una lista de referencia; **Spring Boot no carga automáticamente archivos `.env`**.

| Variable | Local | Deploy | Descripción |
| -------- | ----- | ------ | ----------- |
| `SERVER_PORT` | Opcional; `8080` | Opcional; `8080` | Puerto HTTP de Spring Boot |
| `DB_URL` | Opcional; MySQL `localhost:3306/salud_habitos` | Obligatoria | URL JDBC completa, incluyendo base, opciones SSL y zona horaria |
| `DB_USERNAME` | Opcional; `root` | Obligatoria | Usuario MySQL |
| `DB_PASSWORD` | Opcional; vacío si la cuenta local no tiene clave | Obligatoria | Contraseña MySQL; nunca versionarla |
| `JWT_SECRET` | Obligatoria; genera una clave aleatoria de desarrollo para cada equipo | Obligatoria | Secreto HMAC privado para firmar tokens; al menos 32 bytes |
| `JWT_EXPIRATION_MINUTES` | Opcional; `720` | Opcional; `720` | Duración del JWT en minutos |
| `APP_CORS_ALLOWED_ORIGINS` | Opcional; localhost puertos `5500` y `5173` | Obligatoria | Lista separada por comas de orígenes frontend permitidos |
| `SPRING_PROFILES_ACTIVE` | No necesario; `local` es el predeterminado | `deploy` | Perfil de configuración que se activa |

### Configuración del frontend

La URL de la API es `http://localhost:8080` si no se indica otra. Para cambiarla, copiar `frontend/.env.example` como `frontend/.env.local` y editar:

```text
VITE_API_URL=http://localhost:8080
```

El valor se lee al iniciar o compilar el frontend; después de cambiarlo hay que volver a ejecutar el comando.

La URL debe corresponder al backend accesible desde el navegador. Para producción, servir la página por HTTPS y usar URL HTTPS de la API.

## 7. Modelo de datos

El script [`database/initial-schema.sql`](../database/initial-schema.sql) crea la base `salud_habitos` y las siguientes tablas:

| Tabla | Propósito | Estado |
| ----- | --------- | ------ |
| `users` | Nombre, correo único, hash de contraseña y fecha de creación | Implementado con JPA/API |
| `daily_entries` | Una entrada por usuario y fecha: sueño, vasos de agua, ánimo y notas | Implementado con JPA/API |
| `food_options` | Catálogo de opciones agrupadas | Implementado con JPA/API |
| `user_profiles` | Peso, altura y nivel de actividad | Tabla reservada; falta entidad y API |
| `daily_entry_foods` | Alimentos/opciones asociados a un registro diario | Tabla reservada; falta entidad y API |
| `exercise_sessions` | Actividad, fecha, duración, intensidad y notas | Tabla reservada; falta entidad y API |
| `strength_exercises` | Ejercicio de fuerza, series, repeticiones y peso | Tabla reservada; falta entidad y API |

Las claves foráneas de datos personales usan `ON DELETE CASCADE`. La asociación de catálogo impide borrar opciones todavía vinculadas (`ON DELETE RESTRICT`). El catálogo se siembra con opciones de ejemplo; no se crean usuarios ni contraseñas de demostración.

## 8. API REST actual

Base local: `http://localhost:8080`.

| Método | Endpoint | Autenticación | Descripción y resultado |
| ------ | -------- | ------------- | ----------------------- |
| `GET` | `/api/health` | Pública | Estado `{ "status": "ok" }` |
| `POST` | `/api/auth/register` | Pública | Crea cuenta y retorna `{ token, email, name }`; HTTP 201 |
| `POST` | `/api/auth/login` | Pública | Autentica y retorna `{ token, email, name }` |
| `DELETE` | `/api/auth/me` | JWT | Elimina la cuenta actual y datos asociados; HTTP 204 |
| `GET` | `/api/foods` | JWT | Catálogo ordenado por grupo y nombre |
| `GET` | `/api/entries` | JWT | Registros del principal autenticado, más recientes primero |
| `POST` | `/api/entries` | JWT | Guarda una entrada diaria; HTTP 201 |

Ejemplo de registro:

```json
{
  "entryDate": "2026-12-09",
  "sleepHours": 7.5,
  "waterGlasses": 6,
  "mood": "Bien",
  "notes": "Salí a caminar después del trabajo."
}
```

Validaciones: sueño entre 0 y 24 horas; agua entre 0 y 50 vasos; ánimo de hasta 30 caracteres; nota de hasta 1000 caracteres. Se admite una entrada por usuario y fecha. Un duplicado devuelve HTTP 409. El frontend transmite el JWT en `Authorization: Bearer <token>`.

## 9. Historias de usuario

| ID | Historia | Criterio de aceptación | Estado |
| -- | -------- | ---------------------- | ------ |
| HU-01 | Como visitante, quiero crear una cuenta para conservar mis datos personales. | Correo validado; contraseña mínima de 8 caracteres; la API guarda BCrypt y devuelve JWT al registrarme. | Implementada |
| HU-02 | Como usuario, quiero iniciar/cerrar sesión. | Login entrega JWT; cierre elimina el token de `sessionStorage`. | Implementada |
| HU-03 | Como usuario, quiero registrar sueño, hidratación, ánimo y una nota. | Formulario valida límites; muestra éxito/error y guarda una entrada diaria. | Implementada |
| HU-04 | Como usuario, quiero consultar mis registros anteriores. | Historial se obtiene con JWT y solo contiene registros del usuario actual. | Implementada |
| HU-05 | Como usuario, quiero recibir orientación amable sobre el sueño. | Menos de 6 horas invita a priorizar descanso; 7–9 horas refuerza el descanso. | Implementada |
| HU-06 | Como usuario, quiero ver ideas de alimentos por grupo. | El catálogo se consulta a la API y se agrupa en la vista. | Implementada; todavía no asocia consumo a un día |
| HU-07 | Como usuario, quiero eliminar mi cuenta y datos asociados. | La interfaz solicita confirmación y la API borra la cuenta autenticada. | Implementada |
| HU-08 | Como usuario, quiero consultar instrucciones después de iniciar sesión. | La vista Ayuda abre al iniciar sesión y explica las secciones, mensajes y administración de datos. | Implementada |
| HU-09 | Como usuario, quiero registrar alimentos por grupo y recibir ideas cuando me falte variedad. | Elegir grupos del catálogo para el día y mostrar opciones relacionadas sin lenguaje punitivo. | Pendiente |
| HU-10 | Como usuario, quiero guardar mi perfil y ejercicios. | Capturar perfil y sesiones; fuerza requiere series/repeticiones/peso. | Pendiente |
| HU-11 | Como usuario, quiero visualizar tendencias y rachas. | Consultar agregaciones semanales/mensuales del propio usuario. | Pendiente |
| HU-12 | Como usuario, quiero conversar opcionalmente con IA. | Módulo aislado y desactivable; la aplicación principal funciona sin proveedor IA. | Futuro |

## 10. Flujos principales

### Registro e inicio de sesión

1. El frontend envía nombre/correo/contraseña a `/api/auth/register` o correo/contraseña a `/api/auth/login`.
2. `AuthService` normaliza el correo y delega hash/verificación en BCrypt.
3. La respuesta incluye un JWT firmado.
4. El frontend guarda el token en `sessionStorage` (se limpia al cerrar la pestaña/sesión).

### Guardar un registro diario

1. El usuario autenticado completa el formulario.
2. El frontend envía el payload a `POST /api/entries`.
3. `JwtAuthenticationFilter` valida el token; el principal aporta el correo.
4. `DailyEntryService` resuelve el ID de cuenta en servidor, verifica fecha duplicada y persiste.
5. El cliente recarga el historial y presenta el mensaje orientativo si la entrada corresponde a hoy.

### Eliminar cuenta

1. La interfaz solicita confirmación explícita.
2. Envía `DELETE /api/auth/me` autenticado.
3. El backend usa la cuenta identificada por el principal; claves foráneas eliminan los datos en cascada.
4. El frontend elimina el JWT local y vuelve a la pantalla de acceso.

## 11. Historias técnicas / reglas de bienestar

- Los mensajes de sueño son heurísticas de interfaz, no diagnósticos ni sustituto de recomendaciones profesionales.
- La hidratación se muestra como cantidad registrada; no hay meta universal o pauta personalizada implementada.
- La app no realiza conteo calórico ni evaluación clínica.
- El lenguaje evita premios/castigos, restricciones y etiquetas moralizantes para alimentos.
- Notas del usuario se insertan como texto, no como HTML interpretado.

## 12. Seguridad y privacidad

- BCrypt para almacenar contraseñas; no guardar contraseñas de texto claro.
- JWT firmado, con vencimiento configurable, en header Bearer.
- Endpoints de registro/login y health públicos; el resto requiere autenticación.
- El usuario propietario se deriva del principal del backend; el cliente no envía `userId` como criterio de autorización.
- CORS permite orígenes configurados explícitamente; en despliegue no usar comodines.
- No versionar contraseñas, tokens ni secretos. `JWT_SECRET` se requiere también en perfil local y debe generarse de forma privada para cada entorno.
- El perfil de despliegue valida el esquema en vez de actualizarlo automáticamente.
- Para despliegue real, agregar migraciones versionadas, limitación de intentos de login, política de rotación de JWT y revisión de retención/consentimiento de datos.
- El almacenamiento del token del frontend está limitado a `sessionStorage`; una política CSP y cookies `HttpOnly` exigirían servir frontend y backend bajo una estrategia de mismo sitio.

## 13. Configuración de la base y ejecución local

1. Instalar JDK 25 y MySQL 8+; MySQL Workbench facilita administrar la base.
2. Abrir [`database/initial-schema.sql`](../database/initial-schema.sql) en Workbench y ejecutar el script.
3. En una terminal Windows:

   ```powershell
   cd backend
   $env:DB_USERNAME = "root"
   $env:DB_PASSWORD = "tu-clave-local"
   $bytes = New-Object byte[] 32
   [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
   $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
   .\mvnw.cmd spring-boot:run
   ```

   En macOS/Linux, primero ejecuta `export JWT_SECRET="$(openssl rand -base64 32)"` y luego `./mvnw spring-boot:run`.

4. Instalar Node.js 22.12 o superior. En otra terminal, desde `frontend` (`npm.cmd install` solo la primera vez):

   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```

5. Abrir `http://localhost:5173`, crear una cuenta propia e iniciar sesión.

Para cambiar puerto/API se configuran `SERVER_PORT` y `VITE_API_URL`. Workbench es una herramienta gráfica; la aplicación se conecta a MySQL por JDBC y no depende de Workbench instalado.

## 14. Pruebas y verificación

Desde `backend`:

```powershell
.\mvnw.cmd test
```

Pruebas actuales: `DailyEntryServiceTest` verifica aislamiento/consulta por usuario, creación y conflicto por duplicado. Se ejecutan con Java 25 y no requieren servicio MySQL. Debe agregarse cobertura de controladores, seguridad JWT, autenticación, MySQL y pruebas end-to-end.

## 15. Deuda técnica y trabajo futuro

1. Añadir entidades/repositorios/servicios/API para perfil, alimentos por fecha y sesiones de ejercicio; definir campos y validaciones.
2. Implementar análisis semanal/mensual y rachas con zona horaria definida por usuario.
3. Incorporar migraciones (por ejemplo, Flyway) y sustituir `ddl-auto=update` local cuando el esquema evolucione.
4. Añadir pruebas API e integración con MySQL; establecer datos de prueba aislados.
5. Añadir paginación del historial, edición/eliminación de registros y mejor presentación de errores.
6. Agregar una estrategia de autorización/renovación de sesión más robusta para publicación web.
7. Evaluar accesibilidad con teclado/lector de pantalla y pruebas en dispositivos reales.
8. Integrar IA solo como componente opcional, con consentimiento y sin enviar datos de salud sin revisión de privacidad.

## 16. Decisiones y límites de la primera versión

- Frontend sin framework para facilitar el reemplazo futuro de plantilla sin rehacer lógica.
- La conexión local requiere MySQL local o una instancia accesible; el SQL inicial se ejecuta una vez por entorno.
- La configuración `.env.example` sirve de inventario, pero el equipo debe exportar variables al entorno de cada proceso.
- La interfaz necesita que backend y frontend estén activos, y que MySQL responda.
- No se incluye cuenta demostrativa, servicio remoto, despliegue cloud ni proveedor de IA.
