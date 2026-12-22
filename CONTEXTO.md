# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **22 de diciembre de 2026** (**requiere desplegar `backend/Code.js` en Apps Script con `clasp` desde PC y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada modificación para ver los cambios al instante en Vercel/Netlify.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel y Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive (`DriveApp`) y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `obtenerTablero` (incluye `ciclo_actual`, `ciclo`, `bloque`, `orden`, `impartida` y pendientes diferenciados vespertina/matutina), avisos/chat interno y Push FCM HTTP v1 (`DispositivosPush`), clases con ciclos marzo–febrero (`calcularCicloResidencia`, `ESTATUS_FINALES_CLASE` con `'no impartida'`), `guardarClase` (`bloque`, `ciclo`, `insertar_y_recorrer` con avisos), `cargarTemarioMasivo` (batch `setValues`, `resolverUsuarioTexto`), `reordenarClases` (movimientos + nuevas clases + avisos), `eliminarClase` / `eliminarClasesMasivo` (titular y adjunto), `subirPresentacion` / `enviarPresentacion` / `registrarRetroalimentacion` / `calificarClase` (rúbrica para vespertinas y solo impartida/no impartida para matutinas), guardias, solicitudes, expedientes, evaluaciones y sanciones.
- **`backend/appsscript.json`**, **`backend/Datos.js`**, **`backend/Poblador.js`**, **`.clasp.json`**: Manifiesto V8 (`America/Mexico_City`), datos oficiales y vínculo Clasp (`1Jcy8zvjNb7rMHDxzCGo3PUaLz1pU-93RhMycORZlsKHRatshgOzHDmN5`, cuenta `dave90ia@gmail.com`).
- **`frontend/index.html`**: Interfaz completa (`Inicio`, `Avisos`, `Clases` con selector de ciclo Mar–Feb `clsCiclo`, acciones rápidas Editar/Eliminar para titular y adjunto, `vClaseDetail` + `vClaseReview`, `Temario Anual`, `Guardias`, `Solicitudes`, `Expedientes`), modal `openReordenarClasesMd` (reordenar 1 clase, selección o bloque completo + insertar nueva clase + diff y avisos), modal `openUploadTemarioMd` (generador/lector `.xlsx` sin dependencias + CSV/TSV/pegado Excel + vista previa), modal matutina en `openEvaluarClaseMd`, 3 temas, menú colapsable, FCM Push y auto-sync.
- **`frontend/manifest.webmanifest`**, **`frontend/sw.js` (`v5`)**, **`frontend/assets/pwa-icon-*.png`**, **`frontend/assets/apple-touch-icon.png`**: PWA `"Tablero Calidad"` con rotación libre, manejo de `push` (payloads FCM `data` + `setAppBadge`) y `notificationclick` (`#avisos/<id>`).
- **`frontend/temario-original.js`**, **`vercel.json`**, **`netlify.toml`**: Catálogo oficial, despliegue estático (`frontend`) y redirección SPA (`/*` → `/index.html`, `200`).
- **`test/mock_backend.test.js`**: Suite local de **31 pruebas unitarias** (Sheets con `getLastRow`/`setValues`, Drive, Cache, Lock, Mail, Properties, FCM y flujos nuevos de clases).

---

## 2. Cambios completados y probados en esta sesión
- **Carga masiva de temario desde Excel/CSV (`backend/Code.js`, `frontend/index.html`):**
  - Nuevo endpoint `cargarTemarioMasivo` (permisos titular y adjunto, columnas automáticas `modalidad`, `ciclo`, `bloque`, `orden`, `impartida`, resolución flexible de `Ponente`/`Asesor` y aviso consolidado).
  - En `frontend/index.html`, `openUploadTemarioMd` incluye descarga de plantilla `.xlsx` y `.csv` de 9 columnas (`Fecha`, `Hora`, `Modalidad`, `Bloque`, `Tema`, `Grado`, `Ponente`, `Asesor`, `Observaciones`), lectura `.xlsx`/CSV/TSV/pegado directo desde Excel, fechas seriales y vista previa antes de cargar (con opción opcional de reemplazar pendientes del mismo ciclo).
- **Ciclos de residencia marzo–febrero (`backend/Code.js`, `frontend/index.html`):**
  - `calcularCicloResidencia` asigna `YYYY-(YYYY+1)` de marzo a diciembre y `(YYYY-1)-YYYY` de enero a febrero; `renderCicloBarHtml` y `#selCicloCls` diferencian *Año en curso*, *Próximo ciclo* y *Ciclo anterior* (o *Todos*).
- **Edición, eliminación y reordenamiento de clases/bloques con avisos (`backend/Code.js`, `frontend/index.html`):**
  - Botones directos Editar/Eliminar por clase y Mover/Eliminar por bloque para profesor titular y adjunto (`eliminarClasesMasivo`).
  - `openReordenarClasesMd` + `reordenarClases` permiten mover 1 clase, varias seleccionadas o bloques enteros, insertar nuevas clases recorriendo las fechas siguientes y generar avisos automáticos con cambios (`fecha_anterior → fecha_nueva`) y nuevas clases. `guardarClase` también soporta `insertar_y_recorrer`.
- **Flujo simplificado de clases matutinas (`backend/Code.js`, `frontend/index.html`):**
  - Sin asesor, sin plazos de envío/retro, sin intentos ni revisión previa (`enviarPresentacion` y `registrarRetroalimentacion` bloqueados en backend; `subirPresentacion` solo guarda el archivo sin cambiar a `'en revisión'`).
  - `calificarClase` con `modalidad: 'matutina'` solo registra si se impartió (`concluida` / `Impartida`) o no (`no impartida` / `No impartida`).
- **Service Worker (`frontend/sw.js`):** Caché actualizado a `tablero-calidad-v5`.
- **Verificación:** `node --check backend/Code.js`, `node --check frontend/sw.js`, `FRONTEND_JS_OK` (259762 chars), `XLSX_AND_PARSER_OK` (roundtrip `.xlsx` + serial Excel + parser TSV) y `node test/mock_backend.test.js` (**31/31 OK**).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Ciclos de residencia:** Siempre **marzo–febrero** (`month >= 3` → `Y-(Y+1)`, `month <= 2` → `(Y-1)-Y`).
- **Columnas dinámicas en `Clases`:** `asegurarColumnasHoja` agrega `modalidad`, `ciclo`, `bloque`, `orden`, `impartida` sin romper filas existentes.
- **Permisos de clases:** Titular y Adjunto (`ADMIN_ROLES`) comparten control total de edición, eliminación, carga masiva y reordenamiento; residentes solo suben su presentación y evalúan según jerarquía.
- **Propiedad secreta en Apps Script:** `FCM_SERVICE_ACCOUNT` (nunca subir al repo). Payloads FCM v1 `data`-only para `sw.js` (`v5`).
- **CORS Apps Script:** Usar siempre `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'`.
- **Despliegue backend (PC):** `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Desplegar `backend/Code.js` en Apps Script (`clasp` desde PC)** para activar en producción `cargarTemarioMasivo`, `reordenarClases`, `eliminarClasesMasivo`, ciclos Mar–Feb y flujo matutino.
- **Cargar el Excel oficial del año en curso** desde `Clases → Cargar temario` (o compartirlo en el chat para validarlo/cargarlo).
- **Configurar `FCM_SERVICE_ACCOUNT` y probar Push** en Android e iPhone si aún está pendiente.
- **Paso a producción de correos:** Vaciar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` cuando concluyan las pruebas.
- **Módulos futuros ("Próximamente"):** `Rotaciones`, `Calificaciones` y `Tesis`.
