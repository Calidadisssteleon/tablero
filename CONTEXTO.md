# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **29 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js` y `backend/appsscript.json` con Drive API v3 habilitada, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Hosting de producción activo:** **GitHub Pages** (`https://dave90ia.github.io/Tablero-Especialidad-Calidad/`) vía `.github/workflows/deploy-pages.yml` (publica `frontend/` automáticamente en cada push a `main` que modifique `frontend/`). Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) alojada en **GitHub Pages** (`https://dave90ia.github.io/Tablero-Especialidad-Calidad/`) y conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive (con **Drive API v3** habilitada en `backend/appsscript.json`) y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`.github/workflows/deploy-pages.yml`**: Workflow de GitHub Actions que despliega `frontend/` automáticamente a GitHub Pages.
- **`backend/appsscript.json`**: Manifiesto V8 con servicio avanzado `Drive` `v3` (`enabledAdvancedServices`) necesario para subidas resumibles.
- **`backend/Code.js`**: API unificada mapeada por encabezado con caché por petición, rotaciones, Calificaciones, Actividad de la clase, Tesis de Titulación, Actividades de la Coordinación y **subida resumible por bloques a Google Drive** para presentaciones pesadas (`obtenerCarpetaPresentacionDrive`, `inferirMimePresentacion`, `obtenerHeaderCI`, `iniciarSubidaPresentacionDrive`, `subirBloqueDrive`, `finalizarSubidaDriveResumible_`).
- **`frontend/index.html`**: Todos los módulos activos (`Inicio`, `Avisos`, `Clases` con **subida automática por bloques de 4 MB** cuando supera 8 MB, barra `#presUploadProg`, reintentos, manejo HTTP 413 en `api()`, y **visor embebido corregido** con `extraerUrlPresentacion` y `toEmbedUrl` para Google Drive, `.pptx` abierto en Slides, Slides publicado, Docs/Sheets y Canva `/view?embed` incluso pegando código `<iframe>`), `Guardias`, `Rotaciones`, `Calificaciones`, `Tesis`, `Actividades`, `Solicitudes`, `Expedientes`, UI optimista (`optimisticSync`), caché SWR (`t_dash_cache_v1`), temas `light`/`gray`/`dark` y navegación paso a paso.
- **`frontend/sw.js` (`v28`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v28`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **72 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Corrección del visor embebido de presentaciones (Google Drive / Slides / Canva) (`frontend/index.html`, `frontend/sw.js` `v28`):**
  - Diagnóstico: `toEmbedUrl` enviaba archivos `.pptx` de Drive abiertos en Slides (`rtpof=true`) y Slides no publicados a `/embed` (bloqueado por Google), y en Canva convertía `/view` a `/embed` en lugar del formato oficial **`/view?embed`** (además `#presUrl` era `type="url"`, rechazando códigos `<iframe>`).
  - Añadida `extraerUrlPresentacion` (extrae `src` si pegan un `<iframe>` completo y limpia `&amp;`/`www.`) y reescrita `toEmbedUrl` para cubrir Drive (`/file/d/`, `/u/0/d/`, `open?id=`, `uc?id=`), `.pptx` en Slides (`rtpof=true`/`sd=true` → `drive.google.com/file/d/<id>/preview`), Slides nativo (`/preview`), Slides publicado (`/d/e/<id>/embed`), Docs/Sheets (`/preview`) y Canva (`/view?embed` reparando `/edit`, `/watch`, `/embed` y preservando tokens).
  - `#presUrl` cambiado a `type="text"`, `<iframe>` en `vClaseDetail` y `vClaseReview` actualizados con `allow="fullscreen; autoplay; encrypted-media" referrerpolicy="no-referrer-when-downgrade"`, nota discreta de permisos públicos en `vClaseDetail` y validación `https?://` en `btnSendPres` y `btnLoadUrl`. `sw.js` en `v28`.
- **Subida resumible por bloques para presentaciones pesadas (`80 MB+`) (previo en esta sesión):**
  - Declarado servicio avanzado `Drive` `v3` en `backend/appsscript.json`, agregados `iniciarSubidaPresentacionDrive` y `subirBloqueDrive` en `backend/Code.js`, barra `#presUploadProg` y `subirPresentacionPorBloques` en `frontend/index.html`.
- **Verificación:** `node --check frontend/sw.js`, `FRONTEND_INLINE_SCRIPTS_OK: 1`, **14/14** casos de `toEmbedUrl` / `extraerUrlPresentacion` verificados y suite `node test/mock_backend.test.js` (**72/72 OK** vigente).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Visor embebido (`toEmbedUrl`):** Canva requiere siempre `/view?embed` (nunca `/embed`); los `.pptx` alojados en Drive abiertos en Slides (`rtpof=true`/`sd=true`) deben ir a `drive.google.com/file/d/<id>/preview`.
- **Subida resumible Drive v3:** `chunk_size = 4194304` (4 MB, múltiplo exacto de 256 KB); `subirBloqueDrive` **no** debe usar `conBloqueo`. Mantener `Drive` `v3` en `backend/appsscript.json`.
- **Carpeta raíz de Google Drive:** `CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'` (`Tablero de Control Residencia`). Subcarpetas activas: `Expedientes Residencia Calidad ISSSTE`, `Rotaciones y Proyectos Calidad ISSSTE`, `Clases y Presentaciones Calidad ISSSTE`, `Actividades Clases Calidad ISSSTE`, `Tesis Calidad ISSSTE` y `Actividades Coordinación Calidad ISSSTE`.
- **Registros protegidos en `Calificaciones`:** `KROT-*` (Rotaciones) y `KACT-*` (Actividades de la Coordinación, `actividad: 'tarea'`).
- **Hoja membretada dinámica:** `Config` (`membrete_oficio_drive_id`, `membrete_oficio_url`, `membrete_oficio_anio`) con respaldo a `frontend/assets/hoja-membretada-issste-2026.png`.
- **Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v28`.**

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` y `backend/appsscript.json` (Drive API v3 + subida resumible por bloques) en Apps Script.
- **Probar la subida del archivo `.pptx` de 79.83 MB** tras ejecutar `desplegar-backend.bat` (mientras tanto, se puede subir directo a Google Drive y pegar el enlace en *"O pega enlace de Google Drive / Slides / Canva…"*).
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción definitiva.
