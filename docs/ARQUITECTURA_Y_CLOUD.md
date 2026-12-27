# Arquitectura y despliegue cloud — Salud y Hábitos

## 1. Propósito y problema

Las personas que quieren observar sus hábitos diarios suelen llevar registros dispersos o depender de su memoria. **Salud y Hábitos** centraliza el registro de sueño, hidratación, estado de ánimo, alimentación y ejercicio, y presenta un historial y resúmenes para facilitar la reflexión personal. La aplicación es de seguimiento de bienestar; no diagnostica ni reemplaza a profesionales de salud.

## 2. Alcance y actores

- **Persona usuaria:** crea una cuenta, registra y consulta sus datos, revisa estadísticas y administra su perfil.
- **Equipo desarrollador/operador:** configura la API y base de datos, publica versiones y verifica salud y pruebas.
- **Sistema externo:** MySQL persiste cuentas, perfiles, registros, alimentos y sesiones de ejercicio.

## 3. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-01 | La persona debe poder registrarse e iniciar sesión; la API devolverá un JWT. |
| RF-02 | La persona debe poder cerrar sesión y eliminar su cuenta confirmando de nuevo su contraseña actual. |
| RF-03 | La persona debe crear, consultar, actualizar y eliminar sus registros diarios. |
| RF-04 | Cada registro diario debe guardar fecha, sueño, agua y, opcionalmente, ánimo, notas y alimentos. |
| RF-05 | La persona debe consultar el catálogo de alimentos y asociar opciones a sus registros. |
| RF-06 | La persona debe crear, consultar, actualizar y eliminar sesiones de ejercicio y los ejercicios de fuerza relacionados, usando rutas anidadas que verifican propiedad de la sesión. |
| RF-07 | La persona debe consultar y actualizar peso, estatura y nivel de actividad de su perfil. |
| RF-08 | La aplicación debe mostrar historial, resúmenes por semana/mes y gráficas de sueño y agua. |
| RF-09 | La API debe proteger recursos personales y operar sobre la identidad del token, no sobre un usuario indicado por el cliente. |
| RF-10 | La persona debe navegar entre dashboard, registros, historial, ejercicios, estadísticas, alimentos, perfil y ayuda. |

## 4. Requerimientos no funcionales

Los criterios medibles que todavía no tengan una prueba automatizada se consideran objetivos de aceptación para la validación final.

| ID | Requerimiento | Implementación/evidencia |
|---|---|---|
| RNF-01 Seguridad | Las rutas privadas requieren JWT; las contraseñas se guardan con BCrypt; los secretos se configuran fuera del repositorio. | Spring Security, `JwtAuthenticationFilter`, `AuthService` y variables de entorno. |
| RNF-02 Aislamiento | Un usuario solo debe acceder a sus registros; un recurso ajeno no debe exponer datos. | Los servicios consultan por identidad autenticada; los recursos ajenos se responden como no encontrados. |
| RNF-03 Transporte | El tráfico público de producción debe usar HTTPS; CORS debe permitir el frontend y rechazar orígenes no autorizados. | TLS se termina en Railway/hosting y CORS usa `APP_CORS_ALLOWED_ORIGINS`. Guardar las URL HTTPS y el resultado permitido/denegado de API-23. |
| RNF-04 Responsividad | Las vistas deben poder usarse desde 320 px de ancho hasta escritorio sin desplazamiento horizontal de la página. | Hay navegación y estilos adaptables; falta adjuntar capturas de móvil, tableta y escritorio con ancho visible y anotar si hubo desbordamiento. |
| RNF-05 Usabilidad/accesibilidad | Formularios deben indicar campos requeridos y errores; controles importantes deben ser accesibles por teclado y tener nombres accesibles. | Hay validaciones HTML, estados de error, etiquetas y foco visible; falta registrar una pasada manual de teclado y nombres accesibles. |
| RNF-06 Disponibilidad | La API debe responder en el endpoint público de salud durante la demostración cloud. | `GET /api/health`; entregar URL HTTPS, fecha y respuesta `200` como evidencia ACA. Es una comprobación puntual, no representa un SLA. |
| RNF-07 Rendimiento | Las operaciones habituales deben responder en menos de 2 segundos con datos de prueba del proyecto. | Pendiente de medir; registrar en Postman o DevTools al menos 10 solicitudes por operación habitual y conservar mediana, P95 y condiciones de la prueba. |
| RNF-08 Mantenibilidad | Separar interfaz, controladores, servicios, persistencia y dominio, y mantener pruebas ejecutables. | Estructura por capas; suites Vitest y JUnit ejecutables. Guardar sus resultados de ejecución como evidencia. |
| RNF-09 Persistencia | La API debe conservar datos relacionales y validar el esquema en despliegue. | MySQL, JPA, llaves foráneas y `ddl-auto=validate`; evidenciar una escritura por la API y su lectura posterior desde la aplicación/base de datos. |

