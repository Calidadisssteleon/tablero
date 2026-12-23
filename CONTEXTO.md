# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **23 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js`, `backend/Datos.js` y `backend/Poblador.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits hasta que el usuario indique desplegar en Netlify; vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), escritura mapeada por encabezado, lectura dinámica cacheada de `directorio_hospital`, gestión de hoja membretada (`obtenerMembreteOficio`, `subirMembreteOficio` en Drive + hoja `Config`), seguimiento de rotaciones (`guardarProyectoRotacion`, `crearCarpetaProyectoRotacion`, `subirEvidenciaRotacion`, `eliminarEvidenciaRotacion`, `registrarCierreRotacion`) con sincronización automática a `Evaluaciones_trimestrales` y `Calificaciones`.
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Módulos activos `Inicio`, `Avisos`, `Clases`, `Guardias`, **`Rotaciones`** (3 tipos, matriz Mar–Feb, fechas límite en 4 rubros, selector dinámico del Directorio Hospitalario, fecha de oficio editable, oficios con tabla clara + compromisos + aviso automático de vacaciones del residente sobre Hoja Membretada actualizable desde el tablero por Titular/Adjunto, Cédula Oficial interactiva de 2 páginas imprimible con X), `Solicitudes` y `Expedientes`.
- **`frontend/sw.js` (`v14`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v14`, servidor local `localhost:8080` sin consumir créditos de Netlify, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **46 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Fecha de oficio editable:** agregada columna `Rotaciones!AG1` (`fecha_oficio`) en Google Sheets, `backend/Code.js` y campo `#rFechaOficio` en `openRotacionMd` (si se deja vacío usa la fecha actual).
- **Redacción y diseño mejorado del oficio intrahospitalario (`generarHtmlOficioRotacion`):**
  - Restaurada la tabla central (`Residente`, `Servicio / Área`, `Sede`, `Periodicidad`, `Responsable del servicio`) y aumentado el margen superior (`3.95cm`) para no rozar el gráfico superior derecho.
  - Título del cuadro simplificado a **`Compromisos durante la rotación:`** con 2 puntos (eliminado el punto de Google Drive).
  - En **Observaciones** se detectan e insertan automáticamente los **periodos vacacionales oficiales** y permisos aprobados del residente dentro de las fechas de la rotación para consideración del dueño de proceso.
- **Actualización de Hoja Membretada desde el tablero (Titular y Adjuntos):**
  - Nuevo endpoint `subirMembreteOficio` (guarda imagen en Drive `Plantillas Institucionales` y URL/etiqueta en hoja `Config`, con opción de restaurar la plantilla 2026 por defecto).
  - Botón **`🖼️ Membrete Oficio`** en la barra de `Rotaciones` con modal `openMembreteMd` y vista previa en vivo.
- **Verificación:** `node --check` OK en todos los JS, `FRONTEND_INLINE_SCRIPTS_OK: 1`, `frontend/sw.js` en `v14` y `node test/mock_backend.test.js` → **46/46** pruebas aprobadas (incluye Test 46 de `fecha_oficio` y `subirMembreteOficio`).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Directorio externo:** `DIRECTORIO_SHEET_ID = '10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc'` (pestaña `Hospital`).
- **Hoja membretada dinámica:** `Config` almacena `membrete_oficio_drive_id`, `membrete_oficio_url` (`https://lh3.googleusercontent.com/d/<id>=w1600`) y `membrete_oficio_anio`, con respaldo automático a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** incluir siempre `[skip netlify]` en los commits.
- **Temas CSS (`light`/`gray`/`dark`) y escritura por nombre de encabezado:** mantener tokens CSS y `agregarFilaPorEncabezado` / `actualizar`. `sw.js` en `v14`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` y probar en local con `probar-local.bat`.
- **Desplegar en Netlify** únicamente cuando el usuario lo indique (commit sin `[skip netlify]`).
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` (ya alimentado desde Rotaciones) y `Tesis`.
