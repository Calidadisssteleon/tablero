# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **22 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js`, `backend/Datos.js` y `backend/Poblador.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada tarea completa para actualizar Vercel; `backend/` requiere `clasp` manual en PC.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Datos.js`**: Catálogo oficial `2026-2027` (`PROGRAMA_OPERATIVO_DATA` con 91 temas R1/R2/R3, `VACACIONES_OFICIALES_DATA` con 12 periodos oficiales, `ROTACIONES_CATALOGO_DATA` con **21 servicios** `SV01`–`SV21` y `ROTACIONES_OFICIALES_DATA` con **38 rotaciones** `ROT01`–`ROT38` vinculadas por `id_servicio`).
- **`backend/Code.js`** y **`backend/Poblador.js`**: API unificada (`doGet`, `doPost`), escritura mapeada por **nombre de encabezado** en `Clases`, `Rotaciones` y `Rotaciones_catalogo` (`agregarFilaPorEncabezado`, `asegurarColumnasHoja`, `actualizar`), CRUD y sincronización de rotaciones (`obtenerCatalogoRotacionesEfectivo`, `obtenerRotacionesEfectivas`, `evaluarConflictosRotacion`, `guardarRotacion`, `eliminarRotacion`, `cargarRotacionesOficiales`), `modulo: 'rotaciones'` en `MODULOS_AVISO`, e integración directa con candados de `Clases` (`evaluarConflictosClase`), `Solicitudes` (`crearSolicitud`, `resolverIncidencia`) y `poblarDatosReales`.
- **`frontend/index.html`**: Módulos activos `Inicio`, `Avisos`, `Clases` (Mar–Feb, candados, rúbrica), `Guardias`, **`Rotaciones`** (ciclo Mar–Feb, filtros grado/residente/tipo, vista hero + calendario anual personal para residentes, matriz mensual 12 columnas sede/externa/vacaciones/permisos, CRUD modal `#formRot` con candados en vivo), `Solicitudes` (conflictos con rotaciones externas/vacaciones y `#solDispBox`) y `Expedientes`.
- **`frontend/sw.js` (`v11`)**, **`frontend/manifest.webmanifest`**, **`vercel.json`**, **`netlify.toml`**: PWA offline/cache `tablero-calidad-v11` y push FCM `data`-only.
- **`desplegar-backend.bat`**: Script de Windows en la raíz para ejecutar `git pull origin main`, `clasp.cmd push -f` y `clasp.cmd deploy`.
- **`test/mock_backend.test.js`**: Suite local de **40 pruebas unitarias** cargando `Datos.js`, `Poblador.js` y `Code.js`.

---

## 2. Cambios completados y probados en esta sesión
- **Base de datos viva poblada en Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`):**
  - `Rotaciones_catalogo!A1:H22` alineada con columna `adscrito` y cargada con los **21 servicios** oficiales (`SV01`–`SV21`).
  - `Rotaciones!A1:P39` alineada conservando encabezados originales y cargada con las **38 rotaciones oficiales** `2026-2027` (`ROT01`–`ROT38`, vinculadas a `Usuarios`: 27 `concluida`, 6 `en curso`, 5 `programada`). `Rotantes` se conservó intacta.
- **Backend de Rotaciones y candados (`backend/Datos.js`, `backend/Code.js`, `backend/Poblador.js`):**
  - Altas, ediciones y eliminaciones en `Rotaciones` mapeadas estrictamente por nombre de encabezado (`h.map(...)`), con validación de fechas/traslapes, `CANDADO DE ROTACIÓN EXTERNA:` ante clases o guardias pendientes (con excepción `forzar_conflicto`), y avisos automáticos al residente (`modulo: 'rotaciones'`).
  - `obtenerRotacionesEfectivas` prioriza la hoja viva `Rotaciones` cuando contiene filas reales (respaldo a `ROTACIONES_OFICIALES_DATA` si está vacía) para evitar duplicados y liberar candados de inmediato al eliminar.
  - `evaluarConflictosClase` ignora `cancelada` y advierte si el asesor está en rotación externa; `crearSolicitud` y `resolverIncidencia` reportan cruces con rotaciones externas/activas.
- **Frontend de Rotaciones y temas (`frontend/index.html`, `frontend/sw.js` `v11`):**
  - Activado `Rotaciones` en menú lateral (removido de `Próximamente`), `Inicio` (tarjeta de rotación actual para residentes), `Avisos` (`AV_MODS`/`openAvisoRef`), `Solicitudes` (`conflicts` + `#solDispBox`) y `Guardias` (`#gDispBox`).
  - Matriz mensual Mar–Feb, tarjetas detalladas y hero de residente usando únicamente tokens CSS de los 3 temas (`light`/`gray`/`dark`); homologados `.ciclo-pill-actual`/`.ciclo-pill-prox`.
  - Corregido `SyntaxError` de precedencia `||`/`??` en el ordenamiento de `vRotaciones` y mejorado subtítulo de celdas externas en la matriz.
- **Verificación:** `node --check` OK en `backend/Datos.js`, `backend/Poblador.js`, `backend/Code.js`, `frontend/sw.js`, `test/mock_backend.test.js`; `FRONTEND_INLINE_SCRIPTS_OK: 1`; `node test/mock_backend.test.js` → **40/40** pruebas aprobadas (incluye Tests 37–40 de encabezados desordenados, CRUD/traslapes, candados y liberación inmediata).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Temas CSS (`light` / `gray` / `dark`):** Usar siempre tokens del tema (`--title`, `--ink`, `--mut`, `--line`, `--chip`, `--ok`/`--ok-bg`, `--warn`/`--warn-bg`, `--bad`/`--bad-bg`, `--gold-lt`/`--gold-ink`), sin colores hex oscuros/claros fijos en textos o fondos.
- **Escritura por nombre de encabezado:** Nunca usar `appendRow([...])` posicional en `Clases`, `Rotaciones` ni `Rotaciones_catalogo`; usar siempre `asegurarColumnasHoja` + `h.map(...)` o `actualizar(...)`.
- **Fuente de verdad de rotaciones:** `obtenerRotacionesEfectivas` lee la hoja viva `Rotaciones` en cuanto tiene ≥1 fila real (evita fantasmas/duplicados al editar o borrar); `obtenerRotacionesFront` deduplica por `id_rotacion`.
- **Jerarquía de asesorías (`Turnos_revision`):** `R1` → `R2 y R3`; `R2` → `R3`; `R3` → `Adjunto / Titular`.
- **Ciclos y trimestres:** Mar–Feb (`T1` Mar–May, `T2` Jun–Ago, `T3` Sep–Nov, `T4` Dic–Feb).
- **CORS / Secretos / PWA:** `POST` `text/plain;charset=utf-8` + `redirect: 'follow'`; `FCM_SERVICE_ACCOUNT` solo en Script Properties; `sw.js` en `v11`.
- **Despliegue backend (PC):** Doble clic en `desplegar-backend.bat`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar en Apps Script los cambios de `backend/Code.js`, `backend/Datos.js` y `backend/Poblador.js` (indispensable para el CRUD de Rotaciones, escritura por encabezado y nuevos avisos/candados en producción).
- **Configurar `FCM_SERVICE_ACCOUNT` y probar Push**; vaciar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` y `Tesis`.