## 5. Diagrama C4 — contexto

```mermaid
flowchart LR
    U["Persona usuaria<br/>Registra y consulta hábitos"]
    H["Salud y Hábitos<br/>Aplicación web Full Stack"]
    O["Equipo operador<br/>Configura y publica"]
    U -->|"HTTPS: usa la aplicación"| H
    O -->|"Despliega y monitorea"| H
```

## 6. Diagrama C4 — contenedores y despliegue

La captura [`despliegue.png`](despliegue.png) muestra en línea los servicios MySQL, backend y `Front_Salud` en Railway. El frontend consume la API por `VITE_API_URL`. `firebase.json` conserva configuración alternativa para Firebase Hosting, pero no se usa como evidencia del despliegue activo. Registrar en el documento de enlaces la URL pública de cada servicio.

![Captura del dashboard Railway con los servicios del proyecto en línea](despliegue.png)

```mermaid
flowchart LR
    User["Persona usuaria<br/>Navegador"]
    subgraph Railway["Railway"]
        React["Front_Salud<br/>Frontend React 19 + Vite"]
        API["Spring Boot 3.5.16<br/>Java 25 · API REST · JWT"]
        DB[("MySQL 8<br/>Base railway")]
    end
    User -->|"HTTPS"| React
    React -->|"HTTPS · JSON · Bearer JWT<br/>VITE_API_URL"| API
    API -->|"JDBC · DB_URL y credenciales<br/>variables Railway"| DB
```

## 7. Diagrama de componentes

```mermaid
flowchart TB
    subgraph FE["Frontend React — frontend/src"]
        App["App.jsx<br/>sesión y pantalla"]
        Workspace["Workspace.jsx<br/>secciones y estado de recursos"]
        Pages["Dashboard · Entries · History<br/>Exercises · Stats · Foods · Profile"]
        UI["components/ui<br/>controles reutilizables"]
        Client["reactApi.js + data.js<br/>HTTP, JWT y errores"]
        App --> Workspace
        Workspace --> Pages
        Pages --> UI
        Workspace --> Client
    end
    subgraph BE["Backend Spring Boot — backend/src/main/java"]
        Controllers["web<br/>REST, validación y DTOs"]
        Services["service<br/>casos de uso y reglas"]
        Repositories["repository<br/>Spring Data JPA"]
        Domain["domain<br/>entidades"]
        Security["config + security<br/>CORS, BCrypt y JWT"]
        Controllers --> Services
        Services --> Repositories
        Repositories --> Domain
        Security -. protege .-> Controllers
    end
    Client -->|"HTTPS / JSON"| Controllers
    Repositories -->|"JDBC / JPA"| MySQL[("MySQL")]
```

## 8. Modelo Entidad-Relación (MER)

