# ACA de Ingeniería Web — Salud, sueño y hábitos

## Caso de negocio

La aplicación permite que una persona registre sueño, consumo de agua, ánimo, alimentos y actividad física en un espacio privado. El historial y los resúmenes ayudan a observar patrones propios sin convertirlos en diagnósticos ni metas clínicas. El catálogo de alimentos aporta opciones para describir el día; el perfil es opcional.

## Requisitos

### Funcionales

| ID | Requisito |
| --- | --- |
| RF-01 | Registrar una cuenta, iniciar sesión y eliminar la propia cuenta. |
| RF-02 | Crear, consultar, actualizar y eliminar registros diarios; limitar cada fecha a un registro por usuario. |
| RF-03 | Aislar registros, sesiones y perfil por identidad autenticada. |
| RF-04 | Asociar alimentos del catálogo a un registro diario. |
| RF-05 | Registrar y mantener sesiones de actividad y detalles de fuerza. |
| RF-06 | Consultar y actualizar datos opcionales del perfil. |
| RF-07 | Consultar resumen por periodo y sugerencias de bienestar. |
| RF-08 | Cambiar entre secciones y conservar los formularios sin guardar durante la navegación interna. |

### No funcionales

| ID | Requisito |
| --- | --- |
| RNF-01 | API REST stateless protegida con JWT Bearer; contraseñas almacenadas con BCrypt. |
| RNF-02 | Validar entradas en cliente y servidor; ocultar recursos ajenos como no encontrados. |
| RNF-03 | Usar HTTPS y variables de entorno para credenciales y secretos en despliegue. |
| RNF-04 | Validar el esquema preexistente en el perfil `deploy`; no ejecutar cambios automáticos sobre Cloud SQL. |
| RNF-05 | Interfaz adaptable, etiquetas accesibles y mensajes no diagnósticos. |

## Arquitectura C4

### Contexto

```mermaid
C4Context
  title Contexto del sistema Salud, sueño y hábitos
  Person(person, "Persona usuaria", "Registra y revisa sus hábitos de bienestar.")
  System(product, "Salud, sueño y hábitos", "Aplicación web con API privada para seguimiento personal.")
  System_Ext(hosting, "Firebase Hosting", "Entrega la aplicación React.")
  System_Ext(apiRuntime, "Runtime de API", "Ejecuta la API Spring Boot en contenedor; despliegue previsto en Cloud Run.")
  System_Ext(database, "Cloud SQL MySQL", "Base salud_habitos en la instancia salud-db, us-central1.")
  Rel(person, hosting, "Abre la aplicación")
  Rel(hosting, product, "Carga el frontend")
  Rel(person, product, "Usa las funciones de la aplicación")
  Rel(product, apiRuntime, "Solicitudes HTTPS REST con JWT")
  Rel(apiRuntime, database, "JDBC mediante Cloud SQL Java Connector")
```

### Contenedores

```mermaid
C4Container
  title Contenedores de la solución
  Person(person, "Persona usuaria")
  Container(frontend, "Frontend", "React, Vite, Tailwind", "SPA; los cambios de sección se reflejan en el hash.")
  Container(api, "API", "Java 25, Spring Boot, Spring Security", "REST, JWT, reglas de negocio y validación.")
  ContainerDb(db, "Base de datos", "Cloud SQL MySQL 8.4", "Esquema salud_habitos ya provisionado.")
  Rel(person, frontend, "HTTPS")
  Rel(frontend, api, "JSON/HTTPS; Authorization: Bearer")
  Rel(api, db, "JDBC con Cloud SQL Socket Factory")
```

