# Arquitectura

## Decisiones de diseño

- **API REST y capas sencillas:** los controladores reciben solicitudes/DTOs, servicios concentran casos de uso, repositorios encapsulan persistencia y entidades representan el modelo.
- **Aislamiento por identidad:** el backend obtiene el correo desde el principal JWT y determina el `user_id` en servidor. Las rutas privadas no reciben identidad de propietario desde el cliente.
- **Autenticación sin estado:** Spring Security usa JWT Bearer y BCrypt. El frontend conserva el token solo durante la sesión actual.
- **Persistencia local reproducible:** MySQL local y esquema inicial versionado en SQL para Workbench; el perfil `local` facilita iteración. El perfil `deploy` valida esquema y exige secretos/credenciales del entorno.
- **Interfaz desacoplada:** aplicación React con las llamadas a la API, los cálculos y las pantallas en archivos separados. Los componentes de `src/components/ui` dan el mismo aspecto a todas las secciones, y los colores se definen una sola vez en `src/style.css`. No usa fuentes ni recursos remotos.
- **Carga por sección:** registros, ejercicio, alimentos y perfil se piden por separado, así un error en una sección no bloquea las demás.
- **Mensajes de bienestar:** las reglas son orientativas, no diagnósticas, y evitan lenguaje de culpa o restricción.

## Paquetes y responsabilidades

```text
com.saludhabitos
  config/
    SecurityConfig             CORS, rutas públicas/privadas, BCrypt
    CatalogSeeder              Catálogo idempotente de alimentos
    ClockConfig                Zona horaria usada para determinar el día de hoy
  domain/
    UserAccount                Cuenta, correo y hash de contraseña
    DailyEntry                 Sueño, agua, ánimo, notas y alimentos del día
    FoodOption                 Opción del catálogo y grupo
    UserProfile                Peso, estatura y nivel de actividad
    ExerciseSession            Actividad, duración e intensidad
    StrengthExercise           Series, repeticiones y peso
  repository/                  Interfaces Spring Data JPA
  security/
    JwtService                 Emisión y validación de tokens
    JwtAuthenticationFilter    Identidad desde Authorization Bearer
  service/
    AuthService                Registro, login y baja de cuenta
    DailyEntryService          Creación, edición y consulta de registros
    ExerciseService            Sesiones de ejercicio y sus validaciones
    UserProfileService         Consulta y actualización del perfil
    InsightsService            Resumen semanal/mensual y sugerencias
    WellnessRulesService       Reglas de sueño, racha, alimentos y descanso
  web/
    AuthController             /api/auth
    DailyEntryController       /api/entries
    ExerciseController         /api/exercises
    ProfileController          /api/profile
    InsightsController         /api/summary y /api/suggestions
    FoodController             /api/foods
    HealthController           /api/health
```

La relación entre registros y alimentos (`daily_entry_foods`) se maneja desde `DailyEntry`, sin una entidad propia. `GET /api/suggestions` está disponible, pero la interfaz todavía no lo usa.

## Modelo de datos

- `users`: identidad, correo único y hash BCrypt.
- `user_profiles`: datos opcionales de perfil en relación 1:1 con usuario.
- `daily_entries`: un registro por día y usuario; FK con borrado en cascada.
- `food_options`: catálogo consultable.
- `daily_entry_foods`: relación N:M entre día y alimentos consumidos.
- `exercise_sessions`: sesiones de ejercicio por usuario y fecha.
- `strength_exercises`: detalle de fuerza relacionado con una sesión.

## Contrato de autenticación

1. `POST /api/auth/register` y `POST /api/auth/login` entregan `{ token, email, name }`.
2. El cliente envía `Authorization: Bearer <token>` al invocar rutas protegidas.
3. El filtro JWT valida firma y vigencia; el controlador resuelve el usuario mediante el correo del token.
4. `DELETE /api/auth/me` borra la cuenta autenticada. Las FKs de los registros y perfil eliminan datos asociados.

## Perfiles de ejecución

| Perfil | Propósito | Esquema | Credenciales |
| ------ | --------- | ------- | ------------ |
| `local` (predeterminado) | Desarrollo independiente | Hibernate `update`, conexión a MySQL localhost | `DB_USERNAME` / `DB_PASSWORD`; secreto JWT solo de desarrollo |
| `deploy` | Despliegue futuro | Hibernate `validate`; migraciones manuales/gestionadas antes de iniciar | Variables obligatorias y secreto JWT propio |

El CORS local permite el frontend en `http://localhost:5173` y también el puerto 5500, que usaba la versión anterior. En despliegue se configura `APP_CORS_ALLOWED_ORIGINS` con orígenes permitidos explícitos. No se recomienda comodín de orígenes.

El Maven Wrapper versionado usa Maven 3.10.2 (`backend/.mvn/wrapper/maven-wrapper.properties`) para que el comando de compilación sea común entre PCs sin instalar Maven globalmente.

La propiedad `byte-buddy.version` en el POM actualiza el soporte de pruebas de Mockito para leer bytecode Java 25. Las pruebas unitarias se compilan y ejecutan con Java 25.
