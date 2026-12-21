# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **20 de diciembre de 2026** (despliegue Apps Script vigente **@12** · **pendiente actualizar `backend/Code.js` para subida de presentaciones a Drive**).

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel y Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`) y Google Drive (`DriveApp`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero`, avisos/chat interno (`crearAviso`, `confirmarEnterado`, `eliminarAviso`, `registrarAvisoSistema`), clases con estatus editable, subida de presentaciones a Drive y rúbrica oficial (`guardarClase`, `subirPresentacion`, `registrarRetroalimentacion`, `calificarClase`, `puedeEvaluarClase`), guardias, solicitudes, expedientes (`CATALOGO_EXPEDIENTE`, `evaluarFaltantesExpediente`, `guardarArchivoEnDrive`, CRUD documental, `guardarFotoPerfil`, `notificarFaltantesExpediente`), gestión jerárquica (`crearProfesorAdjunto`, `togglePermisoTitular`, `darDeBaja`, `reactivar`), evaluaciones, sanciones y correos HTML.
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (`Inicio`, `Avisos` tipo chat en móvil, `Clases` con paleta institucional refinada, edición de estatus, filtros sin usuarios en baja en `openAddCls`, visor + retroalimentación en vivo `.pres-review-grid` en `vClaseDetail` y rúbrica oficial `openEvaluarClaseMd`, `Temario Anual`, `Guardias`, `Solicitudes`, `Expedientes`), 3 temas (`light`/`gray`/`dark`), menú móvil deslizable (`#appSidebar`), burbuja de perfil estilo Google (`#btnUserBubble`/`#userPopover`), pantalla de entrada PWA (`#pwaSplash`) y memoria de navegación (`History API` + `sessionStorage`).
- **`frontend/manifest.webmanifest`**, **`frontend/sw.js` (`v2`)**, **`frontend/assets/pwa-icon-*.png`**, **`frontend/assets/apple-touch-icon.png`**: PWA `"Tablero Calidad"` instalable en Android y Apple (íconos transparentes `192`/`512` + `maskable 512` y `apple-touch-icon 180` sobre degradado azul marino institucional sin caja blanca externa).
- **`frontend/temario-original.js`**, **`vercel.json`**, **`netlify.toml`**: Catálogo oficial (`window.TEMARIO_ORIGINAL`), despliegue estático (`frontend`) y redirección SPA (`/*` → `/index.html`, `200`).
- **`test/mock_backend.test.js`**: Suite local de **25 pruebas unitarias** con mocks de Sheets, `DriveApp`, `CacheService`, `LockService` y `MailApp`.

---

## 2. Cambios completados y probados en esta sesión
- **Exclusión de usuarios dados de baja en Clases (`frontend/index.html`):** `openAddCls` filtra `D.usuarios` a `estado === 'activo'` en los selectores de Ponente y Revisor (conservando solo el usuario ya asignado con etiqueta `[Baja]` si se edita una clase histórica).
- **Subida de presentaciones a Drive y Revisión en vivo (`backend/Code.js` + `frontend/index.html`):**
  - `subirPresentacion` acepta archivos reales (`.pptx`/`.ppt`/`.pdf` vía `archivo_base64` → `guardarArchivoEnDrive`) o enlaces, guarda `url_presentacion`, `nombre_archivo_pres`, `pres_subida_en` y `pres_subida_por` en `Clases`, y `obtenerTablero` los expone a todos los involucrados.
  - `vClaseDetail` habilita la subida/reemplazo para ponente y coordinación, y renderiza `.pres-review-grid`: visor incrustado (`toEmbedUrl` compatible con Drive/Slides/Canva) a la izquierda y panel fijo de **Revisión y Retroalimentación en vivo** + botón `Rúbrica` a la derecha.
- **Paleta institucional elegante en Clases (`frontend/index.html`):** Tokens `--cl0..3` actualizados en `light`, `gray` y `dark` a una gama armónica de Azul Marino ISSSTE, Dorado Antiguo, Azul Acero y Gris Pizarra.
- **PWA mejorada (`frontend/assets/`, `frontend/manifest.webmanifest`, `frontend/sw.js`, `frontend/index.html`):** Íconos regenerados sin caja blanca externa (`pwa-icon-192/512` transparentes + `pwa-icon-maskable-512` y `apple-touch-icon` con degradado azul marino radial), nombre `Tablero Calidad`, caché SW `v2` y pantalla de inicio `#pwaSplash` con estética de entrada de sesión y logo original transparente.
- **Verificación:** `node --check backend/Code.js`, `node --check frontend/sw.js`, `MANIFEST_OK`, `FRONTEND_JS_OK`, `node test/mock_backend.test.js` (**25/25 OK**) y revisión visual en navegador `1280×800`.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Columnas dinámicas en Sheets (`Avisos` y `Clases`):** `actualizar()` añade dinámicamente `modalidad`, `url_presentacion`, `nombre_archivo_pres`, `pres_subida_en`, `pres_subida_por`, `calificacion_final`, `equivalente_10`, `nivel_evaluacion`, `evaluado_por`, `evaluado_en` y `evaluacion_json` en `Clases`, más las columnas extendidas de `Avisos`.
- **Service Worker (`frontend/sw.js` `v2`):** Solo cachea recursos `GET` del mismo origen; nunca intercepta `POST` ni llamadas a `script.google.com`.
- **Permiso `DriveApp` y CORS Apps Script:** Usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'` (nunca `application/json`).
- **Fechas sin desfase UTC y limpieza de ejemplos:** Usar `parseLocal()` / `isoLocal()` / `hoyISO()` / `fDateTime()` en frontend y `normalizarFechaISO()` / `fechaHoyISO()` / `fechaHoraActualISO()` en backend; filtrar IDs `EJ-*` con `esEjemplo()`.
- **Reglas de negocio y CSS:** Ponencias de `titular`/`adjunto` sin revisión previa; guardias calificables manualmente por `titular`/`adjunto`; `--title` para textos, `--navy` para fondos sólidos, `--cal-*` y `--cl0..3-*` para calendarios y clases; `.top-bar` con `z-index:50`; **modo pruebas de correo activo** (`CORREO_PRUEBAS = 'dave90ia@gmail.com'`).
- **Entorno Windows PowerShell 5.1:** Encadenar comandos con `;` y `$LASTEXITCODE`. Despliegue backend: `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Actualizar `backend/Code.js` en Apps Script (desde PC con `clasp` o editor web):** Activa la subida real de presentaciones `.pptx`/`.pdf` a Drive y el campo `url_presentacion` para la revisión en vivo.
- **Pruebas en vivo (teléfono Android/iOS y PC):** Reinstalar/actualizar la PWA para ver el nuevo ícono sin caja blanca y la pantalla de inicio `#pwaSplash`, probar subida y revisión en vivo de presentaciones y verificar la paleta de Clases.
- **Autorizar `DriveApp` (si aún no se ejecuta) y paso a producción de correos:** Validar subida real a Drive y desactivar `CORREO_PRUEBAS` (`''`) cuando concluyan las pruebas.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
