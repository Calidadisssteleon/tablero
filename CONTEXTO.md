# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **29 de diciembre de 2026** (**requiere ejecutar `desplegar-backend.bat` en PC con `clasp` para publicar `backend/Code.js` y `backend/appsscript.json` con Drive API v3 habilitada + nuevo módulo Herramientas, y configurar `FCM_SERVICE_ACCOUNT`**).
> **Hosting de producción activo:** **GitHub Pages** (`https://calidadisssteleon.github.io/tablero/`, repo `Calidadisssteleon/tablero`) vía `.github/workflows/deploy-pages.yml` (publica `frontend/` automáticamente en cada push a `main` que modifique `frontend/`). Vista previa local en PC con `probar-local.bat`.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step) alojada en **GitHub Pages** (`https://calidadisssteleon.github.io/tablero/`, repo `Calidadisssteleon/tablero`) y conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Directorio Hospitalario externo (`10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc`), Google Drive (con **Drive API v3** habilitada en `backend/appsscript.json`) y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`.github/workflows/deploy-pages.yml`**: Workflow de GitHub Actions que despliega `frontend/` automáticamente a GitHub Pages.
- **`backend/appsscript.json`**: Manifiesto V8 con servicio avanzado `Drive` `v3` (`enabledAdvancedServices`) necesario para subidas resumibles.
- **`backend/Code.js`**: API unificada mapeada por encabezado con caché por petición, rotaciones, Calificaciones, Actividad de la clase, Tesis de Titulación, Actividades de la Coordinación, subida resumible por bloques a Drive (`iniciarSubidaPresentacionDrive`, `subirBloqueDrive`) y **módulo Herramientas** (`guardarCarpetaHerramienta`, `eliminarCarpetaHerramienta`, `habilitarCarpetaDriveHerramienta`, `guardarRecursoHerramienta`, `iniciarSubidaHerramientaDrive`, `eliminarRecursoHerramienta`, `difundirHerramientaEnAvisos`).
- **`frontend/index.html`**: Módulos activos (`Inicio`, `Avisos`, `Clases` con subida por bloques y visor embebido `toEmbedUrl`, `Guardias`, `Rotaciones`, `Calificaciones`, `Tesis`, `Actividades`, **`Herramientas`**, `Solicitudes`, `Expedientes`), UI optimista (`optimisticSync`), caché SWR (`t_dash_cache_v1`), temas `light`/`gray`/`dark` y navegación paso a paso con `History API`.
- **`frontend/sw.js` (`v30`)**, **`probar-local.bat`**, **`desplegar-backend.bat`**: PWA offline/cache `tablero-calidad-v30`, servidor local `localhost:8080` y despliegue `clasp`.
- **`test/mock_backend.test.js`**: Suite local de **79 pruebas unitarias**.

---

