# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **26 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar el módulo de Calificaciones y las optimizaciones previas de `backend/Code.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits intermedios; desplegar en Netlify solo cuando el usuario lo indique. Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada con escritura en bloque mapeada por encabezado, caché de lectura por petición, rotaciones completas y nuevo módulo de **Calificaciones** (`guardarConfigCalificaciones`, `guardarBoletaTrimestral`, `guardarCalificacionExtra`, `eliminarCalificacionExtra`, `obtenerConfigCalificaciones`, `obtenerEscaleraSanciones` y `registrarEvaluacion` por encabezado con `ciclo`).
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Módulos activos `Inicio`, `Avisos`, `Clases`, `Guardias`, `Rotaciones`, **`Calificaciones`**, `Solicitudes` y `Expedientes`, con UI optimista (`optimisticSync` + `#syncPill`), caché SWR (`t_dash_cache_v1`) y navegación paso a paso (`History API` / `pushStep` / `openMd`).
- **`frontend/sw.js` (`v18`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v18`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **54 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Módulo de Calificaciones (Fase 3) alineado al formato oficial `EVALUACIONES CALIDAD TRIMESTRAL.pdf`:**
  - **Integración en tiempo real (`backend/Code.js` + `frontend/index.html`):** consolida por residente y trimestre (`junio`, `septiembre`, `noviembre`, `febrero` + acumulado anual Mar–Feb) los 5 rubros oficiales (`40%` Examen Departamental excluyendo `EVROT-*`, `20%` Proyecto de rotación/mejora, `10%` Actividades diarias y guardias, `10%` Participación en sesiones/clases + 11 reactivos Página 2, `20%` Habilidades y competencias) y penalizaciones desde `Historial_disciplinario` / `Escalera_sanciones` (`−0.2 / −0.5 / −1.0`, tope `3.0`).
  - **Configuración y captura:** Titular/Adjuntos pueden ajustar ponderaciones y sanciones en `Config`, capturar la **Cédula Oficial Trimestral (Págs. 1 y 2)** en `Calificaciones` (`BOLETA-*`, sincronizando `EVEX-*` en `Evaluaciones_trimestrales`) y administrar registros adicionales (`KEXT-*`, protegiendo `KROT-*`).
  - **Vistas diferenciadas e impresión oficial:** matriz general por grado/trimestre con semáforo y enlaces directos para docentes; vista privada con avance y evolución trimestral para residentes; impresión exacta de la **Boleta Oficial de 2 páginas** y del **Acta Trimestral grupal** en hoja membretada vigente.
  - **Avisos, PWA y navegación:** `calificaciones` agregado a `MODULOS_AVISO`, `History API` (`califDet`/`califCfg`), `sw.js` actualizado a `v18`.
- **Verificación:** `node --check` OK en `backend/Code.js`, `frontend/sw.js` y `test/mock_backend.test.js`; `FRONTEND_INLINE_SCRIPTS_OK: 1`; `node test/mock_backend.test.js` → **54/54** pruebas aprobadas.

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Validaciones estrictas Google Sheets:** `Calificaciones.actividad` ∈ `clase|tarea|evaluación|rotación|guardia|tesis`; `Evaluaciones_trimestrales.periodo` ∈ `junio|septiembre|noviembre|febrero` y `grado` ∈ `R1|R2|R3`. `EVROT-*` = rotación (se excluye del rubro Examen); `EVEX-*` = examen sincronizado desde boleta; `BOLETA-*` = cédula trimestral; `KROT-*` = protegido.
- **Hoja membretada dinámica:** `Config` (`membrete_oficio_drive_id`, `membrete_oficio_url`, `membrete_oficio_anio`) con respaldo a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** usar `[skip netlify]` en commits intermedios. Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v18`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` (Calificaciones + escritura en bloque y caché de lectura) en Apps Script.
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.
- **Módulo futuro ("Próximamente"):** `Tesis`.