```mermaid
erDiagram
    USERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password_hash
        TIMESTAMP created_at
    }
    USER_PROFILES {
        BIGINT user_id PK, FK
        DECIMAL weight_kg
        DECIMAL height_cm
        VARCHAR activity_level
        TIMESTAMP updated_at
    }
    DAILY_ENTRIES {
        BIGINT id PK
        BIGINT user_id FK
        DATE entry_date
        DOUBLE sleep_hours
        INT water_glasses
        VARCHAR mood
        VARCHAR notes
    }
    FOOD_OPTIONS {
        BIGINT id PK
        VARCHAR food_group
        VARCHAR name
        VARCHAR description
    }
    DAILY_ENTRY_FOODS {
        BIGINT daily_entry_id PK, FK
        BIGINT food_option_id PK, FK
    }
    EXERCISE_SESSIONS {
        BIGINT id PK
        BIGINT user_id FK
        DATE session_date
        VARCHAR activity_type
        VARCHAR activity_name
        INT duration_minutes
        VARCHAR intensity
        VARCHAR notes
    }
    STRENGTH_EXERCISES {
        BIGINT id PK
        BIGINT session_id FK
        VARCHAR exercise_name
        INT sets_count
        INT repetitions
        DECIMAL weight_kg
    }
    USERS ||--|| USER_PROFILES : tiene
    USERS ||--o{ DAILY_ENTRIES : registra
    DAILY_ENTRIES ||--o{ DAILY_ENTRY_FOODS : incluye
    FOOD_OPTIONS ||--o{ DAILY_ENTRY_FOODS : seleccionada
    USERS ||--o{ EXERCISE_SESSIONS : realiza
    EXERCISE_SESSIONS ||--o{ STRENGTH_EXERCISES : contiene
```

La tabla `daily_entry_foods` resuelve la relación muchos-a-muchos entre registros diarios y alimentos. Las relaciones de perfil y detalle de fuerza son uno-a-uno y uno-a-muchos respectivamente.

El CRUD de `ExerciseSession` incluye el CRUD completo de su entidad hija `StrengthExercise`: `GET/POST /api/exercises/{sessionId}/strength` y `PUT/DELETE /api/exercises/{sessionId}/strength/{strengthId}`. La tabla `strength_exercises` ya existía y contiene las columnas y llave foránea requeridas; el esquema añade el índice `idx_strength_exercises_session_id` para consultar detalles por sesión.

## 9. Justificación del stack

| Tecnología | Uso | Justificación |
|---|---|---|
| React 19 | Interfaz | Componentes reutilizables para pantallas y formularios con estado de sesión y recursos. |
| Vite | Desarrollo/build del frontend | Servidor de desarrollo y build estático rápido; `VITE_API_URL` permite configurar la API al compilar. |
| Tailwind CSS 4 | Estilos | Estilos consistentes y adaptación de layouts a dispositivos. |
| Java 25 + Spring Boot 3.5.16 | API | Plataforma JVM con soporte para REST, validación, seguridad y acceso a datos; Boot 3.5.16 es compatible con Java 25. |
| Spring Security + JWT + BCrypt | Autenticación/autorización | API sin estado, tokens Bearer y contraseñas cifradas. |
| Spring Data JPA + MySQL 8 | Persistencia | Mapeo de entidades, relaciones, transacciones y restricciones relacionales. |
| Vitest + Testing Library | QA frontend | Pruebas automatizadas de utilidades, componentes y flujos de interfaz. |
| JUnit + Mockito | QA backend | Pruebas de servicios y controlador. |
| Railway | Cloud backend/database | El equipo confirma que el despliegue y la comprobación de Free Tier fueron aprobados; servicios y URL se documentan en la entrega. |
| Firebase Hosting | Configuración alternativa presente | `firebase.json` apunta a `frontend/dist`; la evidencia del despliegue activo corresponde a los servicios Railway. |

## 10. Arquitectura cloud y Free Tier

### Componentes y flujo

1. El navegador carga el frontend estático.
2. El frontend llama a la API por HTTPS usando `VITE_API_URL`.
3. Railway ejecuta el contenedor backend descrito en `backend/Dockerfile` (Maven/Java 25).
4. El backend se conecta a MySQL mediante variables de Railway; la conexión y contraseña no se exponen al navegador.
5. CORS permite únicamente los orígenes configurados en `APP_CORS_ALLOWED_ORIGINS`.

