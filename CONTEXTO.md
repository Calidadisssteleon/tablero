# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **27 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar el módulo de Tesis, Calificaciones y Actividad de la clase en `backend/Code.js`, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** usar `[skip netlify]` en commits intermedios; desplegar en Netlify solo cuando el usuario lo indique. Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Code.js`**: API unificada con escritura en bloque mapeada por encabezado, caché de lectura por petición, rotaciones, Calificaciones, Actividad de la clase y **Tesis de Titulación** (`guardarTesis`, `crearCarpetaTesis`, `subirDocumentoTesis`, `eliminarDocumentoTesis`, `revisarElementoTesis`, carpeta Drive `Tesis Calidad ISSSTE`).
- **`frontend/index.html` y `frontend/assets/hoja-membretada-issste-2026.png`**: Todos los módulos activos (`Inicio`, `Avisos`, `Clases`, `Guardias`, `Rotaciones`, `Calificaciones`, **`Tesis` / `Mi Tesis`**, `Solicitudes`, `Expedientes`; menú sin "Próximamente"), UI optimista (`optimisticSync` + `#syncPill`), caché SWR (`t_dash_cache_v1`) y navegación paso a paso (`History API`).
- **`frontend/sw.js` (`v22`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v22`, servidor local `localhost:8080`, y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **63 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Google Sheets en vivo (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`):**
  - Validación estricta `Tesis!D2:D1000` (`fase`) actualizada a las **7 fases normativas**: `elección de tema`, `protocolo`, `comités CI/CEI`, `recolección y análisis`, `redacción`, `antiplagio y votos`, `lista para defensa / titulada`.
  - `Permisos_rol!F10` (`Tesis` · `R1`) habilitado con `vce` (acceso a `R1`, `R2`, `R3`, `titular` y `adjunto`; `rotante` excluido).
- **Módulo de Tesis (`backend/Code.js`, `frontend/index.html`, `frontend/sw.js` `v22`):**
  - **3 frentes normativos (NOM-001 / NOM-012 / NOM-004):** Datos generales/modalidad (tradicional o artículo científico 1er autor), diseño/guía de reporte (`SQUIRE 2.0`, `STROBE`, etc.), Director/Asesor; **Frente 1** con candado ético obligatorio previo a recolección (CI, CEI, Bioseguridad condicional, riesgo Art. 17, consentimiento/dispensa, checklist + declaratoria NOM-004) y antiplagio (`≤ 20%` configurable solo por coordinación, bloquea votos/defensa); **Frente 2** (protocolo, 10 secciones con `hipotesis_no_aplica` en s4, manuscrito final y avances opcionales múltiples); **Frente 3** (cartas de liberación, votos, créditos, defensa y `acta_examen_grado` para estatus `Titulada`).
  - **Drive centralizado (`Tesis Calidad ISSSTE / <Grado> - <Residente>` bajo `obtenerCarpetaRaizTablero()`):** subida única por requisito (bloquea reemplazo hasta eliminar y enviar a papelera), `Abrir ↗` y `📁 Carpeta Drive ↗`.
  - **Avance real (`avance_pct`), revisión docente/asesor y vistas diferenciadas:** sin inflación por cambio de fase; semáforo normativo; avisos automáticos `modulo: 'tesis'`; tablero general filtrable con KPIs y modal `md-xl` para coordinación + vista privada **"Mi Tesis"** para residentes (temas `light`/`gray`/`dark` y `sw.js` `v22`).
- **Verificación:** `node --check` OK en `backend/Code.js`, `frontend/sw.js`, `test/mock_backend.test.js` y `<script>` de `frontend/index.html`; `node test/mock_backend.test.js` → **63/63** pruebas aprobadas (incl. #58–#63 de Tesis).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Carpeta raíz de Google Drive:** `CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'` (`Tablero de Control Residencia`). Subcarpetas activas: `Expedientes Residencia Calidad ISSSTE`, `Rotaciones y Proyectos Calidad ISSSTE`, `Clases y Presentaciones Calidad ISSSTE`, `Actividades Clases Calidad ISSSTE` y `Tesis Calidad ISSSTE`.
- **Candados y persistencia en `Tesis`:** escritura mapeada por encabezado (`actualizar` / `agregarFilaPorEncabezado`) con `tesis_json` para los 3 frentes, documentos y revisiones; `rotante` bloqueado en backend, frontend y `Permisos_rol`.
- **Hoja membretada dinámica:** `Config` (`membrete_oficio_drive_id`, `membrete_oficio_url`, `membrete_oficio_anio`) con respaldo a `frontend/assets/hoja-membretada-issste-2026.png`.
- **No desplegar en Netlify hasta aviso del usuario:** usar `[skip netlify]` en commits intermedios. Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v22`.

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` (Tesis + Calificaciones + Actividad de la clase) en Apps Script.
- **Probar en local con `probar-local.bat`** e indicar cuándo retirar `[skip netlify]` para desplegar en producción.
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción.

