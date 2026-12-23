# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **22 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js`, `backend/Datos.js` y `backend/Poblador.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada tarea completa para actualizar Vercel; `backend/` requiere `clasp` manual en PC.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Datos.js`**: Catálogo oficial `2026-2027` (`PROGRAMA_OPERATIVO_DATA` con 91 temas R1/R2/R3, `VACACIONES_OFICIALES_DATA` con 12 periodos oficiales, `ROTACIONES_CATALOGO_DATA` con **21 servicios** `SV01`–`SV21` y `ROTACIONES_OFICIALES_DATA` con **38 rotaciones** `ROT01`–`ROT38` vinculadas por `id_servicio`).
- **`backend/Code.js`** y **`backend/Poblador.js`**: API unificada (`doGet`, `doPost`), escritura mapeada por **nombre de encabezado** en `Clases`, `Rotaciones`, `Rotaciones_catalogo`, `Proyectos` y `Rotaciones_evidencias` (`agregarFilaPorEncabezado`, `asegurarHojaConEncabezados`, `asegurarColumnasHoja`, `actualizar`), seguimiento integral de rotaciones (`guardarProyectoRotacion`, `crearCarpetaProyectoRotacion`, `subirEvidenciaRotacion`, `eliminarEvidenciaRotacion`, `registrarCierreRotacion`) e integración de candados con `Clases`, `Guardias` y `Solicitudes`.
- **`frontend/index.html`**: Módulos activos `Inicio`, `Avisos`, `Clases`, `Guardias`, **`Rotaciones`** (3 tipos: intrahospitalaria, externa e internacional; matriz Mar–Feb; modal de seguimiento en 4 etapas homologadas: Oficio/Solicitud imprimible, Proyecto de 1ª semana con continuidad sugerida y carpeta Google Drive, Evidencias/Requisitos flexibles estilo Expedientes, y Evaluación/Rúbrica imprimible + conformidad de cierre), `Solicitudes` y `Expedientes`.
- **`frontend/sw.js` (`v12`)**, **`frontend/manifest.webmanifest`**, **`vercel.json`**, **`netlify.toml`**: PWA offline/cache `tablero-calidad-v12` y push FCM `data`-only.
- **`desplegar-backend.bat`**: Script de Windows en la raíz para ejecutar `git pull origin main`, `clasp.cmd push -f` y `clasp.cmd deploy`.
- **`test/mock_backend.test.js`**: Suite local de **44 pruebas unitarias** cargando `Datos.js`, `Poblador.js` y `Code.js`.

---