## 2. Cambios completados y probados en esta sesión
- **Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`):**
  - Ampliada hoja `Recursos` con encabezados `F`–`P` (`carpeta_id`, `descripcion`, `etiquetas`, `destacado`, `origen`, `formato`, `drive_file_id`, `nombre_archivo`, `subido_por`, `subido_por_nombre`, `actualizado_en`), formato de encabezado alineado y validaciones estrictas actualizadas en `tipo` (`norma,formato,guía,reglamento,manual,infografía,enlace,libro,minuta,otro`) y `grado_destino` (`todos,R1,R2,R3,rotante,coordinacion`).
  - Agregado parámetro `herramientas_carpetas_json` en `Config` con las 6 carpetas iniciales (`issste`, `residencia`, `same`, `normas`, `formatos`, `enlaces`, cada una con color institucional asignado) y fila `Herramientas` en `Permisos_rol` (`VCEA` coordinación, `Vce` `R1`–`R3`, `V` rotantes).
- **Backend del módulo Herramientas (`backend/Code.js`):**
  - Añadidos `CARPETA_DRIVE_HERRAMIENTAS = 'Herramientas Calidad ISSSTE'`, `'herramientas'` en `MODULOS_AVISO`, 7 acciones en `doPost`, paleta institucional `COLORES_HERRAMIENTA` (`cl0`, `cl1`, `cl2`, `cl3`, `ok`, `bad`) persistida por carpeta, enriquecimiento/filtrado por visibilidad en `obtenerTablero` (`recursos` + `herramientas_carpetas`), subida directa y resumible reutilizando `subirBloqueDrive`, envío a papelera de Drive al eliminar/reemplazar archivos y difusión en `Avisos`.
- **Frontend y PWA (`frontend/index.html`, `frontend/sw.js` `v30`):**
  - Integrado **Herramientas** en menú lateral, `TITLES`, `renderApp`, `AV_MODS`, `openAvisoRef` e `History API` (vistas y modales).
  - Tarjetas de carpetas navegables con migas de pan, **selector de color institucional por apartado** (6 tonos armonizados con Clases en `light`/`gray`/`dark`), sección **Destacados / Acceso rápido**, buscador global instantáneo sin pérdida de foco, filtros/ordenamiento, carga de archivos (directa ≤8 MB y por bloques >8 MB con `#herrUploadProg`) o enlaces externos, vista previa modal (`toEmbedUrl` / imagen) y copiar/compartir (Web Share API + respaldo WhatsApp).
- **Verificación:** `node --check backend/Code.js`, `node --check frontend/sw.js`, `FRONTEND_INLINE_SCRIPTS_OK: 1` y `node test/mock_backend.test.js` (**79/79 OK**, pruebas 73–79 nuevas para Herramientas).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec`.
- **Hosting y repo oficiales:** `https://calidadisssteleon.github.io/tablero/` (`Calidadisssteleon/tablero`).
- **Visor embebido (`toEmbedUrl`):** Canva requiere `/view?embed`; `.pptx` de Drive abiertos en Slides (`rtpof=true`/`sd=true`) van a `drive.google.com/file/d/<id>/preview`.
- **Subida resumible Drive v3:** `chunk_size = 4194304` (4 MB); `subirBloqueDrive` no usa `conBloqueo` y se comparte entre Clases y Herramientas. Mantener `Drive` `v3` en `backend/appsscript.json`.
- **Carpeta raíz de Google Drive:** `CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK'` (`Tablero de Control Residencia`). Subcarpetas activas: `Expedientes Residencia Calidad ISSSTE`, `Rotaciones y Proyectos Calidad ISSSTE`, `Clases y Presentaciones Calidad ISSSTE`, `Actividades Clases Calidad ISSSTE`, `Tesis Calidad ISSSTE`, `Actividades Coordinación Calidad ISSSTE` y **`Herramientas Calidad ISSSTE`**. Las carpetas/archivos base existentes (`Formatos`, `Reglamento y Lineamientos`, accesos directos) no se movieron ni reubicaron.
- **Permisos de `Herramientas`:** Titular/Adjuntos gestión completa (incluye carpetas, colores/íconos, destacados, visibilidad `coordinacion` y difusión en Avisos); `R1`–`R3` pueden consultar, subir y editar/eliminar únicamente sus propios registros (`subido_por === id_usuario`); `rotante` solo consulta/comparte.
- **Registros protegidos en `Calificaciones`:** `KROT-*` y `KACT-*`. **Temas CSS (`light`/`gray`/`dark`) y `sw.js` en `v30`.**

---

## 4. Siguientes pasos pendientes
- **Ejecutar `desplegar-backend.bat` en PC (`clasp`)** para publicar `backend/Code.js` y `backend/appsscript.json` (Drive API v3, subida resumible y módulo **Herramientas**) en Apps Script.
- **Probar en producción** el módulo Herramientas (creación automática de subcarpetas en Drive, subida directa y por bloques >8 MB, vista previa y difusión en Avisos) y el `.pptx` pesado de Clases tras desplegar backend.
- **Configurar `FCM_SERVICE_ACCOUNT` y vaciar `CORREO_PRUEBAS` (`''`)** al pasar a producción definitiva.
