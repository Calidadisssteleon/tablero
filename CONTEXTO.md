# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **20 de diciembre de 2026** (despliegue Apps Script **@11**).

---

## 1. Estado actual y archivos clave
- **Arquitectura:** Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel y Netlify) conectado por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`) y Google Drive (`DriveApp`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero`, módulo de avisos/chat interno (`crearAviso`, `confirmarEnterado`, `eliminarAviso`, `registrarAvisoSistema`), clases y revisiones, guardias, solicitudes, expedientes (`CATALOGO_EXPEDIENTE`, `evaluarFaltantesExpediente`, `guardarArchivoEnDrive`, CRUD documental, `guardarFotoPerfil`, `notificarFaltantesExpediente`), gestión jerárquica (`crearProfesorAdjunto`, `togglePermisoTitular`, `darDeBaja`, `reactivar`), evaluaciones, sanciones y correos HTML (`construirCorreoHTML`, `avisar`).
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (`Inicio`, `Avisos`, `Clases`, `Detalle de Clase`, `Temario Anual`, `Guardias`, `Solicitudes`, `Expedientes`), 3 temas (`light`/`gray`/`dark`), menú móvil deslizable (`#appSidebar`, `openSidebar`/`closeSidebar`), burbuja de perfil estilo Google (`#btnUserBubble`/`#userPopover`), calendarios responsive (`vGuardias`, `mkMiniCal`), tarjetas de clases diferenciadas por color (`claseRowHtml`), SVG institucionales (`IC`), memoria de navegación (`History API` + `sessionStorage`) y avatares con foto de perfil.
- **`frontend/temario-original.js`** y **`frontend/assets/`**: Catálogo oficial (`window.TEMARIO_ORIGINAL`) y escudos (`logo-especialidad-hd.png`, `logo-especialidad.png`, `logo-issste-icon.png`).
- **`vercel.json`** y **`netlify.toml`**: Configuración de despliegue frontend (`outputDirectory: "frontend"` / `[build] publish = "frontend"`, `command = ""`) y redirección SPA (`/*` → `/index.html`, status `200`).
- **`test/mock_backend.test.js`**: Suite local de **22 pruebas unitarias** con mocks de Sheets, `DriveApp`, `CacheService`, `LockService` y `MailApp`.

---

## 2. Cambios completados y probados en esta sesión
- **Menú móvil deslizable con selector de tema (`frontend/index.html`):** En `<=920px` la barra superior horizontal se reemplazó por el botón hamburguesa superior izquierdo (`#btnMenuToggle` con badge `#menuBadgeDot`) que despliega `#appSidebar` con todos los apartados sin recorte, `Próximamente` y el selector **Tema visual** (`Claro`, `Gris`, `Oscuro`).
- **Burbuja de perfil estilo Google (`frontend/index.html`):** En la esquina superior derecha se reemplazó `.u-pill` por `#btnUserBubble` + popover `#userPopover` con correo, avatar grande, nombre completo, rol legible (`roleLabelLong`), insignias, acceso directo a **Mi expediente y datos de perfil** (`#btnGoMyProfile`) y **Cerrar sesión** (`#btnLogout`); `vExpediente` ahora también permite al rol `rotante` editar su propio perfil/foto y ver su pestaña de `Clases y Guardias`.
- **Calendarios móvil de Guardias y Clases (`frontend/index.html`):** `.g-cal` usa `repeat(7, minmax(0, 1fr))` con contenedor `--cal-bg`, celdas `.g-day` contrastadas (`--cal-cell`/`--cal-cell-bd`), `.g-empty` y cabecera `.g-cal-nav` en una línea sin desborde en `360px`. `mkMiniCal` muestra mes completo, días contrastados (próxima vs concluida) y resumen inline `.mc-sel-box` al tocar un día (`mcSelD`).
- **Lista de Clases responsive y diferenciación por color (`frontend/index.html`):** Se corrigió el recorte en `.cls-layout`/`.cls-main` y `#clsSegs` (grid 4 cols en `<=640px`, 2 cols en `<=350px`). `claseRowHtml(c, idx)` alterna 4 tonos institucionales (`cl-tone-0..3`) con bloques `.dt-box` sólidos de alto contraste y layout en grid de 2 columnas en móvil mostrando todo el texto, estatus, intentos y acciones sin recorte.
- **Configuración Netlify (`netlify.toml`):** Creado en la raíz del proyecto con `[build]` (`publish = "frontend"`, `command = ""`, sin `base`) y redirección SPA (`/*` → `/index.html`, `status = 200`) para resolver el 404 en sitios estáticos sin `package.json`.
- **Verificación:** Sintaxis JS de `frontend/index.html` (`FRONTEND_JS_OK`), `node test/mock_backend.test.js` (**22/22 OK**) y validación visual/responsive en navegador a `360×800` (`gray`, `light`, `dark`) y `1280×800` (`light`). Sin cambios en `backend/`.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo (`@11`):** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Hoja `Avisos` y columnas extendidas:** Conserva las 9 columnas base y añade dinámicamente `modulo`, `ref_id`, `creado_en`, `enterados_json` e `id_padre` mediante `actualizar()`.
- **Permiso `DriveApp` y CORS Apps Script:** `Code.js` usa `DriveApp`; usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'` (nunca `application/json`).
- **Fechas sin desfase UTC y limpieza de ejemplos:** Usar `parseLocal()` / `isoLocal()` / `hoyISO()` / `fDateTime()` en frontend y `normalizarFechaISO()` / `fechaHoyISO()` / `fechaHoraActualISO()` en backend; filtrar siempre IDs `EJ-*` con `esEjemplo()`.
- **Reglas de negocio y CSS:** Ponencias de `titular`/`adjunto` sin revisión previa; guardias solo calificables manualmente por `titular`/`adjunto`; `--title` para textos, `--navy` para fondos sólidos, `--cal-*` para contraste de calendarios y `--cl0..3-*` para tonos de clases; `.top-bar` requiere `z-index:50` para que `#userPopover` quede encima de `.content`; **modo pruebas de correo activo** (`CORREO_PRUEBAS = 'dave90ia@gmail.com'`).
- **Entorno Windows PowerShell 5.1:** Encadenar comandos con `;` y `$LASTEXITCODE` (sin `&&` ni `||`). Despliegue backend: `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Autorizar `DriveApp` (si aún no se ejecuta en Apps Script):** Correr `doGet` una vez en el editor de Apps Script con `dave90ia@gmail.com` para validar la subida real de archivos a Drive.
- **Pruebas en vivo desde teléfono y PC:** Validar en Vercel/Netlify el menú móvil con selector de tema, burbuja de perfil, calendarios de Guardias/Clases, tarjetas de Clases y el módulo de `Avisos` con correos en `dave90ia@gmail.com`.
- **Paso a producción de correos:** Desactivar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` y desplegar con `clasp` cuando concluyan las pruebas.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