## 2. Cambios completados y probados en esta sesión
- **Base de datos viva alineada en Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`):**
  - `Rotaciones!Q1:AB39` extendida con columnas de seguimiento (`pais_ciudad`, `estatus_gestion`, `fecha_solicitud_sede`, `folio_oficio`, `requisitos_sede`, `drive_folder_id`, `drive_folder_url`, `conformidad_responsable`, `nota_conformidad`, `rubrica_url`, `rubrica_drive_id`, `fecha_cierre`) y defaults poblados en las 38 rotaciones oficiales (`OF-ROT-2026-001`..`038`).
  - `Proyectos!J1:Q1` extendida (`servicio`, `hospital`, `estatus_proyecto`, `proyecto_padre_id`, `drive_folder_id`, `drive_folder_url`, `fecha_definicion`, `actualizado_en`) conservando `A1:I1`.
  - Creada pestaña `Rotaciones_evidencias!A1:N1` para evidencias y requisitos flexibles por rubro.
- **Backend Fase 2B (`backend/Code.js`):**
  - Soporte de 3 tipos (`intrahospitalaria`, `externa`, `internacional`) y regla de candados progresivos: mientras una externa/internacional está en `solicitada` o `reprogramada`, solo emite advertencia en `Clases`/`Guardias`; al pasar a `aceptada`, activa el candado estricto.
  - Nuevos endpoints `guardarProyectoRotacion` (con continuidad `proyecto_padre_id` heredando carpeta Drive), `crearCarpetaProyectoRotacion`, `subirEvidenciaRotacion`, `eliminarEvidenciaRotacion` y `registrarCierreRotacion` (calificación 0–10, conformidad del responsable, rúbrica firmada a Drive, estatus de continuidad del proyecto y aviso al residente); `obtenerTablero` expone `proyectos_rotacion` y `evidencias_rotacion`.
- **Frontend Fase 2B (`frontend/index.html`, `frontend/sw.js` `v12`):**
  - Modal de seguimiento integral `openSeguimientoRotacionMd` con 4 pestañas homologadas (Resumen y Oficio/Solicitud, Proyecto y Drive con sugerencia automática de proyectos previos del mismo servicio, Evidencias/Requisitos flexibles con chips por rubro, Evaluación y Cierre).
  - Plantillas institucionales base imprimibles (ISSSTE León) listas para sustituir por machotes oficiales: Oficio de Rotación Intrahospitalaria, Solicitud/Correo a Sede Externa o Internacional, y Evaluación/Rúbrica + Conformidad de Continuidad.
  - Estilos 100% con variables de tema (`light`/`gray`/`dark`) y caché `sw.js` actualizado a `tablero-calidad-v12`.
- **Verificación:** `node --check` OK en todos los JS, `FRONTEND_INLINE_SCRIPTS_OK: 1` y `node test/mock_backend.test.js` → **44/44** pruebas aprobadas (incluye Tests 41–44 de rotación internacional/candado progresivo, proyecto con continuidad + Drive, evidencias flexibles y cierre con rúbrica).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Temas CSS (`light` / `gray` / `dark`):** Usar siempre tokens del tema (`--title`, `--ink`, `--mut`, `--line`, `--chip`, `--ok`/`--ok-bg`, `--warn`/`--warn-bg`, `--bad`/`--bad-bg`, `--gold-lt`/`--gold-ink`), sin colores hex fijos en la UI del tablero.
- **Escritura por nombre de encabezado:** Nunca usar `appendRow([...])` posicional en `Clases`, `Rotaciones`, `Rotaciones_catalogo`, `Proyectos` ni `Rotaciones_evidencias`; usar siempre `agregarFilaPorEncabezado` / `actualizar`.
- **Candado progresivo de rotaciones fuera de sede:** `rotacionActivaCandado` solo bloquea cuando `estatus_gestion === 'aceptada'`; `solicitada` y `reprogramada` muestran solo advertencia.
- **Jerarquía de asesorías (`Turnos_revision`):** `R1` → `R2 y R3`; `R2` → `R3`; `R3` → `Adjunto / Titular`.
- **Ciclos y trimestres:** Mar–Feb (`T1` Mar–May, `T2` Jun–Ago, `T3` Sep–Nov, `T4` Dic–Feb).
- **CORS / Secretos / PWA:** `POST` `text/plain;charset=utf-8` + `redirect: 'follow'`; `FCM_SERVICE_ACCOUNT` solo en Script Properties; `sw.js` en `v12`.
- **Despliegue backend (PC):** Doble clic en `desplegar-backend.bat`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar en Apps Script los cambios de `backend/Code.js`, `backend/Datos.js` y `backend/Poblador.js` (indispensable para los nuevos endpoints de proyectos, carpeta Drive, evidencias y cierre de rotaciones en producción).
- **Integrar machotes oficiales definitivos** (Oficio de rotación, Solicitud a sede y Rúbrica de evaluación) en `generarHtmlOficioRotacion`, `generarHtmlSolicitudSede` y `generarHtmlRubricaEvaluacion` en cuanto el usuario comparta las plantillas Word/PDF.
- **Configurar `FCM_SERVICE_ACCOUNT` y probar Push**; vaciar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` y `Tesis`.
