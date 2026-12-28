# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **28 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar el módulo de Actividades de la Coordinación, Tesis, Calificaciones y Actividad de la clase en `backend/Code.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits intermedios; desplegar en Netlify solo cuando el usuario lo indique. Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada mapeada por encabezado con caché por petición, rotaciones, Calificaciones, Actividad de la clase, Tesis de Titulación y **Actividades de la Coordinación** (`guardarActividadCoordinacion`, `eliminarActividadCoordinacion`, `subirEvidenciaActividadCoord`, `eliminarEvidenciaActividadCoord`, `calificarParticipanteActividadCoord`, `guardarAccionActividadCoord`; carpeta Drive `Actividades Coordinación Calidad ISSSTE`).
- **`frontend/index.html`**: Todos los módulos activos (`Inicio`, `Avisos`, `Clases`, `Guardias`, `Rotaciones`, `Calificaciones`, `Tesis` / `Mi Tesis`, **`Actividades` / `Mis Actividades`**, `Solicitudes`, `Expedientes`), UI optimista (`optimisticSync` + `#syncPill`), caché SWR (`t_dash_cache_v1`), temas `light`/`gray`/`dark` y navegación paso a paso (`History API`).
- **`frontend/sw.js` (`v26`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v26`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **71 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Google Sheets en vivo (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`):**
  - `Eventos_coordinacion!G1:O1` ampliada por encabezado: `categoria`, `fecha_limite`, `ciclo`, `trimestre`, `es_calificable`, `usa_drive`, `carpeta_drive_id`, `carpeta_drive_url`, `detalle_json` (conservando `A1:F1`, `EJ-E1` y validación estricta `estatus`).
  - `Permisos_rol!D14:G14` (`Eventos y recursos`) actualizado a `ve` para `R3`, `R2`, `R1` y `rotante` (`VCEA` en `titular`/`adjunto`).
  - `Avisos!B2:B1000` (`tipo`): validación actualizada a `general`, `por usuario`, `manual`, `respuesta`, `sistema` (corrigiendo rechazo al confirmar enterado o guardar avisos del sistema con escritura en bloque) y regularización de filas 28–31.
- **Módulo Actividades de la Coordinación + Avisos (`backend/Code.js`, `frontend/index.html`, `frontend/sw.js` `v26`):**
  - Participación de todos los usuarios vigentes (`estado === 'activo'`: titular, adjunto, R1–R3, rotante; exclusión automática de bajas/rechazados/pendientes) con selección por grupos y/o personas específicas.
  - **Desglose de acciones / Checklist (`guardarAccionActividadCoord`):** tarjetas clicables para abrir el detalle completo; acciones con responsable asignado (auto-incluido en `involucrados`) y estatus tipo checklist (`solicitada` / `en curso` / `cumplida`) editable por coordinación y por el responsable, con barra de avance y alta/edición inline.
  - Carpeta Drive opcional por actividad (`No`/`Sí`) bajo `obtenerCarpetaRaizTablero()` → `Actividades Coordinación Calidad ISSSTE / Ciclo <ciclo> / <Título (ID)>`; evidencia única por participante (bloquea reemplazo hasta eliminar y enviar a papelera), `Abrir ↗` y `📁 Carpeta Drive ↗`.
  - Evaluación individual y en lote escala `1`–`10` (sin `10` automático); sincronización automática `KACT-<id_evento>-<id_usuario>` (`actividad: 'tarea'`) en `Calificaciones` para `R1`–`R3` y `rotante` cuando `es_calificable === 'sí'`, protegida en `Registros adicionales` y limpiada automáticamente al borrar nota, desactivar calificable, quitar participante o eliminar actividad.
  - Integración completa con **Calificaciones (Rubro 3)** (`Activ. coord. (N)` y `↗ Actividades`), **Inicio ("Por hacer")** y **Avisos** (`modulo: 'actividades'`, escritura atómica en bloque con `agregarFilaPorEncabezado` y `enteradoAviso` con `optimisticSync`).
- **Verificación:** 72/72 acciones frontend→backend validadas; `node --check` OK en `backend/Code.js`, `frontend/sw.js`, `test/mock_backend.test.js` y `<script #4>` de `frontend/index.html`; `node test/mock_backend.test.js` → **71/71** pruebas aprobadas.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Carpeta raíz de Google Drive:** `CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'` (`Tablero de Control Residencia`). Subcarpetas activas: `Expedientes Residencia Calidad ISSSTE`, `Rotaciones y Proyectos Calidad ISSSTE`, `Clases y Presentaciones Calidad ISSSTE`, `Actividades Clases Calidad ISSSTE`, `Tesis Calidad ISSSTE` y `Actividades Coordinación Calidad ISSSTE`.
- **Registros protegidos en `Calificaciones`:** `KROT-*` (Rotaciones) y `KACT-*` (Actividades de la Coordinación, `actividad: 'tarea'` respetando validación estricta `D2:D`); nunca permitir borrado/edición manual desde `Registros adicionales`.
- **Hoja membretada dinámica:** `Config` (`membrete_oficio_drive_id`, `membrete_oficio_url`, `membrete_oficio_anio`) con respaldo a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** usar `[skip netlify]` en commits intermedios. Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v26`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** si aún no se ha publicado la versión actual de `backend/Code.js` (Actividades + checklist + Avisos atómicos + Tesis + Calificaciones) en Apps Script.
- **Despliegue en Netlify:** disparado el 28 de diciembre de 2026 (`sw.js` `v26`); verificar actualización en producción.
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción definitiva.