## Modelo entidad-relación (MER)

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
    TIMESTAMP created_at
    TIMESTAMP updated_at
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
    TIMESTAMP created_at
  }
  STRENGTH_EXERCISES {
    BIGINT id PK
    BIGINT session_id FK
    VARCHAR exercise_name
    INT sets_count
    INT repetitions
    DECIMAL weight_kg
  }
  USERS ||--o| USER_PROFILES : tiene
  USERS ||--o{ DAILY_ENTRIES : registra
  USERS ||--o{ EXERCISE_SESSIONS : realiza
  DAILY_ENTRIES ||--o{ DAILY_ENTRY_FOODS : asocia
  FOOD_OPTIONS ||--o{ DAILY_ENTRY_FOODS : clasifica
  EXERCISE_SESSIONS ||--o{ STRENGTH_EXERCISES : detalla
```

El MER describe `database/initial-schema.sql`; este documento no propone modificar la base existente.

## Stack y despliegue

| Capa | Tecnología/configuración |
| --- | --- |
| Frontend | React, Vite y Tailwind CSS; `frontend/.env.example` define `VITE_API_URL`. |
| Hosting frontend | Firebase Hosting sirve `frontend/dist`, configurado en `firebase.json`. |
| Backend | Java 25, Spring Boot, Spring Security, JWT y Maven Wrapper. |
| Imagen backend | Docker multi-etapa en `backend/Dockerfile`; runtime Java 25. |
| Datos | Cloud SQL MySQL 8.4, instancia `salud-db`, región `us-central1`, base `salud_habitos`. |
| Acceso JDBC | `mysql-socket-factory-connector-j-8`; `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` por entorno. |
| Perfiles | `local` mantiene MySQL local; `deploy` exige variables de entorno y `ddl-auto=validate`. |

Para Cloud SQL, `DB_URL` debe incluir el nombre de conexión de instancia que aporta Google Cloud (el ID de proyecto no está incluido en este repositorio), por ejemplo:

```text
jdbc:mysql:///salud_habitos?cloudSqlInstance=<PROJECT_ID>:us-central1:salud-db&socketFactory=com.google.cloud.sql.mysql.SocketFactory
```

El proceso debe ejecutarse con perfil `deploy`, permisos de conexión a Cloud SQL y `PORT` suministrado por el runtime. No guardar credenciales, JWT ni ID de proyecto en el repositorio.

## Costos

No se consigna un importe estimado: no se especificaron el SKU/tamaño de Cloud SQL, almacenamiento y backups, min instances/CPU/memoria de Cloud Run, tráfico ni plan de Firebase. Son los factores principales de costo; cotizar los valores reales con Google Cloud Pricing Calculator antes del despliegue y revisar egreso/red entre regiones. La base y región informadas son `salud_habitos` y `us-central1`.

## Endpoints

| Método | Ruta | Acceso | Resultado principal |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Público | `201`, token y usuario |
| POST | `/api/auth/login` | Público | `200`, token y usuario |
| DELETE | `/api/auth/me` | Autenticado | `204`; elimina la cuenta propia |
| GET | `/api/health` | Público | Estado de API |
| GET, POST | `/api/entries` | Autenticado | Lista propia (`200`) / crea (`201`) |
| PUT, DELETE | `/api/entries/{id}` | Autenticado | Actualiza (`200`) / elimina (`204`) solo recurso propio; ajeno o ausente: `404` |
| GET | `/api/foods` | Público | Catálogo |
| GET, POST | `/api/exercises` | Autenticado | Lista propia (`200`) / crea (`201`) |
| PUT, DELETE | `/api/exercises/{id}` | Autenticado | Actualiza (`200`) / elimina (`204`) |
| GET, PUT | `/api/profile` | Autenticado | Lee y actualiza perfil propio (`200`) |
| GET | `/api/summary?period=WEEK` | Autenticado | Resumen para el periodo |
| GET | `/api/suggestions` | Autenticado | Sugerencias orientativas |

## Matriz de roles

| Capacidad | Público | Usuario autenticado | Administrador |
| --- | --- | --- | --- |
|  |  |  |  |

## Matriz de pruebas

Resultados de las suites locales: `docs/CAMBIOS.md`. La validación en la instancia Cloud SQL y los pasos de despliegue siguen pendientes.

| Área | Escenario | Tipo | Resultado esperado |
| --- | --- | --- | --- |
| Entradas | Borrar registro propio | Servicio / MockMvc | `204`, solo se borra el propietario — aprobado |
| Entradas | Borrar registro ajeno o ausente | Servicio / MockMvc | `404`, no se borra — aprobado |
| Frontend | Confirmar/cancelar borrado | Vitest | Llama/no llama al borrado según confirmación — aprobado |
| Navegación | Hash, historial y formulario sin guardar | Vitest | Hash sincronizado y valores retenidos — aprobado |
| Sesión | API devuelve `401` | Vitest | Limpia token y vuelve a acceso — aprobado |
| Frontend | Suite completa y compilación | Vitest / Vite | 21 pruebas aprobadas; build aprobado |
| Backend | Suite Maven | JUnit / Mockito | 28 pruebas aprobadas |
| Cloud SQL | Perfil deploy con instancia real | Manual | Pendiente de conexión autorizada |
