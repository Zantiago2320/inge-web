# Matriz de pruebas QA — Salud y Hábitos

## Alcance y estado

La colección ejecutable se encuentra en `docs/postman/salud-habitos.postman_collection.json`. Tiene 25 solicitudes y cada una contiene una aserción Postman. La colección prueba la API local por defecto en `http://localhost:8080`; para cloud se debe cambiar `baseUrl` a la URL publicada.

En la ejecución revisada pasaron **24 pruebas frontend (Vitest)** y **43 pruebas backend (JUnit/Mockito)**. La matriz separa pruebas automatizadas existentes de comprobaciones manuales cuya evidencia visual aún debe adjuntarse.

## Casos API — colección Postman

| ID | Solicitud | Resultado esperado | Cobertura |
|---|---|---|---|
| API-01 | `POST /api/auth/register` | `201`; respuesta incluye token y correo. Guarda el token para los siguientes casos. | Alta exitosa |
| API-02 | `POST /api/auth/login` | `200`; respuesta incluye token no vacío. | Login exitoso |
| API-03 | `GET /api/entries` sin token | `401`. | Recurso protegido |
| API-04 | `GET /api/foods` | `200`; cuerpo es una lista. | Catálogo |
| API-05 | `GET /api/entries` autenticado | `200`; cuerpo es una lista. | Lectura |
| API-06 | `POST /api/entries` | `201`; guarda el ID del registro. | Creación |
| API-07 | `POST /api/entries` con fecha duplicada | `409`. | Conflicto de integridad |
| API-08 | `POST /api/entries` con sueño inválido | `400`. | Validación de entrada |
| API-09 | `PUT /api/entries/{entryId}` | `200`. | Actualización |
| API-10 | `PUT /api/entries/{id inexistente}` | `404`. | Recurso inexistente |
| API-11 | `DELETE /api/entries/{entryId}` | `204`. | Eliminación |
| API-12 | `DELETE /api/entries/{entryId}` nuevamente | `404`. | Recurso inexistente |
| API-13 | `GET /api/exercises` | `200`. | Lectura de sesiones |
| API-14 | `POST /api/exercises` | `201`; guarda el ID de sesión. | Creación de sesión |
| API-15 | `PUT /api/exercises/{exerciseId}` | `200`. | Actualización de sesión |
| API-16 | `DELETE /api/exercises/{exerciseId}` | `204`. | Eliminación de sesión |
| API-17 | `POST /api/exercises` con tipo `PESAS` y detalle inicial | `201`; persiste sesión y ejercicio relacionado. | Creación de padre e hijo |
| API-18 | `GET /api/exercises/{sessionId}/strength` | `200`; lista el detalle de la sesión. | Lectura de entidad relacionada |
| API-19 | `POST /api/exercises/{sessionId}/strength` | `201`; guarda el ID del detalle creado. | Creación de entidad relacionada |
| API-20 | `PUT /api/exercises/{sessionId}/strength/{strengthId}` | `200`; devuelve los campos modificados. | Actualización de entidad relacionada |
| API-21 | `DELETE /api/exercises/{sessionId}/strength/{strengthId}` | `204`. | Eliminación de entidad relacionada |
| API-22 | `DELETE /api/exercises/{strengthSessionId}` | `204`; limpia la sesión temporal y el detalle restante. | Limpieza de datos de prueba |
| API-23 | `OPTIONS /api/entries` con origen CORS no permitido | `403`. | Origen denegado |
| API-24 | `GET /api/profile` | `200`. | Lectura de perfil |
| API-25 | `GET /api/summary?period=WEEK` | `200`. | Resumen estadístico |

Para ejecutar en Postman, abrir la colección, definir la contraseña de prueba, confirmar `baseUrl` y correr la colección en orden. El registro genera un correo único y guarda el JWT automáticamente. No usar datos personales reales.

## Casos automatizados de código

