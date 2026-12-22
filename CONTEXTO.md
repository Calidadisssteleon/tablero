# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **21 de diciembre de 2026** (**requiere desplegar `backend/Code.js` en Apps Script y configurar la propiedad `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada modificación para ver los cambios al instante en Vercel/Netlify.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel y Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive (`DriveApp`) y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero`, avisos/chat interno (`crearAviso`, `confirmarEnterado`, `eliminarAviso`, `registrarAvisoSistema`), motor Push FCM HTTP v1 (`asegurarHojaPush`, `registrarTokenPush`, `eliminarTokenPush`, `obtenerAccesoFCM`, `enviarPushAviso` con limpieza de tokens `UNREGISTERED` y cálculo de `badge`), clases con estatus editable, subida de presentaciones a Drive y rúbrica oficial (`guardarClase`, `subirPresentacion`, `registrarRetroalimentacion`, `calificarClase`, `puedeEvaluarClase`), guardias, solicitudes, expedientes, gestión jerárquica, evaluaciones, sanciones y correos HTML.
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (`Inicio`, `Avisos`, `Clases` con `vClaseDetail` + pantalla completa `vClaseReview`, `Temario Anual`, `Guardias`, `Solicitudes`, `Expedientes`), 3 temas con alto contraste sidebar/tablero, menú lateral colapsable en PC, selector de tema solo íconos, burbuja de perfil con `#btnToggleNotif`, SDK Firebase Messaging compat (`FIREBASE_CONFIG`, `FIREBASE_VAPID_KEY`, `initFirebaseMessaging`, `syncFcmPushToken`), App Badge (`updateAppBadge`), auto-sync silencioso y memoria de navegación.
- **`frontend/manifest.webmanifest`**, **`frontend/sw.js` (`v4`)**, **`frontend/assets/pwa-icon-*.png`**, **`frontend/assets/apple-touch-icon.png`**: PWA `"Tablero Calidad"` con rotación libre (`"orientation": "any"`), manejo de `push` (payloads FCM `data` + `setAppBadge` en segundo plano) y `notificationclick` (`#avisos/<id>`).
- **`frontend/temario-original.js`**, **`vercel.json`**, **`netlify.toml`**: Catálogo oficial, despliegue estático (`frontend`) y redirección SPA (`/*` → `/index.html`, `200`).
- **`test/mock_backend.test.js`**: Suite local de **26 pruebas unitarias** (incluye mocks de Sheets, `DriveApp`, `CacheService`, `LockService`, `MailApp`, `PropertiesService` y `UrlFetchApp` para FCM).

---

## 2. Cambios completados y probados en esta sesión
- **Notificaciones Push reales con Firebase Cloud Messaging HTTP v1 (`backend/Code.js`, `frontend/index.html`, `frontend/sw.js` `v4`):**
  - **Backend (`backend/Code.js`):** Hoja automática `DispositivosPush`, endpoints `registrarTokenPush`, `eliminarTokenPush` y `probarPush` (diagnóstico real vía FCM), autenticación OAuth2 RS256 (`obtenerAccesoFCM` leyendo `FCM_SERVICE_ACCOUNT` desde *Propiedades del script*, caché 50 min) y `enviarPushAviso` conectado a `crearAviso` y `registrarAvisoSistema` (con `parsearEnterados` corregido para el `badge`, auto-envío permitido si el remitente se selecciona explícitamente y purga de tokens `UNREGISTERED`).
  - **Frontend (`frontend/index.html`, `frontend/sw.js` `v4`):** Carga de Firebase App/Messaging compat (`v10.14.1`), `syncFcmPushToken()` con diagnóstico visible y prueba real (`probarPush`) al tocar `#btnToggleNotif`, corrección de `a.id_aviso`/`last.id_autor` en `syncAppBadgeAndNotifs` (`t_seen_av_v2`) para eliminar repeticiones de avisos anteriores, recepción en primer plano (`onMessage`), desvinculación en `btnLogout` y soporte en `sw.js` para payloads FCM v1 `data` + `navigator.setAppBadge()`.
- **Verificación:** `node --check backend/Code.js`, `node --check frontend/sw.js`, `FRONTEND_JS_OK` y `node test/mock_backend.test.js` (**26/26 OK**).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Propiedad secreta en Apps Script:** `FCM_SERVICE_ACCOUNT` (JSON completo de la cuenta de servicio de Firebase `tablero-calidad-issste`). **Nunca** subir este JSON al repositorio.
- **Payloads FCM v1 `data`-only:** Se envían en `message.data` + `webpush.headers.Urgency = 'high'` para que nuestro `sw.js` (`v4`) controle `showNotification()` + `setAppBadge()` sin duplicar notificaciones y cumpliendo los requisitos de Safari iOS 16.4+.
- **Service Worker (`frontend/sw.js` `v4`):** Solo cachea `GET` del mismo origen; nunca intercepta `POST` ni llamadas a `script.google.com`.
- **CORS Apps Script:** Usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'`.
- **Entorno Windows PowerShell 5.1:** Despliegue backend: `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Configurar `FCM_SERVICE_ACCOUNT` y desplegar `backend/Code.js` en Apps Script:** Pegar el JSON de cuenta de servicio en *Propiedades del script* y actualizar la implementación de Apps Script (`clasp` desde PC o copiando `backend/Code.js` + gestionar implementación).
- **Probar Push en Android e iPhone:** Abrir la PWA instalada, tocar la burbuja de perfil → **«🔔 Activar notificaciones»**, cerrar la app y enviar un aviso desde otra cuenta para verificar la alerta en barra y el globito numérico.
- **Paso a producción de correos:** Desactivar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` cuando concluyan las pruebas.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
