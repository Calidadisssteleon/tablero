# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **27 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar el módulo de Calificaciones y las nuevas acciones de Actividad de la clase en `backend/Code.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits intermedios; desplegar en Netlify solo cuando el usuario lo indique. Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada con escritura en bloque mapeada por encabezado, caché de lectura por petición, rotaciones completas, módulo de **Calificaciones** y **Actividad de la clase** (`guardarActividadClase`, `subirEntregaActividadClase`, `eliminarEntregaActividadClase`, carpeta Drive `Actividades Clases Calidad ISSSTE`).
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Módulos activos `Inicio`, `Avisos`, `Clases` (con apartado **Actividad de la clase**), `Guardias`, `Rotaciones`, **`Calificaciones`**, `Solicitudes` y `Expedientes`, con UI optimista (`optimisticSync` + `#syncPill`), caché SWR (`t_dash_cache_v1`) y navegación paso a paso (`History API`).
- **`frontend/sw.js` (`v21`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v21`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **57 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Organización centralizada en Google Drive (`backend/Code.js`):**
  - Todas las carpetas generadas por el tablero ahora se crean/reutilizan estrictamente dentro de **`Tablero de Control Residencia`** (`CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'`): `Expedientes Residencia Calidad ISSSTE`, `Rotaciones y Proyectos Calidad ISSSTE`, **`Clases y Presentaciones Calidad ISSSTE`** y `Actividades Clases Calidad ISSSTE`.
  - Las **presentaciones de clases** (`subirPresentacion` → `guardarPresentacionEnDrive`) se separaron de `Expedientes` y ahora se guardan en `Clases y Presentaciones Calidad ISSSTE / Ciclo <ciclo> / <Grado>`, dejando `Expedientes` limpio solo para documentos y foto de perfil del residente (sin romper enlaces previos por `fileId`).
- **Apartado "Actividad de la clase" en Clases (`backend/Code.js`, `frontend/index.html`, `frontend/sw.js` `v21`):**
  - Configuración `No`/`Sí`, título, descripción, fecha límite, selección de involucrados con avisos automáticos, carpeta Drive por clase, y subida única por usuario (muestra confirmación y bloquea nueva carga hasta eliminar la actual).
- **Refinamiento previo de Calificaciones:** sin `10` automáticos, semáforo estricto al 100% y vínculos directos por rubro.
- **Verificación:** `node --check` OK en `backend/Code.js`, `frontend/sw.js` y `test/mock_backend.test.js`; `node test/mock_backend.test.js` → **57/57** pruebas aprobadas.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Carpeta raíz de Google Drive:** `CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'` (`Tablero de Control Residencia`). Toda carpeta nueva del tablero (incluyendo futura de Tesis) debe crearse usando `obtenerCarpetaRaizTablero()`.
- **Persistencia en `Clases`:** `actividad_requerida` (`'sí'`|`'no'`) y `actividad_json` escritos por encabezado mediante `actualizar('Clases', ...)`, sin romper validaciones de Sheets.
- **Hoja membretada dinámica:** `Config` (`membrete_oficio_drive_id`, `membrete_oficio_url`, `membrete_oficio_anio`) con respaldo a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** usar `[skip netlify]` en commits intermedios. Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v21`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` (Calificaciones + Actividad de la clase) en Apps Script.
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.
- **Módulo futuro ("Próximamente"):** `Tesis`.