| Grupo | Casos cubiertos | Herramienta | Resultado de ejecución revisada |
|---|---|---|---|
| Sesión/API frontend | Persistencia, respuesta `401`, expiración de sesión y login público | Vitest | Aprobado |
| Componentes y formularios | Renderizado de vistas, formularios, navegación y registros | Vitest + Testing Library | Aprobado |
| Dashboard y confirmación de cuenta | Presentación de sugerencias API y envío de contraseña al pedir eliminación; error de contraseña incorrecta no cierra sesión | Vitest + Testing Library | Aprobado |
| Utilidades y estadísticas | Fechas, agrupación, rachas y conteos | Vitest | Aprobado |
| Servicios backend | Registros, ejercicios, resumen, bienestar y validación JWT | JUnit + Mockito | Aprobado |
| Eliminación de cuenta | Contraseña vigente requerida; incorrecta responde `403` sin eliminar; válida permite eliminar | JUnit + Mockito | Aprobado |
| Seguridad de autenticación | `DELETE /api/auth/me` requiere autenticación y login continúa público | Spring Security + MockMvc | Aprobado |
| Manejo de `403` | AccessDeniedHandler Problem Details y rechazo de origen CORS no permitido | JUnit + Spring Test | Aprobado |
| Manejo de `500` | Excepción inesperada devuelve Problem Details genérico y no filtra el mensaje interno | JUnit + MockMvc | Aprobado |
| Controlador de registros | Contratos y validación HTTP con MockMvc | JUnit + Spring Test | Aprobado |

Comandos:

```powershell
cd frontend
npm.cmd test
```

```powershell
cd backend
.\mvnw.cmd test
```

## Casos funcionales manuales y evidencia pendiente

Registrar el resultado real (Aprobado/No aprobado), dispositivo/navegador, fecha y ruta a la captura o video. No marcar como ejecutado antes de probarlo.

| ID | Caso | Resultado esperado | Estado/evidencia |
|---|---|---|---|
| FUN-01 | Registrar una cuenta desde la interfaz y luego iniciar sesión. | Se abre el dashboard y la sesión permanece al navegar. | Pendiente de adjuntar captura |
| FUN-02 | Crear un registro diario y consultarlo en dashboard e historial. | Los mismos datos se muestran tras la respuesta de API. | Pendiente de adjuntar captura |
| FUN-03 | Editar y eliminar un registro diario desde la interfaz. | La lista refleja el cambio y no presenta el elemento eliminado. | Pendiente de adjuntar captura |
| FUN-04 | Crear, editar y eliminar una sesión de ejercicio con detalle de fuerza. | Sesión y ejercicios asociados aparecen actualizados en el listado. | Pendiente de adjuntar captura |
| FUN-05 | Navegar por todas las vistas y regresar usando controles del sitio/navegador. | Vistas funcionales y estado de formulario no se pierde al cambiar sección. | Pendiente de adjuntar captura |
| FUN-06 | Verificar la interfaz con anchuras de móvil (320–430 px), tableta y escritorio. | Sin desbordamiento horizontal; controles y navegación utilizables. | Pendiente de adjuntar capturas |
| FUN-07 | Usar teclado para navegar, abrir/cerrar formularios y leer errores. | Foco visible y etiquetas/mensajes comprensibles. | Pendiente de registrar resultado |
| FUN-08 | Abrir la URL cloud, consultar `GET /api/health` y crear un registro desde el sitio publicado. | Health responde `200` por HTTPS; DevTools muestra el `POST` hacia la API y el `201`; el registro aparece al volver a consultar desde la interfaz y en MySQL. | Servicios en línea en [`despliegue.png`](despliegue.png); URL y ejecución end-to-end pendientes |
| FUN-09 | Revisar las sugerencias del dashboard con datos de prueba que activen opciones de alimentos y descanso. | Se presentan las ideas que devuelve `/api/suggestions` y el contenido cambia tras guardar un registro o sesión. | Prueba automatizada aprobada; evidencia manual pendiente |
| FUN-10 | Intentar eliminar la cuenta con contraseña incorrecta y luego con la contraseña correcta. | La contraseña incorrecta muestra `403` y conserva la sesión; la correcta elimina la cuenta y cierra sesión. | Pruebas de servicio/controlador aprobadas; evidencia manual pendiente |

## Cobertura adicional recomendada

La colección ahora verifica `403` mediante preflight desde un origen CORS no permitido. El `500` se verifica de forma aislada en JUnit, provocando una excepción solo en un controlador de prueba; no se agrega un endpoint de fallo a producción. La colección todavía puede ampliarse con login inválido, registro duplicado, validación inválida de ejercicio y aislamiento entre dos usuarios.

La prueba de controlador actual no reemplaza una integración real con MySQL. Para afirmar integración persistente, agregar una prueba que levante la API contra una base aislada, ejecute alta/consulta/actualización/borrado y limpie los datos al terminar.

## Evidencias para la entrega

- Capturas de Postman Collection Runner con resultados.
- Reportes de Vitest y Maven/JUnit.
- Capturas de móvil, tableta y escritorio.
- Evidencia de comunicación: DevTools Network con estado HTTP e ID (sin token), fila persistida en MySQL y lectura del mismo registro en la página.
- URL pública y respuesta de `GET /api/health` en el entregable ACA.
