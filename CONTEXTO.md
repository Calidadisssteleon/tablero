# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **29 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js` y `backend/appsscript.json` con Drive API v3 habilitada, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits intermedios; desplegar en Netlify solo cuando el usuario lo indique. Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive (con **Drive API v3** habilitada en `backend/appsscript.json`) y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/appsscript.json`**: Manifiesto V8 con servicio avanzado `Drive` `v3` (`enabledAdvancedServices`) necesario para subidas resumibles.
- **`backend/Code.js`**: API unificada mapeada por encabezado con caché por petición, rotaciones, Calificaciones, Actividad de la clase, Tesis de Titulación, Actividades de la Coordinación y **subida resumible por bloques a Google Drive** para presentaciones pesadas (`obtenerCarpetaPresentacionDrive`, `inferirMimePresentacion`, `obtenerHeaderCI`, `iniciarSubidaPresentacionDrive`, `subirBloqueDrive`, `finalizarSubidaDriveResumible_`).
- **`frontend/index.html`**: Todos los módulos activos (`Inicio`, `Avisos`, `Clases` con **subida automática por bloques de 4 MB** cuando el archivo supera 8 MB, barra de progreso `#presUploadProg`, reintentos con consulta de estado y manejo explícito de errores HTTP 413 / no JSON en `api()`, `Guardias`, `Rotaciones`, `Calificaciones`, `Tesis`, `Actividades`, `Solicitudes`, `Expedientes`), UI optimista (`optimisticSync`), caché SWR (`t_dash_cache_v1`), temas `light`/`gray`/`dark` y navegación paso a paso.
- **`frontend/sw.js` (`v27`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v27`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **72 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Subida resumible por bloques para presentaciones pesadas (`80 MB+`) en `Clases` (`backend/appsscript.json`, `backend/Code.js`, `frontend/index.html`, `frontend/sw.js` `v27`):**
  - Diagnóstico: enviar un `.pptx` de `79.83 MB` codificado en Base64 dentro de un único JSON (`~106 MB`) supera el límite de `50 MB` de Google Apps Script (`doPost` / `DriveApp.createFile`) y satura memoria en móvil; además `api()` asumía siempre JSON válido.
  - Declarado servicio avanzado `Drive` `v3` en `backend/appsscript.json` y agregados `iniciarSubidaPresentacionDrive` (crea sesión `uploadType=resumable` en `CARPETA_DRIVE_CLASES_PRES / Ciclo / Grado` y guarda en `CacheService`, límite 500 MB) y `subirBloqueDrive` (sin `conBloqueo`, bloques de 4 MB múltiplos de 256 KB, `consultar_estado` para reanudar, validación de usuario y `setSharing` al completar).
  - En `frontend/index.html`: endurecido `api()` para capturar HTTP 413/respuestas HTML no JSON; añadidos `CHUNK_UPLOAD_THRESHOLD` (`8 MB`), `leerBlobBase64` (`File.slice`), `subirPresentacionPorBloques` (con hasta 3 reintentos + reanudación), aviso de archivo pesado y barra de progreso `#presUploadProg` adaptada a los 3 temas; `frontend/sw.js` subido a `tablero-calidad-v27`.
- **Verificación:** `node --check` OK en `backend/Code.js`, `frontend/sw.js` y `test/mock_backend.test.js`; `FRONTEND_INLINE_SCRIPTS_OK: 1`; `node test/mock_backend.test.js` → **72/72** pruebas aprobadas (incluyendo nueva prueba **72** de subida resumible, permisos, consulta de estado y bloqueo cruzado).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Subida resumible Drive v3:** `chunk_size = 4194304` (4 MB, múltiplo exacto de 256 KB); `subirBloqueDrive` **no** debe usar `conBloqueo` para no bloquear peticiones paralelas durante la transferencia. Mantener `Drive` `v3` en `backend/appsscript.json`.
- **Carpeta raíz de Google Drive:** `CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'` (`Tablero de Control Residencia`). Subcarpetas activas: `Expedientes Residencia Calidad ISSSTE`, `Rotaciones y Proyectos Calidad ISSSTE`, `Clases y Presentaciones Calidad ISSSTE`, `Actividades Clases Calidad ISSSTE`, `Tesis Calidad ISSSTE` y `Actividades Coordinación Calidad ISSSTE`.
- **Registros protegidos en `Calificaciones`:** `KROT-*` (Rotaciones) y `KACT-*` (Actividades de la Coordinación, `actividad: 'tarea'`).
- **Hoja membretada dinámica:** `Config` (`membrete_oficio_drive_id`, `membrete_oficio_url`, `membrete_oficio_anio`) con respaldo a `frontend/assets/hoja-membretada-issste-2026.png`.
- **Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v27`.**

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` y `backend/appsscript.json` (Drive API v3 + subida resumible por bloques) en Apps Script.
- **Probar la subida del archivo `.pptx` de 79.83 MB** tras ejecutar `desplegar-backend.bat` (mientras tanto, se puede subir directo a Google Drive y pegar el enlace en *"O pega enlace de Google Drive / Slides / Canva…"*).
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción definitiva.
