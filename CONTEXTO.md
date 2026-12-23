# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **23 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js`, `backend/Datos.js` y `backend/Poblador.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits hasta que el usuario indique desplegar en Netlify; vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), escritura mapeada por encabezado, lectura dinámica cacheada de `directorio_hospital`, gestión de hoja membretada (`obtenerMembreteOficio`, `subirMembreteOficio`), seguimiento de rotaciones (`guardarProyectoRotacion`, `crearCarpetaProyectoRotacion`, `subirEvidenciaRotacion`, `eliminarEvidenciaRotacion`, `registrarCierreRotacion`, `guardarEvaluacionResidenteRotacion`) con sincronización automática a `Evaluaciones_trimestrales` y `Calificaciones`.
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Módulos activos `Inicio`, `Avisos`, `Clases`, `Guardias`, **`Rotaciones`** (3 tipos, matriz Mar–Feb, fechas límite en 4 rubros, directorio dinámico, oficio membretado con tabla y aviso de vacaciones, Cédula Oficial interactiva de 2 páginas y **evaluación 360° de la sede por el residente** tras el cierre del servicio), `Solicitudes` y `Expedientes`.
- **`frontend/sw.js` (`v15`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v15`, servidor local `localhost:8080` sin consumir créditos de Netlify, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **47 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Evaluación 360° de la rotación por el residente (internas, externas e internacionales):**
  - Google Sheets `Rotaciones!AH1:AJ1` extendida con `eval_residente_json`, `eval_residente_calif`, `eval_residente_recomienda`.
  - Nuevo endpoint `guardarEvaluacionResidenteRotacion` en `backend/Code.js`: solo accesible al residente dueño de la rotación (habilitado una vez registrada la evaluación/cierre del responsable del servicio), calcula promedio objetivo `1–5` en 5 criterios (`aprendizaje`, `acompanamiento`, `ambiente`, `proyecto`, `organizacion`), guarda dictamen de permanencia (`si_mantener`, `mantener_con_mejoras`, `no_recomendar`), comentarios de lo mejor y áreas de mejora, y envía aviso a `coordinacion` (con prioridad `urgente` si marca `no_recomendar`).
  - Frontend (`openSeguimientoRotacionMd` pestaña 4 + tarjetas de `vRotaciones`): formulario interactivo 1–5 para el residente, panel de valoración de la sede para Titular/Adjunto y badge `Sede X/5` (verde/ámbar/rojo) en tarjetas.
- **Verificación:** `node --check` OK en todos los JS, `FRONTEND_INLINE_SCRIPTS_OK: 1`, `frontend/sw.js` en `v15` y `node test/mock_backend.test.js` → **47/47** pruebas aprobadas (incluye Test 47 de evaluación 360° y alerta de sede).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Directorio externo:** `DIRECTORIO_SHEET_ID = '10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc'` (pestaña `Hospital`).
- **Hoja membretada dinámica:** `Config` almacena `membrete_oficio_drive_id`, `membrete_oficio_url` y `membrete_oficio_anio`, con respaldo automático a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** incluir siempre `[skip netlify]` en los commits.
- **Temas CSS (`light`/`gray`/`dark`) y escritura por nombre de encabezado:** mantener tokens CSS y `agregarFilaPorEncabezado` / `actualizar`. `sw.js` en `v15`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` y probar en local con `probar-local.bat`.
- **Desplegar en Netlify** únicamente cuando el usuario lo indique (commit sin `[skip netlify]`).
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` (ya alimentado desde Rotaciones) y `Tesis`.