### Estado y operación

| Aspecto | Decisión/estado |
|---|---|
| Proveedor de frontend, backend y base de datos | Railway; `docs/despliegue.png` muestra MySQL, backend y Front_Salud en estado online. |
| Plan gratuito | Equipo confirma haber probado el servicio dentro del Free Tier. Guardar captura del dashboard/uso como evidencia de la entrega. |
| Capacidad de cómputo y almacenamiento | El equipo confirma que los recursos se mantuvieron en el Free Tier; verificar el consumo actual en el dashboard antes de la sustentación. No se fija una cifra porque cuotas y planes pueden cambiar. |
| Transferencia/red | Frontend → API por HTTPS; API → MySQL mediante credenciales/variables del entorno Railway. |
| Secretos | `JWT_SECRET` y contraseña MySQL viven como variables del servicio, no en el repositorio ni en el bundle del frontend. |
| Red | No se habilita acceso público directo a MySQL; solo la API debe conectarse a la base. |
| Costo | Validación Free Tier confirmada por el equipo; revisar límites y uso en el dashboard antes y después de la demostración para evitar cargos por excedentes. |
| Salud | `GET /api/health`; entregar su URL pública y resultado como evidencia ACA. |

### Evidencia reproducible de comunicación entre componentes

El diagrama anterior explica la arquitectura; para demostrar que la comunicación funciona, registrar un flujo real con datos de prueba:

1. Abrir el frontend publicado y las herramientas del navegador en **Network**, filtrando `Fetch/XHR`.
2. Iniciar sesión y crear un registro con un correo y una fecha de prueba. Capturar la solicitud `POST /api/entries`, el dominio de la API, el estado `201` y el identificador devuelto. Ocultar el header `Authorization` y cualquier dato personal.
3. Abrir la consola MySQL de Railway y consultar el registro creado, por ejemplo:

   ```sql
   SELECT e.id, e.entry_date, e.sleep_hours, e.water_glasses, u.email
   FROM daily_entries e
   JOIN users u ON u.id = e.user_id
   WHERE u.email = '<correo-de-prueba>'
   ORDER BY e.id DESC;
   ```

4. Volver a consultar el historial desde el frontend y mostrar que aparece el mismo registro. Guardar las capturas de Network y de la consulta como una sola evidencia de la cadena **React → API Spring Boot → MySQL → API → React**.

No capturar ni compartir tokens, contraseñas, datos de personas reales ni secretos de Railway. La captura `despliegue.png` prueba que los servicios están en línea, pero no sustituye esta prueba de extremo a extremo.

## 11. Organización por capas y roles

El frontend se organiza en páginas/componentes, componentes UI, estado de recursos y cliente HTTP. El backend separa controladores (`web`), reglas de aplicación (`service`), acceso a persistencia (`repository`), entidades (`domain`) y configuración/seguridad (`config`, `security`).

| Rol | Responsabilidad | Integrante(s) |
|---|---|---|
| Análisis y arquitectura | Requisitos, diagramas y documentación | Completar con nombres del equipo |
| Frontend | Componentes React, responsive e integración HTTP | Completar con nombres del equipo |
| Backend y datos | API, validaciones, JWT y modelo MySQL | Completar con nombres del equipo |
| QA y cloud | Colección, pruebas, despliegue y evidencia | Completar con nombres del equipo |

Si el proyecto es individual, reemplazar la columna por el nombre de la persona responsable y declarar “Proyecto individual”; si es grupal, asignar integrantes reales sin dejar las celdas pendientes.

## 12. Referencias del repositorio

- API, pasos locales y variables de Railway: [`README.md`](../README.md).
- Esquema MySQL: [`database/initial-schema.sql`](../database/initial-schema.sql).
- Colección API: [`postman/salud-habitos.postman_collection.json`](postman/salud-habitos.postman_collection.json).
- Matriz QA: [`MATRIZ_QA.md`](MATRIZ_QA.md).
- URLs y video: registrar en la plataforma o documento externo de entrega ACA.
