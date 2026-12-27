# Cambios y resultados

Fecha de ejecución: 2026-12-26.

## Implementado

- `DELETE /api/entries/{id}` borra usando la identidad autenticada y una consulta acotada por propietario; ID ajeno o ausente responde `404`, el borrado exitoso `204`.
- Botón Eliminar en los registros diarios con confirmación, estado de trabajo y mensajes de resultado.
- Navegación de secciones sincronizada con `location.hash`, incluido historial atrás/adelante. Las secciones con formularios permanecen montadas para conservar texto sin guardar.
- El `401` autenticado elimina la sesión y devuelve a la pantalla de acceso con aviso.
- `server.port` prioriza `PORT` y conserva `SERVER_PORT`/`8080` como alternativas.
- Dockerfile multi-etapa con JDK 25, `.dockerignore`, Firebase Hosting en `frontend/dist` y colección Postman con flujos CRUD, casos de error y aserciones.
- `frontend/.env.example` ya contenía `VITE_API_URL=http://localhost:8080`; se conserva el valor local.
- Se añadieron caso de negocio, requisitos, diagramas C4/MER, stack, costos por componentes, endpoints, matriz de roles vacía y matriz de pruebas en `docs/aca.md`.
- No se modificó el esquema SQL ni se añadieron claves o credenciales reales al repositorio.

## Validaciones ejecutadas

| Comando/comprobación | Resultado |
| --- | --- |
| JDK 25 + `backend\mvnw.cmd test` | Aprobado: 28 pruebas, 0 fallidas, 0 errores, 0 omitidas. |
| `frontend`: `npm.cmd test` | Aprobado: 7 archivos, 21 pruebas. |
| `frontend`: `npm.cmd run build` | Aprobado: Vite generó `frontend/dist`. |
| Parseo JSON de `firebase.json` y colección Postman | Aprobado. |
| `git diff --check` | Aprobado. |

El frontend se restauró con `npm.cmd ci` desde el lockfile porque `vitest`/`vite` no estaban disponibles; npm reportó 0 vulnerabilidades. En esta consola PowerShell se usó `npm.cmd` porque la política local bloquea `npm.ps1`.

## Pendientes / límites de validación

- No se ejecutó `ddl-auto=validate` contra la instancia Cloud SQL real; la matriz de entidades se comparó con el SQL versionado, pero falta una conexión de despliegue autorizada.
- No se construyó ni publicó la imagen Docker (Docker CLI no está disponible en este entorno), ni se desplegó a Cloud Run/Firebase.
- No se fija un costo: faltan tier de Cloud SQL, capacidad/retención, CPU/memoria y mínimo de Cloud Run, tráfico y plan de Firebase.

## Pasos manuales

1. Configurar secretos y variables en el entorno de despliegue, nunca en Git: `SPRING_PROFILES_ACTIVE=deploy`, `PORT`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` y `APP_CORS_ALLOWED_ORIGINS`. `DB_URL` debe incluir el nombre de conexión `<PROJECT_ID>:us-central1:salud-db`; el ID del proyecto debe obtenerse del proyecto real.
2. Conceder a la identidad de ejecución permiso Cloud SQL Client y verificar conectividad/esquema de la instancia antes del despliegue.
3. Construir y desplegar `backend/Dockerfile` en el runtime elegido, y desplegar Firebase Hosting después de compilar `frontend/`.
4. Importar `docs/postman/salud-habitos.postman_collection.json`, revisar `baseUrl` y la contraseña de prueba, ejecutar las peticiones en orden y limpiar la cuenta de prueba cuando corresponda.
5. En navegador, recorrer secciones, cambiar de sección con un formulario a medio llenar, usar atrás/adelante y probar una sesión expirada; confirmar que el texto se conserva o que se vuelve al acceso según corresponda.
6. Calcular costos con los SKUs, capacidad y tráfico reales antes de habilitar el servicio.
