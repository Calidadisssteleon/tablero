# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **22 de diciembre de 2026** (**requiere desplegar `backend/Code.js` y `backend/Datos.js` en Apps Script con `clasp` desde PC y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada tarea completa para actualizar Vercel; `backend/` requiere `clasp` manual en PC.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel/Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Datos.js`**: Catálogo oficial extraído de `PROGRAMA OPERATIVO FORMATO OFICIAL.docx` (`2026-2027`): `PROGRAMA_OPERATIVO_DATA` (**91 temas**: `49 R1`, `33 R2`, `9 R3` con `bloque`, `tema`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `coordinador`, `duracion_estimada`), `VACACIONES_OFICIALES_DATA` (12 periodos oficiales) y `ROTACIONES_OFICIALES_DATA` (38 rangos contiguos intrahospitalarios/externos listos para el futuro módulo de Rotaciones).
- **`backend/Code.js`** y **`backend/Poblador.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `COLUMNAS_EXTRA_CLASES` dinámicas, **todas las escrituras en `Clases` mapeadas por nombre de encabezado (`h.map(...)`)** en `guardarClase`, `cargarTemarioMasivo`, `reordenarClases` y `poblarDatosReales` (independiente del orden de columnas), helpers de disponibilidad (`obtenerRotacionesEfectivas`, `obtenerVacacionesOficialesEfectivas`, `evaluarConflictosClase`), asignación jerárquica automática (`construirMapaTurnosRevision`, `asignarPonenteYAsesorPorJerarquia`), `cargarProgramaOperativoOficial`, `sincronizarConcluidasPasadas`, `crearSolicitud` y `resolverIncidencia` (`CANDADO DE CLASE:`).
- **`frontend/index.html`**: Interfaz completa (`Clases` con filtros Mar–Feb, grado, trimestre y agrupación por unidad/cronológico; `Próximas` vs `Concluidas` con pasadas + `#btnCerrarPasadas`; plantilla Excel/CSV alineada `Bloque (Unidad Didáctica), Tema, Grado, Fecha o Mes, Hora, Modalidad, Ponente, Asesor, Observaciones`; etiquetas `Asesor:` y nota de jerarquía; `openAddCls` con `#clsDispBox`; `openReordenarClasesMd`; `openUploadTemarioMd`).
- **`frontend/temario-original.js`**: Catálogo oficial actualizado (`porGrado` R1/R2/R3 + metadatos `programaOperativo`).
- **`frontend/sw.js` (`v10`)**, **`frontend/manifest.webmanifest`**, **`vercel.json`**, **`netlify.toml`**: PWA offline/cache `tablero-calidad-v10` y push FCM `data`-only.
- **`desplegar-backend.bat`**: Script de Windows en la raíz para ejecutar con doble clic `git pull origin main`, `clasp.cmd push -f` y `clasp.cmd deploy`.
- **`test/mock_backend.test.js`**: Suite local de **36 pruebas unitarias** cargando `Datos.js`, `Poblador.js` y `Code.js`.

---

## 2. Cambios completados y probados en esta sesión
- **Homologación de contraste en los 3 temas (claro, gris y oscuro) en `frontend/index.html` (`sw.js` `v10`):**
  - Corregida la especificidad de `.cl-row .dt-box.proy b` (mes proyectado `DIC`/`ENE` ahora usa `var(--title)` legible en modo claro, gris y oscuro).
  - Homologados `.disp-box`, `.disp-item-lock`, `.disp-item-warn`, `.disp-chip` (`in`/`out`/`vac`), `.po-card`, `#wrapForzarConflicto`, `#reordForzarConf` y banners de `vClases` con tokens semánticos del sistema de temas (`--ok`/`--ok-bg`, `--warn`/`--warn-bg`, `--bad`/`--bad-bg`, `--title`, `--ink`, `--line`), eliminando colores hex fijos y variables indefinidas.
- **Alineación integral de columnas `bloque` / `tema` (previo en esta sesión):**
  - Hoja **`Clases`** reordenada en vivo (`A1:Y92`, `bloque` en Columna B junto a `tema` en Columna C) con las 91 clases oficiales y jerarquía real de ponentes/asesores; `guardarClase` y `poblarDatosReales` escriben por nombre de encabezado (`h.map(...)`).
- **Verificación:** `node --check frontend/sw.js`, `FRONTEND_INLINE_SCRIPTS_OK: 1` (y suite completa `36/36` vigente).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Temas CSS (`light` / `gray` / `dark`):** Usar siempre tokens del tema (`--title`, `--ink`, `--mut`, `--line`, `--chip`, `--ok`/`--ok-bg`, `--warn`/`--warn-bg`, `--bad`/`--bad-bg`, `--gold-lt`), nunca colores hex oscuros fijos en textos/fondos.
- **Escritura por encabezado en `Clases`:** Nunca usar `appendRow([...])` posicional en `Clases`; mapear siempre contra los encabezados `h` devueltos por `asegurarColumnasHoja('Clases', COLUMNAS_EXTRA_CLASES)`.
- **Jerarquía de asesorías (`Turnos_revision`):** `R1` → `R2 y R3`; `R2` → `R3`; `R3` → `Adjunto / Titular`.
- **Ciclos y trimestres:** Mar–Feb (`T1` Mar–May, `T2` Jun–Ago, `T3` Sep–Nov, `T4` Dic–Feb).
- **CORS / Secretos / PWA:** `POST` `text/plain;charset=utf-8` + `redirect: 'follow'`; `FCM_SERVICE_ACCOUNT` solo en Script Properties; `sw.js` en `v10`.
- **Despliegue backend (PC):** Doble clic en `desplegar-backend.bat`.

---

## 4. Siguientes pasos pendientes
- **Desplegar `backend/Code.js` y `backend/Poblador.js` en Apps Script** con doble clic en `desplegar-backend.bat` desde tu PC (imprescindible antes de crear nuevas clases con `+ Agregar clase` para usar la escritura por encabezado con `bloque` en Columna B).
- **Fase 2 — Apartado de Rotaciones:** Construir la vista/módulo de Rotaciones reutilizando `ROTACIONES_OFICIALES_DATA` y `VACACIONES_OFICIALES_DATA` y poblar la pestaña `Rotaciones` en Google Sheets.
- **Configurar `FCM_SERVICE_ACCOUNT` y probar Push**; vaciar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` y `Tesis`.
