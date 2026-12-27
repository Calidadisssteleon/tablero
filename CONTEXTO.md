# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **27 de diciembre de 2026** (**si aún no se ejecuta `desplegar-backend.bat` tras la Fase 3 de Calificaciones, ejecutarlo en PC con `clasp`; este ajuste solo modificó frontend y `sw.js`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits intermedios; desplegar en Netlify solo cuando el usuario lo indique. Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada con escritura en bloque mapeada por encabezado, caché de lectura por petición, rotaciones completas y módulo de **Calificaciones** (`guardarConfigCalificaciones`, `guardarBoletaTrimestral`, `guardarCalificacionExtra`, `eliminarCalificacionExtra`, `obtenerConfigCalificaciones`, `obtenerEscaleraSanciones` y `registrarEvaluacion` por encabezado con `ciclo`).
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Módulos activos `Inicio`, `Avisos`, `Clases`, `Guardias`, `Rotaciones`, **`Calificaciones`**, `Solicitudes` y `Expedientes`, con UI optimista (`optimisticSync` + `#syncPill`), caché SWR (`t_dash_cache_v1`) y navegación paso a paso (`History API` / `pushStep` / `openMd`).
- **`frontend/sw.js` (`v19`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v19`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **54 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Refinamiento de precisión y vínculos en Calificaciones (`frontend/index.html`, `frontend/sw.js` `v19`):**
  - **Sin calificaciones automáticas de `10`:** guardias cumplidas, clases matutinas impartidas y `calificacion_final` global de rotación ya **no** generan nota automática; quedan solo como referencia informativa en la descripción y el rubro muestra `—` (`Falta por calificar`) hasta contar con evaluación real (examen, Cédula 1/2 por reactivos, rúbrica de clase vespertina, Página 2 o registro manual).
  - **Semáforo estricto sin supusiciones:** `Destacado` / `Aprobatorio` / `En riesgo` solo se activan al documentar el **100%** de los rubros con peso > 0; mientras falten rubros muestra `Incompleto (X%)` o `Sin calificar` (y los parciales se etiquetan explícitamente como `Parcial`, sin entrar al KPI de Promedio grupal ni Destacados). Se agregó el KPI `Incompletos (faltan rubros)` y leyenda `— = Falta por calificar`.
  - **Vínculos directos por rubro:** helpers `irARubroCalif` y `renderLinksRubroCalif` en celdas de la matriz, tarjetas del residente, pestaña **Resumen y vínculos** y botones `↗ Ir` en **Cédula oficial** (abren directo la rotación/proyecto en pestaña `proyecto` o `cierre`, la clase específica en `openClaseDetail`, el mes de guardias, el alta de examen o la Página 2 de 11 reactivos desplegada).
- **Verificación:** `node --check` OK en JS, `FRONTEND_INLINE_SCRIPTS_OK: 1`, `SEMAFORO_STRICT_CHECKS_OK` y `node test/mock_backend.test.js` → **54/54** pruebas aprobadas.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Validaciones estrictas Google Sheets:** `Calificaciones.actividad` ∈ `clase|tarea|evaluación|rotación|guardia|tesis`; `Evaluaciones_trimestrales.periodo` ∈ `junio|septiembre|noviembre|febrero` y `grado` ∈ `R1|R2|R3`. `EVROT-*` = rotación; `EVEX-*` = examen sincronizado desde boleta; `BOLETA-*` = cédula trimestral; `KROT-*` = protegido.
- **Hoja membretada dinámica:** `Config` (`membrete_oficio_drive_id`, `membrete_oficio_url`, `membrete_oficio_anio`) con respaldo a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** usar `[skip netlify]` en commits intermedios. Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v19`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** si aún no se desplegó el commit `96526e1` de `backend/Code.js` (este último ajuste no modificó `backend/`).
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.
- **Módulo futuro ("Próximamente"):** `Tesis`.
