# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **23 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js`, `backend/Datos.js` y `backend/Poblador.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits hasta que el usuario indique desplegar en Netlify; vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), escritura mapeada por encabezado, lectura dinámica cacheada de `directorio_hospital` (`obtenerDirectorioHospital`), seguimiento de rotaciones (`guardarProyectoRotacion`, `crearCarpetaProyectoRotacion`, `subirEvidenciaRotacion`, `eliminarEvidenciaRotacion`, `registrarCierreRotacion`) con cálculo automático de las 2 cédulas oficiales y sincronización a `Evaluaciones_trimestrales` (Expediente) y `Calificaciones`.
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Módulos activos `Inicio`, `Avisos`, `Clases`, `Guardias`, **`Rotaciones`** (3 tipos, matriz Mar–Feb, modal de seguimiento con fechas límite por rubro, selector dinámico del Directorio Hospitalario, oficios sobre Hoja Membretada ISSSTE 2026, Cédula Oficial interactiva de 2 páginas imprimible con X calificadas), `Solicitudes` y `Expedientes` (vinculado a Cédulas Oficiales de Rotaciones).
- **`frontend/sw.js` (`v13`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v13`, servidor local en `localhost:8080` sin consumir créditos de Netlify, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **45 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Fechas límite en los 4 rubros superiores de cada rotación:**
  - `1. Oficio / Solicitud`: mismo día de inicio (`fecha_inicio`) en intrahospitalarias, `-30 días` en externas, `-365 días` en internacionales; `2. Proyecto`: `+7 días` (1ª semana); `3. Drive y Evidencias`: `fecha_fin`; `4. Rúbrica y Cierre`: `fecha_fin + 5 días`, con alerta visual cuando vence pendiente.
- **Directorio hospitalario dinámico (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`):**
  - `obtenerDirectorioHospital()` lee en vivo la pestaña `Hospital` (cacheado 15 min) y lo expone en `obtenerTablero.directorio_hospital`.
  - En `openRotacionMd` se agregó selector rápido del Directorio que autocompleta nombre completo y puesto (`adscrito_puesto`); el oficio también resuelve automáticamente el `C.c.p.` del Coordinador de Enseñanza.
- **Oficio sobre Hoja Membretada ISSSTE 2026 (`frontend/assets/hoja-membretada-issste-2026.png`):**
  - Extraída de `Hoja_membretada_ISSSTE 2026.pdf` e integrada con el diseño institucional de `oficio rotación.pdf` (`HOSPITAL REGIONAL LEÓN`, `COORDINACIÓN DE CALIDAD`, `OFICIO No. HRL/D/DC/...`, `ASUNTO: Presentación Residentes`, `ATENTAMENTE`, `C.c.p.`) y los compromisos troncales.
- **Cédula Oficial interactiva de 2 páginas (`EVALUACIONES CALIDAD ROTACION.pdf`) + vínculo a Expedientes y Calificaciones:**
  - Google Sheets `Rotaciones!AC1:AF1` extendida con `adscrito_puesto, evaluacion_json, calif_cedula1, calif_cedula2`.
  - Evaluación interactiva en pestaña 4 (Página 1: 17 reactivos escala A–E; Página 2: 27 reactivos escala Excl–Susp) con botones de llenado rápido, cálculo automático e impresión oficial en 2 páginas con las `X` contestadas.
  - `registrarCierreRotacion` sincroniza automáticamente en `Evaluaciones_trimestrales` (visible en **Expedientes** con botón `🖨️ Cédula`) y en `Calificaciones` (`actividad: 'rotacion'`).
- **Verificación:** `node --check` OK en todos los JS, `FRONTEND_INLINE_SCRIPTS_OK: 1` y `node test/mock_backend.test.js` → **45/45** pruebas aprobadas (incluye Test 45 de directorio dinámico, cédulas oficiales y sincronización).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Directorio externo:** `DIRECTORIO_SHEET_ID = '10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc'` (pestaña `Hospital`); al ejecutarse en Apps Script por primera vez tras `clasp push`, autorizar el permiso de lectura de hojas si lo solicita.
- **Membrete anual:** Para cambiar la hoja membretada cada año, solo reemplazar `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** incluir siempre `[skip netlify]` en los commits.
- **Temas CSS (`light`/`gray`/`dark`) y escritura por nombre de encabezado:** mantener tokens CSS y `agregarFilaPorEncabezado` / `actualizar`. `sw.js` en `v13`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` (habilita `directorio_hospital`, evaluación interactiva y sincronización con `Evaluaciones_trimestrales` y `Calificaciones`) y probar en local con `probar-local.bat`.
- **Desplegar en Netlify** únicamente cuando el usuario lo indique (haciendo un commit sin `[skip netlify]`).
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` (ya alimentado por `Calificaciones` desde Rotaciones) y `Tesis`.
