# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **29 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js`, `backend/Datos.js` y `backend/appsscript.json` con el módulo Herramientas, `CORREO_PRUEBAS = ''` en modo producción y `Constancia de Inhabilitación` obligatoria en Expediente**).
> **Hosting de producción activo:** **GitHub Pages** (`https://calidadisssteleon.github.io/tablero/`, repo `Calidadisssteleon/tablero`) vía `.github/workflows/deploy-pages.yml` (publica `frontend/` automáticamente en cada push a `main` que modifique `frontend/`). Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) alojada en **GitHub Pages** (`https://calidadisssteleon.github.io/tablero/`, repo `Calidadisssteleon/tablero`) y conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive (con **Drive API v3** habilitada en `backend/appsscript.json`) y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`.github/workflows/deploy-pages.yml`**: Workflow de GitHub Actions que despliega `frontend/` automáticamente a GitHub Pages.
- **`backend/appsscript.json`**: Manifiesto V8 con servicio avanzado `Drive` `v3` (`enabledAdvancedServices`) necesario para subidas resumibles.
- **`backend/Code.js`**: API unificada en **modo producción (`CORREO_PRUEBAS = ''`)**, Expediente con `Constancia de Inhabilitación` obligatoria (`personales`), subida resumible por bloques a Drive y **módulo Herramientas** (7 acciones + paleta de colores institucionales por carpeta).
- **`backend/Datos.js` y `frontend/temario-original.js`**: Catálogos base sin `U_R1_JOSE` (33 rotaciones oficiales de los 5 residentes activos y 91 clases del POA).
- **`frontend/index.html`**: Todos los módulos activos (`Inicio`, `Avisos`, `Clases`, `Guardias`, `Rotaciones`, `Calificaciones`, `Tesis`, `Actividades`, **`Herramientas`**, `Solicitudes`, `Expedientes`), UI optimista (`optimisticSync`), temas `light`/`gray`/`dark` y navegación con `History API`.
- **`frontend/sw.js` (`v38`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v38`, servidor local `localhost:8080` y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **80 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Módulo Herramientas (`Recursos`, `Config`, `Permisos_rol`, `backend/Code.js`, `frontend/index.html`, `sw.js`):**
  - Biblioteca visual por carpetas navegables con **selector de color institucional** (6 tonos armonizados con Clases en `light`/`gray`/`dark`), Destacados, buscador global instantáneo, carga directa (≤8 MB) y resumible (>8 MB) a Drive (`Herramientas Calidad ISSSTE`), vista previa modal, copiar/compartir y difusión/navegación con `Avisos`.
- **Clases y UX general (`frontend/index.html`, `sw.js` `v38`):**
  - Agregado **buscador instantáneo de clases y bloques** (`clsQuery`, `#clsSearchInput`) sin pérdida de foco y con accesos directos a resultados en otras pestañas.
  - Creada página dedicada **Panorama del Temario y Proyección** (`vClasesPanorama`, accesible desde el botón *Panorama y proyección* en Clases para todos los roles): resumen ejecutivo con semáforo de factibilidad (`En tiempo` / `Ajustado` / `Riesgo`), avance real vs. tiempo del ciclo (línea dorada de hoy), comparativo por grado (`R1`/`R2`/`R3`), **calendario anual Mar–Feb por bloque** (`.rot-matrix`) con celdas brillantes por estado (concluido, en curso/mixto, programado, rezagado) y **detalle completo de clases debajo** filtrable al hacer clic en cualquier bloque o celda.
  - Agregado **indicador flotante persistente de subidas en segundo plano** (`#bgUploadDock`, `bgUploads`) para presentaciones (por bloques >8 MB y normales): muestra barra animada desde el inicio, bloque/MB/porcentaje en vivo aunque el usuario cambie de apartado, botón *Ver clase*, confirmación visual al terminar o error, y aviso al intentar cerrar la pestaña durante una carga activa.
  - Agregado **Tour en Vivo con Spotlight** (`#tourLayer`, `startLiveTour`, `maybeLaunchFirstTimeTutorial`): resalta con foco dorado pulsante los botones, íconos y secciones reales directamente en pantalla (con auto-scroll, apertura automática del menú lateral en móvil y filtrado inteligente según el rol). Se activa automáticamente solo la primera vez que entra cada usuario (`localStorage` por `id`) y puede reactivarse en cualquier momento con el botón **`Tutorial`** (`#btnOpenTutorial`) junto al tema visual para recorrer en vivo los controles del apartado actual o el recorrido general.
- **Pase a producción, limpieza de pruebas y Expediente (Google Sheets + código):**
  - Desactivado modo pruebas en `backend/Code.js` (`CORREO_PRUEBAS = ''`).
  - Limpiadas todas las pruebas en `Avisos` (36 filas), `Solicitudes`, `Eventos_coordinacion`, `Calificaciones`, `Evaluaciones_trimestrales`, `Proyectos`, `Expediente_documentos`, entregas/presentaciones de prueba en `Clases` (filas 2, 41, 46, 47) y cierres/evaluaciones de prueba en `Rotaciones` (`ROT09`, `ROT11`, `ROT16`, `ROT31`), conservando intactas las **91 clases y bloques del POA**, las **33 rotaciones oficiales** y las **195 guardias oficiales**.
  - Eliminados todos los registros de rotantes de prueba y del residente `Dr. José Antonio Ayala Uribe` (`U_R1_JOSE`) en `Rotaciones`, `backend/Datos.js` y `frontend/temario-original.js`; reasignadas todas sus clases (y las de prueba en R1) a **`Dr. Fernando Manuel Hernández Ortiz`** (`U_R1_FERNANDO`, 49 clases).
  - Agregada **`Constancia de Inhabilitación`** (`constancia_inhabilitacion`) como documento personal obligatorio en `CATALOGO_EXPEDIENTE` (`backend/Code.js`) y `CATALOGO_EXP_FALLBACK` (`frontend/index.html`), e incluidas las secciones **Personales** y **Formalización laboral y aptitud** (5 documentos) en el expediente de **Titular y Adjuntos**. `sw.js` en `v38`.
- **Verificación:** `node --check` en `backend/Code.js`, `backend/Datos.js`, `frontend/temario-original.js`, `frontend/sw.js`, `FRONTEND_INLINE_SCRIPTS_OK: 1` y `node test/mock_backend.test.js` (**80/80 OK**).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Hosting y repo oficiales:** `https://calidadisssteleon.github.io/tablero/` (`Calidadisssteleon/tablero`).
- **Modo producción activo:** `CORREO_PRUEBAS = ''` en `backend/Code.js`.
- **Carpeta raíz de Google Drive:** `CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'` (`Tablero de Control Residencia`). Subcarpetas activas: `Expedientes Residencia Calidad ISSSTE`, `Rotaciones y Proyectos Calidad ISSSTE`, `Clases y Presentaciones Calidad ISSSTE`, `Actividades Clases Calidad ISSSTE`, `Tesis Calidad ISSSTE`, `Actividades Coordinación Calidad ISSSTE` y **`Herramientas Calidad ISSSTE`**.
- **Expediente obligatorio:** Residentes 12 documentos (Acreditación 3, Académicos 4, Personales 4: `curp`, `rfc_csf`, `cv`, `constancia_inhabilitacion`, Laboral 1); Titular y Adjuntos 5 documentos (Personales 4 + Formalización laboral y aptitud 1) + Constancias opcionales.
- **Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v38`.**

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js`, `backend/Datos.js` y `backend/appsscript.json` en Apps Script.
- **Configurar `FCM_SERVICE_ACCOUNT`** en propiedades de Apps Script si se requiere activar notificaciones push nativas en dispositivos móviles.
