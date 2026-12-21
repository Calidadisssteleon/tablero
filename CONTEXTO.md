# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **21 de diciembre de 2026** (solo cambios en `frontend/` en esta sesión; **sin cambios en `backend/`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada modificación para ver los cambios al instante en Vercel/Netlify (no esperar a "finalización del apartado").

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel y Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`) y Google Drive (`DriveApp`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero`, avisos/chat interno (`crearAviso`, `confirmarEnterado`, `eliminarAviso`, `registrarAvisoSistema`), clases con estatus editable, subida de presentaciones a Drive y rúbrica oficial (`guardarClase`, `subirPresentacion`, `registrarRetroalimentacion`, `calificarClase`, `puedeEvaluarClase`), guardias, solicitudes, expedientes (`CATALOGO_EXPEDIENTE`, `evaluarFaltantesExpediente`, `guardarArchivoEnDrive`, CRUD documental, `guardarFotoPerfil`, `notificarFaltantesExpediente`), gestión jerárquica (`crearProfesorAdjunto`, `togglePermisoTitular`, `darDeBaja`, `reactivar`), evaluaciones, sanciones y correos HTML.
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (`Inicio`, `Avisos` tipo chat en móvil, `Clases` con visor a ancho completo en `vClaseDetail`, ventana dedicada de retroalimentación en pantalla completa `vClaseReview` / `.app.focus-mode` y rúbrica oficial `openEvaluarClaseMd`, `Temario Anual`, `Guardias`, `Solicitudes`, `Expedientes`), 3 temas (`light`/`gray`/`dark`) con alto contraste sidebar/tablero, menú lateral colapsable en PC (`#btnSidebarCollapse`), selector de tema solo íconos, menú móvil deslizable (`#appSidebar`), burbuja de perfil estilo Google (`#btnUserBubble`/`#userPopover`) con botón `#btnToggleNotif`, notificaciones del dispositivo + App Badge (`updateAppBadge`, `syncAppBadgeAndNotifs`, `pollDashSilent`), pantalla de entrada PWA (`#pwaSplash`) y memoria de navegación (`History API` + `sessionStorage`).
- **`frontend/manifest.webmanifest`**, **`frontend/sw.js` (`v3`)**, **`frontend/assets/pwa-icon-*.png`**, **`frontend/assets/apple-touch-icon.png`**: PWA `"Tablero Calidad"` con rotación libre (`"orientation": "any"`), manejo de `notificationclick` y receptor `push` preparado para Web Push (FCM).
- **`frontend/temario-original.js`**, **`vercel.json`**, **`netlify.toml`**: Catálogo oficial (`window.TEMARIO_ORIGINAL`), despliegue estático (`frontend`) y redirección SPA (`/*` → `/index.html`, `200`).
- **`test/mock_backend.test.js`**: Suite local de **25 pruebas unitarias** con mocks de Sheets, `DriveApp`, `CacheService`, `LockService` y `MailApp`.

---

## 2. Cambios completados y probados en esta sesión
- **Rotación horizontal libre en PWA (`frontend/manifest.webmanifest`):** `"orientation"` cambiado de `"portrait-primary"` a `"any"` para permitir modo horizontal en Android y Apple.
- **Notificaciones en barra + App Badge + Auto-sync (`frontend/index.html`, `frontend/sw.js` `v3`):**
  - Botón `#btnToggleNotif` en `#userPopover` para solicitar permiso de notificaciones con gesto de usuario (compatible con Android Chrome/Edge y Safari iOS/iPadOS 16.4+ PWA).
  - `updateAppBadge()` actualiza el globito numérico del ícono (`navigator.setAppBadge` / `clearAppBadge`) y `document.title` con `avisos_sin_enterado`.
  - `syncAppBadgeAndNotifs()` + `pollDashSilent()` (cada 45s y en `visibilitychange`/`focus`) detectan nuevos avisos/respuestas y disparan notificaciones vía `reg.showNotification()`.
  - `sw.js` (`v3`) maneja `notificationclick` para abrir/enfocar directo en `#avisos/<id>` e incluye listener `push` listo para FCM.
- **Verificación:** `MANIFEST_OK`, `FRONTEND_JS_OK`, `node --check frontend/sw.js` y `node test/mock_backend.test.js` (**25/25 OK**).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Columnas dinámicas en Sheets (`Avisos` y `Clases`):** `actualizar()` añade dinámicamente las columnas extendidas de `Clases` y `Avisos`.
- **Service Worker (`frontend/sw.js` `v3`):** Solo cachea recursos `GET` del mismo origen; nunca intercepta `POST` ni llamadas a `script.google.com`.
- **CORS Apps Script:** Usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'` (nunca `application/json`).
- **Seguridad:** Nunca subir llaves privadas ni JSON de cuentas de servicio Firebase al repo; guardar secretos en *Propiedades del script* de Apps Script.
- **Reglas de negocio y CSS:** Ponencias de `titular`/`adjunto` sin revisión previa; `--title` para textos, `--navy` para fondos sólidos, `--sidebar-bg`/`--sidebar-sep`/`--sidebar-sh` para contraste del menú lateral; **modo pruebas de correo activo** (`CORREO_PRUEBAS = 'dave90ia@gmail.com'`).
- **Entorno Windows PowerShell 5.1:** Encadenar comandos con `;` y `$LASTEXITCODE`. Despliegue backend: `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Implementar Web Push real con Firebase Cloud Messaging (FCM):** Crear proyecto gratuito en Firebase Console, obtener `firebaseConfig` + clave pública VAPID (para `frontend/`) y cuenta de servicio (para *Propiedades del script* en `backend/Code.js`) para enviar push reales en segundo plano a Android y Apple (iOS 16.4+ PWA).
- **Paso a producción de correos:** Desactivar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` cuando concluyan las pruebas.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
