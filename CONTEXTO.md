# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **21 de diciembre de 2026** (solo cambios en `frontend/` en esta sesión; **sin cambios en `backend/`**).

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel y Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`) y Google Drive (`DriveApp`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero`, avisos/chat interno (`crearAviso`, `confirmarEnterado`, `eliminarAviso`, `registrarAvisoSistema`), clases con estatus editable, subida de presentaciones a Drive y rúbrica oficial (`guardarClase`, `subirPresentacion`, `registrarRetroalimentacion`, `calificarClase`, `puedeEvaluarClase`), guardias, solicitudes, expedientes (`CATALOGO_EXPEDIENTE`, `evaluarFaltantesExpediente`, `guardarArchivoEnDrive`, CRUD documental, `guardarFotoPerfil`, `notificarFaltantesExpediente`), gestión jerárquica (`crearProfesorAdjunto`, `togglePermisoTitular`, `darDeBaja`, `reactivar`), evaluaciones, sanciones y correos HTML.
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (`Inicio`, `Avisos` tipo chat en móvil, `Clases` con paleta institucional `--cl0..3`, filtros sin usuarios en baja en `openAddCls`, visor a ancho completo en `vClaseDetail`, ventana dedicada de retroalimentación en pantalla completa `vClaseReview` / `.app.focus-mode` y rúbrica oficial `openEvaluarClaseMd`, `Temario Anual`, `Guardias`, `Solicitudes`, `Expedientes`), 3 temas (`light`/`gray`/`dark`) con alto contraste sidebar/tablero (`--sidebar-bg`, `--sidebar-sep`, `--sidebar-sh`), menú lateral colapsable en PC (`#btnSidebarCollapse` / `setDesktopSidebarCollapsed`), selector de tema solo con íconos en `.theme-sw`, menú móvil deslizable (`#appSidebar`), burbuja de perfil estilo Google (`#btnUserBubble`/`#userPopover`), pantalla de entrada PWA (`#pwaSplash`) y memoria de navegación (`History API` + `sessionStorage`).
- **`frontend/manifest.webmanifest`**, **`frontend/sw.js` (`v2`)**, **`frontend/assets/pwa-icon-*.png`**, **`frontend/assets/apple-touch-icon.png`**: PWA `"Tablero Calidad"` instalable en Android y Apple (íconos transparentes `192`/`512` + `maskable 512` y `apple-touch-icon 180` sobre degradado azul marino institucional).
- **`frontend/temario-original.js`**, **`vercel.json`**, **`netlify.toml`**: Catálogo oficial (`window.TEMARIO_ORIGINAL`), despliegue estático (`frontend`) y redirección SPA (`/*` → `/index.html`, `200`).
- **`test/mock_backend.test.js`**: Suite local de **25 pruebas unitarias** con mocks de Sheets, `DriveApp`, `CacheService`, `LockService` y `MailApp`.

---

## 2. Cambios completados y probados en esta sesión
- **Ventana de retroalimentación en pantalla completa (`frontend/index.html`):**
  - Refactor de `vClaseDetail` para mantener el visor de diapositivas a ancho completo y añadir el botón **«Dar retroalimentación (Pantalla completa)»** (`data-act="openReviewFocus"`).
  - Nueva vista dedicada `vClaseReview` + `openClaseReview` registrada en `TITLES`, `buildHash`, `applySnapshot` y `renderApp` (alternando `.app.focus-mode` para ocultar `.sidebar` y `.top-bar` y usar 100% del viewport).
  - En escritorio: visor amplio a la izquierda y panel de retroalimentación (`#fbRes`, `#fbObs`, `#btnSaveFb` y acceso a Rúbrica) a la derecha, con botón **«Ocultar/Mostrar panel»** (`#btnToggleRevPanel`) y **«← Volver a la clase»** (`#btnBackFromReview`).
  - En móvil (`<= 960px`): pestañas **Diapositivas** y **Retroalimentación** (`[data-rf-tab-btn]`) a altura completa (`100dvh`) sin desbordamiento horizontal.
- **Menú lateral en PC mejorado (`frontend/index.html`):**
  - Botón `#btnSidebarCollapse` en el encabezado del sidebar y `setDesktopSidebarCollapsed()` con persistencia en `localStorage` (`t_sb_col`); al ocultarse, `#btnMenuToggle` aparece en `.top-bar` para restaurarlo.
  - Selector de tema inferior (`.theme-sw` / `.theme-btns`) actualizado a **solo los 3 símbolos SVG** sin etiquetas de texto, igual al selector del inicio de sesión.
  - Mayor contraste entre `.sidebar` y `.main-area` mediante `--sidebar-bg`, `--sidebar-sep` y `--sidebar-sh` en `light`, `gray` y `dark`.
- **Verificación:** Validación de sintaxis JS (`FRONTEND_JS_OK`), `node test/mock_backend.test.js` (**25/25 OK**) y pruebas visuales/funcionales en navegador (`1280×800` y `360×800`) sin errores de consola.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Columnas dinámicas en Sheets (`Avisos` y `Clases`):** `actualizar()` añade dinámicamente `modalidad`, `url_presentacion`, `nombre_archivo_pres`, `pres_subida_en`, `pres_subida_por`, `calificacion_final`, `equivalente_10`, `nivel_evaluacion`, `evaluado_por`, `evaluado_en` y `evaluacion_json` en `Clases`, más las columnas extendidas de `Avisos`.
- **Service Worker (`frontend/sw.js` `v2`):** Solo cachea recursos `GET` del mismo origen; nunca intercepta `POST` ni llamadas a `script.google.com`.
- **Permiso `DriveApp` y CORS Apps Script:** Usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'` (nunca `application/json`).
- **Fechas sin desfase UTC y limpieza de ejemplos:** Usar `parseLocal()` / `isoLocal()` / `hoyISO()` / `fDateTime()` en frontend y `normalizarFechaISO()` / `fechaHoyISO()` / `fechaHoraActualISO()` en backend; filtrar IDs `EJ-*` con `esEjemplo()`.
- **Reglas de negocio y CSS:** Ponencias de `titular`/`adjunto` sin revisión previa; guardias calificables manualmente por `titular`/`adjunto`; `--title` para textos, `--navy` para fondos sólidos, `--sidebar-bg`/`--sidebar-sep`/`--sidebar-sh` para contraste del menú lateral, `--cal-*` y `--cl0..3-*` para calendarios y clases; `.top-bar` con `z-index:50`; `.app.focus-mode` y `.app.sidebar-collapsed` controlan el modo enfoque y colapso en escritorio; **modo pruebas de correo activo** (`CORREO_PRUEBAS = 'dave90ia@gmail.com'`).
- **Entorno Windows PowerShell 5.1:** Encadenar comandos con `;` y `$LASTEXITCODE`. Despliegue backend: `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Si aún no se despliega la última versión de `backend/Code.js` en Apps Script (desde PC con `clasp`):** Ejecutar `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke` para activar la subida real de `.pptx`/`.pdf` a Drive.
- **Pruebas en vivo (PC y teléfono):** Verificar el colapso del menú lateral, contraste en los 3 temas y el flujo de retroalimentación en pantalla completa con presentaciones reales.
- **Paso a producción de correos:** Desactivar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` cuando concluyan las pruebas.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
