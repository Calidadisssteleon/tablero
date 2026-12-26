# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **26 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar la escritura en bloque y caché de lectura de `backend/Code.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits intermedios; desplegar en Netlify solo cuando el usuario lo indique. Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), escritura **en bloque por fila (`setValues`)** mapeada por encabezado, **caché en memoria por petición** (`_CACHE_LECTURA_ACTIVO` / `_MEM_FILAS`) en `obtenerTablero`, lectura dinámica cacheada de `directorio_hospital`, hoja membretada y seguimiento completo de rotaciones (proyectos, evidencias, cierre/cédula 2 páginas, evaluación 360° del residente).
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Módulos activos `Inicio`, `Avisos`, `Clases`, `Guardias`, **`Rotaciones`**, `Solicitudes` y `Expedientes`, con **UI optimista (`optimisticSync` + `#syncPill`)**, **arranque instantáneo SWR (`localStorage` `t_dash_cache_v1`)** y **navegación paso a paso con botón Atrás** integrada con `History API` para modales, pestañas internas y sub-vistas en todos los módulos.
- **`frontend/sw.js` (`v17`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v17`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **49 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Navegación paso a paso con botón Atrás en todos los módulos (`frontend/index.html`):**
  - Integración de `openMd` / `closeMd` / `popstate` con `History API`: abrir cualquier modal (o navegar entre pestañas/sub-modales en Rotaciones: Matriz → Celda → Seguimiento → Pestañas 1–4 → Editar) registra cada paso; al presionar Atrás regresa paso a paso hasta la vista base del módulo sin saltar a Inicio.
  - Nuevo helper `pushStep()` aplicado a pestañas, sub-vistas y filtros clave en **Avisos**, **Clases**, **Temario**, **Guardias**, **Rotaciones** y **Expedientes** (y tecla `Escape` cierra modales limpiando el historial).
- **Optimización de velocidad y respuesta inmediata (UI + Backend):**
  - **UI Optimista (`frontend/index.html`):** helper `optimisticSync` con indicador `#syncPill` y reversión automática ante errores; **arranque instantáneo SWR** (`t_dash_cache_v1`); **escritura en bloque (`setValues`) y caché por petición** en `backend/Code.js`.
- **Verificación:** `node --check` OK en todos los JS, `FRONTEND_INLINE_SCRIPTS_OK: 1`, `frontend/sw.js` en `v17` y `node test/mock_backend.test.js` → **49/49** pruebas aprobadas.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Directorio externo:** `DIRECTORIO_SHEET_ID = '10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc'` (pestaña `Hospital`).
- **Hoja membretada dinámica:** `Config` almacena `membrete_oficio_drive_id`, `membrete_oficio_url` y `membrete_oficio_anio`, con respaldo automático a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** usar `[skip netlify]` en commits intermedios; omitirlo solo cuando el usuario pida desplegar.
- **Temas CSS (`light`/`gray`/`dark`) y escritura por nombre de encabezado:** mantener tokens CSS y `agregarFilaPorEncabezado` / `actualizar`. `sw.js` en `v17`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar la optimización de escritura en bloque y caché de lectura de `backend/Code.js` en Apps Script.
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` (ya alimentado desde Rotaciones) y `Tesis`.
