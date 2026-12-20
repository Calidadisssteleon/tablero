# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **20 de diciembre de 2026** (despliegue Apps Script **@11**).

---

## 1. Estado actual y archivos clave
- **Arquitectura:** Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Netlify) conectado por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`) y Google Drive (`DriveApp`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero`, módulo de avisos/chat interno (`crearAviso`, `confirmarEnterado`, `eliminarAviso`, `registrarAvisoSistema`, `fechaHoraActualISO`, `parsearDestinatarios`, `usuarioPuedeVerAviso`), clases y revisiones, guardias, solicitudes, expedientes (`CATALOGO_EXPEDIENTE`, `evaluarFaltantesExpediente`, `guardarArchivoEnDrive`, CRUD documental, `guardarFotoPerfil`, `notificarFaltantesExpediente`), gestión jerárquica (`crearProfesorAdjunto`, `togglePermisoTitular`, `darDeBaja`, `reactivar`), evaluaciones, sanciones y motor de correos HTML (`construirCorreoHTML`, `avisar`).
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (acceso + vistas `Inicio`, `Avisos`, `Clases`, `Detalle de Clase`, `Temario Anual`, `Guardias`, `Solicitudes` y `Expedientes`), 3 temas visuales, SVG institucionales (`IC`), memoria de navegación (`History API` + `sessionStorage`) y avatares con foto de perfil.
- **`frontend/temario-original.js`** y **`frontend/assets/`**: Catálogo oficial (`window.TEMARIO_ORIGINAL`) y escudos (`logo-especialidad-hd.png`, `logo-especialidad.png`, `logo-issste-icon.png`).
- **`test/mock_backend.test.js`**: Suite local de **22 pruebas unitarias** con mocks de Sheets, `DriveApp`, `CacheService`, `LockService` y `MailApp`.

---

## 2. Cambios completados y probados en esta sesión
- **Módulo de Avisos, Chat Interno y Notificaciones (`backend/Code.js` + `frontend/index.html`):**
  - **Comunicación interna total (`crearAviso`, `eliminarAviso`, `openNuevoAvisoMd`):** Cualquier usuario activo (`titular`, `adjunto`, `R1`–`R3`, `rotante`) puede enviar avisos o mensajes a `todos`, `coordinacion`, `titular`, `adjuntos`, `residentes`, grados (`R1`–`R3`, `rotante`) o personas específicas (1-a-1 o múltiples), y responder en hilo (`id_padre`). Incluye copia opcional por correo HTML (`enviar_correo`, preactivada solo en prioridad `urgente`).
  - **Confirmación de lectura e historial (`confirmarEnterado`, `openEnteradosMd`):** Registro en `enterados_json` con nombre, rol y fecha/hora (`America/Mexico_City`), cálculo de destinatarios pendientes y contador `avisos_sin_enterado` en el menú izquierdo (`getNavItems`).
  - **Notificaciones automáticas entre apartados (`registrarAvisoSistema`):** Alertas automáticas en `enviarPresentacion`, `subirPresentacion`, `registrarRetroalimentacion`, `guardarClase`, `reasignarGuardia`, `intercambiarGuardia`, `actualizarGuardia`, `crearSolicitud`, `solicitarAcceso`, `resolverIncidencia`, `agregarDocumentoExpediente`, `revisarDocumentoExpediente`, `notificarFaltantesExpediente`, `registrarEvaluacion`, `registrarSancion` y `togglePermisoTitular`.
  - **UI minimalista (`vAvisos`, `vInicio`):** Apartado `Avisos` en el menú izquierdo (sin panel flotante), barra superior compacta (4 pestañas: `Todos`, `Sin enterado`, `Pendientes`, `Historial` + selector de apartado + buscador), chat limpio de 2 columnas con burbujas, barra de confirmación `✓ Enterado` solo cuando falta lectura del usuario y botón `Enterados (X/Y)` para ver el historial detallado bajo demanda en modal.
- **Verificación:** `node --check backend/Code.js`, `node test/mock_backend.test.js` (**22/22 OK**), validación de sintaxis JS de `frontend/index.html` (`FRONTEND_JS_OK`) y despliegue en Apps Script **`@11`**.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo (`@11`):** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Hoja `Avisos` y columnas extendidas:** Conserva las 9 columnas base y añade dinámicamente `modulo`, `ref_id`, `creado_en`, `enterados_json` e `id_padre` mediante `actualizar()`. `obtenerTablero` devuelve todos los avisos visibles (vigentes y vencidos) para mantener el historial completo.
- **Permiso `DriveApp` y CORS Apps Script:** `Code.js` usa `DriveApp`; usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'` (nunca `application/json`).
- **Fechas sin desfase UTC y limpieza de ejemplos:** Usar `parseLocal()` / `isoLocal()` / `hoyISO()` / `fDateTime()` en frontend y `normalizarFechaISO()` / `fechaHoyISO()` / `fechaHoraActualISO()` en backend; filtrar siempre IDs `EJ-*` con `esEjemplo()`.
- **Reglas de negocio y CSS:** Ponencias de `titular`/`adjunto` sin revisión previa; guardias solo calificables manualmente por `titular`/`adjunto`; `--title` para textos y `--navy` para fondos sólidos; **modo pruebas de correo activo** (`CORREO_PRUEBAS = 'dave90ia@gmail.com'`).
- **Entorno Windows PowerShell 5.1:** Encadenar comandos con `;` y `$LASTEXITCODE` (sin `&&` ni `||`). Despliegue: `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Autorizar `DriveApp` (si aún no se ejecuta en Apps Script):** Correr `doGet` una vez en el editor de Apps Script con `dave90ia@gmail.com` para validar la subida real de archivos a Drive.
- **Pruebas integrales en vivo:** Probar el nuevo módulo de `Avisos` (envío entre roles, respuestas en hilo, botón `Enterado`, modal de acuses y alertas automáticas desde Clases/Guardias/Solicitudes/Expedientes) y verificar correos en `dave90ia@gmail.com`.
- **Paso a producción de correos y despliegue frontend:** Desactivar `CORREO_PRUEBAS` (`''`) cuando terminen las pruebas, limpiar temporales en raíz (`scratch_*.js`, `*_reales.json`) y publicar `frontend/` en Netlify.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
