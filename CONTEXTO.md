# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **20 de diciembre de 2026** (despliegue Apps Script vigente **@11** · **pendiente desplegar `backend/Code.js` con `clasp`**).

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel y Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`) y Google Drive (`DriveApp`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero`, avisos/chat interno (`crearAviso`, `confirmarEnterado`, `eliminarAviso`, `registrarAvisoSistema`), clases con estatus editable y rúbrica oficial (`guardarClase`, `registrarRetroalimentacion`, `calificarClase`, `puedeEvaluarClase`), guardias, solicitudes, expedientes (`CATALOGO_EXPEDIENTE`, `evaluarFaltantesExpediente`, `guardarArchivoEnDrive`, CRUD documental, `guardarFotoPerfil`, `notificarFaltantesExpediente`), gestión jerárquica (`crearProfesorAdjunto`, `togglePermisoTitular`, `darDeBaja`, `reactivar`), evaluaciones, sanciones y correos HTML.
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (`Inicio`, `Avisos` tipo chat en móvil, `Clases` con rúbrica oficial `openEvaluarClaseMd` y edición de estatus en `openAddCls`, `Detalle de Clase`, `Temario Anual`, `Guardias`, `Solicitudes`, `Expedientes`), 3 temas (`light`/`gray`/`dark`), menú móvil deslizable (`#appSidebar`), burbuja de perfil estilo Google (`#btnUserBubble`/`#userPopover`), calendarios responsive (`vGuardias`, `mkMiniCal`), tarjetas de clases de 4 tonos (`claseRowHtml`), soporte PWA (`initPwa`) y memoria de navegación (`History API` + `sessionStorage`).
- **`frontend/manifest.webmanifest`**, **`frontend/sw.js`**, **`frontend/assets/pwa-icon-*.png`**, **`frontend/assets/apple-touch-icon.png`**: Configuración PWA instalable en Android y Apple (iOS) basada en `logo-especialidad.png`.
- **`frontend/temario-original.js`**, **`vercel.json`**, **`netlify.toml`**: Catálogo oficial (`window.TEMARIO_ORIGINAL`), despliegue estático (`frontend`) y redirección SPA (`/*` → `/index.html`, `200`).
- **`test/mock_backend.test.js`**: Suite local de **24 pruebas unitarias** con mocks de Sheets, `DriveApp`, `CacheService`, `LockService` y `MailApp`.

---

## 2. Cambios completados y probados en esta sesión
- **Clases: estatus editable, revisión previa y Rúbrica Oficial (`backend/Code.js` + `frontend/index.html`):**
  - `guardarClase` y `openAddCls` ahora permiten editar **`estatus`** (`programada`, `en revisión`, `corrección`, `por calificar`, `concluida`, `dada por vista`, `anulada`, `reasignada`) y **`modalidad`** (`vespertina`/`matutina`) para poder revertir clases concluidas.
  - `registrarRetroalimentacion` transiciona a **`por calificar`** al aprobar la revisión previa (ya no marca `concluida` antes de evaluar).
  - `calificarClase` + `puedeEvaluarClase` + `openEvaluarClaseMd` implementan la Cédula y Rúbrica Oficial: jerarquía (`titular`/`adjunto` > `R3` > `R2` > `R1`, o revisor asignado, sin autoevaluación), **4 candados críticos** (`.pptx` = `0 pts · dada por vista`, Política IA = `0 pts · anulada`, Revisión previa vespertina = `0 pts · dada por vista`, S.A.M.E. sin permiso = `-20 pts`), **6 rubros ponderados (100 pts)** con descriptores desplegables y cálculo en vivo (`0–100` y equivalente `0–10`).
- **Avisos tipo chat en móvil (`frontend/index.html`):** En `<=920px`, `vAvisos` usa `avMobileOpen` para mostrar primero la lista de conversaciones y, al pulsar una, abrir el hilo en la parte superior con `#btnAvBack` (`← Volver a conversaciones`), barra `✓ Enterado`, `Enterados (X/Y)`, burbujas y respuesta.
- **PWA Android & Apple (`frontend/manifest.webmanifest`, `frontend/sw.js`, `frontend/assets/pwa-*.png`, `frontend/index.html`):** Íconos cuadrados generados desde `logo-especialidad.png` (`192`, `512`, `apple-touch-icon 180`), Service Worker seguro (sin interceptar Apps Script), meta tags Apple y botón `#btnInstallPwa` (`beforeinstallprompt` en Android + guía rápida en Safari/iOS).
- **Verificación:** `node --check backend/Code.js`, `node --check frontend/sw.js`, `MANIFEST_OK`, `FRONTEND_JS_OK`, `node test/mock_backend.test.js` (**24/24 OK**) y pruebas en navegador móvil `360×800`.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo (`@11`):** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Columnas dinámicas en Sheets (`Avisos` y `Clases`):** `actualizar()` añade dinámicamente `modalidad`, `calificacion_final`, `equivalente_10`, `nivel_evaluacion`, `evaluado_por`, `evaluado_en` y `evaluacion_json` en `Clases`, así como las columnas extendidas de `Avisos`.
- **Service Worker (`frontend/sw.js`):** Solo cachea recursos `GET` del mismo origen; nunca intercepta `POST` ni llamadas a `script.google.com`.
- **Permiso `DriveApp` y CORS Apps Script:** Usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'` (nunca `application/json`).
- **Fechas sin desfase UTC y limpieza de ejemplos:** Usar `parseLocal()` / `isoLocal()` / `hoyISO()` / `fDateTime()` en frontend y `normalizarFechaISO()` / `fechaHoyISO()` / `fechaHoraActualISO()` en backend; filtrar IDs `EJ-*` con `esEjemplo()`.
- **Reglas de negocio y CSS:** Ponencias de `titular`/`adjunto` sin revisión previa; guardias calificables manualmente por `titular`/`adjunto`; `--title` para textos, `--navy` para fondos sólidos, `--cal-*` y `--cl0..3-*` para calendarios y clases; `.top-bar` con `z-index:50`; **modo pruebas de correo activo** (`CORREO_PRUEBAS = 'dave90ia@gmail.com'`).
- **Entorno Windows PowerShell 5.1:** Encadenar comandos con `;` y `$LASTEXITCODE`. Despliegue backend: `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Desplegar `backend/Code.js` desde PC con `clasp` (prioritario):** Ejecutar `git pull origin main`, `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke` para activar `calificarClase` y la edición de estatus en producción.
- **Pruebas en vivo (teléfono Android/iOS y PC):** Probar la instalación PWA, el chat móvil en `Avisos`, la edición de estatus de clases concluidas y la calificación con rúbrica oficial.
- **Autorizar `DriveApp` (si aún no se ejecuta) y paso a producción de correos:** Validar subida real a Drive y desactivar `CORREO_PRUEBAS` (`''`) cuando terminen las pruebas.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
