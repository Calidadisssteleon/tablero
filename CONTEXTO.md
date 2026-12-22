# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **22 de diciembre de 2026** (**requiere desplegar `backend/Code.js` y `backend/Datos.js` en Apps Script con `clasp` desde PC y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada tarea completa para actualizar Vercel; `backend/` requiere `clasp` manual en PC.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel/Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Datos.js`**: Catálogo oficial extraído de `PROGRAMA OPERATIVO FORMATO OFICIAL.docx` (`2026-2027`): `PROGRAMA_OPERATIVO_DATA` (**91 temas**: `49 R1`, `33 R2`, `9 R3` con `bloque`, `tema`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `coordinador`, `duracion_estimada`), `VACACIONES_OFICIALES_DATA` (12 periodos oficiales) y `ROTACIONES_OFICIALES_DATA` (38 rangos contiguos intrahospitalarios/externos listos para el futuro módulo de Rotaciones).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `COLUMNAS_EXTRA_CLASES` dinámicas (`modalidad`, `ciclo`, `bloque`, `orden`, `impartida`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `duracion_estimada`, `coordinador`), helpers de disponibilidad (`obtenerRotacionesEfectivas`, `obtenerVacacionesOficialesEfectivas`, `evaluarConflictosClase`), `obtenerTablero` (calcula `excede_proyeccion`, ordena por fecha o mes proyectado, omite falsos pendientes en clases sin fecha y expone `rotaciones`, `vacaciones_oficiales`, `ausencias_programadas`), `cargarProgramaOperativoOficial`, `cargarTemarioMasivo` (fecha opcional, mes/trimestre, `R1`/`R2`/`R3` en ponente, coordinador externo), `guardarClase` (`forzar_conflicto` + aviso urgente), `reordenarClases` (soporta fecha/mes opcional y candados), `crearSolicitud` (alerta de conflicto con clases) y `resolverIncidencia` (`CANDADO DE CLASE:` con `confirmar_conflicto_clase`).
- **`frontend/index.html`**: Interfaz completa (`Clases` con filtros por ciclo Mar–Feb, grado `R1`/`R2`/`R3`, trimestre `T1–T4` y agrupación por unidades/trimestre/fecha; badges de mes proyectado, `S/F`, `desfase` y candado; modal `openAddCls` con fecha opcional, mes proyectado, coordinador externo y panel live `#clsDispBox` de disponibilidad/excepción; `openReordenarClasesMd` con fecha/mes opcional y candado; `openUploadTemarioMd` con tarjeta `.po-card` de carga oficial en 1 clic + importador `.xlsx`/CSV actualizado; confirmación de `CANDADO DE CLASE:` en `approveR`).
- **`frontend/temario-original.js`**: Catálogo oficial actualizado (`porGrado` R1/R2/R3 + metadatos `programaOperativo` con docentes, colaboradores, clases, rotaciones y vacaciones).
- **`frontend/sw.js` (`v6`)**, **`frontend/manifest.webmanifest`**, **`vercel.json`**, **`netlify.toml`**: PWA offline/cache `tablero-calidad-v6` y push FCM `data`-only.
- **`test/mock_backend.test.js`**: Suite local de **35 pruebas unitarias** cargando `Datos.js`, `Poblador.js` y `Code.js`.

---

## 2. Cambios completados y probados en esta sesión
- **Análisis e integración del Programa Operativo Oficial (`2026-2027`):**
  - Extraídas y cargadas en `backend/Datos.js` y `frontend/temario-original.js` las **91 clases oficiales** (`49 R1` en 9 unidades, `33 R2` en 11 unidades, `9 R3` en 4 unidades), **12 periodos de vacaciones oficiales** y **38 rangos de rotaciones** (intrahospitalarias y externas).
  - Estructura **Unidad Didáctica (`bloque`) → Temario (clases)** con duración estimada `~1 semana` y **sin fecha fija obligatoria**; `obtenerTablero` calcula `excede_proyeccion` cuando una clase rebasa `mes_limite_unidad` y no dispara recordatorios prematuros `"Enviar presentación"` mientras `fecha === ''`.
  - **R2 y R3** distribuidos en los 12 meses / 4 trimestres (`T1–T4`, Mar–Feb) alineados a evaluaciones trimestrales, totalmente editables y re-definibles.
- **Carga oficial en 1 clic e importador flexible (`backend/Code.js`, `frontend/index.html`):**
  - Endpoint `cargarProgramaOperativoOficial` y tarjeta `.po-card` en `openUploadTemarioMd` (selección por grado y reemplazo opcional de pendientes `2026-2027`).
  - `TEMARIO_COLS` y `parsearFilasTemario` actualizados a `Unidad Didáctica · Temario · Fecha o Mes · Hora · Modalidad · Grado · Ponente · Coordinador · Observaciones` (compatible con el formato anterior, fechas opcionales, nombres de mes en español, `R1`/`R2`/`R3` en ponente y coordinadores externos).
- **Candados y avisos bidireccionales (`backend/Code.js`, `frontend/index.html`):**
  - Bloqueo automático al programar/reordenar clases cuando hay **rotación externa**, **vacaciones oficiales** o **solicitud aprobada** (con opción de excepción de coordinación `forzar_conflicto` + aviso urgente), más advertencias por solicitudes pendientes, asesor ausente, disponibilidad de compañeros R2/R3 y exceso sobre proyección de unidad.
  - En `Solicitudes`, `crearSolicitud` avisa conflicto con clases programadas y `resolverIncidencia` bloquea aprobar con `CANDADO DE CLASE:` hasta que coordinación confirme con `confirmar_conflicto_clase: true` (emite aviso urgente de reprogramación).
- **Service Worker (`frontend/sw.js`):** Caché actualizado a `tablero-calidad-v6`.
- **Verificación:** `node --check` OK en `backend/Datos.js`, `backend/Code.js`, `frontend/temario-original.js` y `frontend/sw.js`; validación `vm.Script` de `<script>` inline en `frontend/index.html` (`FRONTEND_INLINE_SCRIPTS_OK: 1`); `node test/mock_backend.test.js` (**35/35 OK**, incluyendo nuevas pruebas 32–35).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Ciclos y trimestres de residencia:** Mar–Feb (`month >= 3` → `Y-(Y+1)`, `month <= 2` → `(Y-1)-Y`); `T1` Mar–May, `T2` Jun–Ago, `T3` Sep–Nov, `T4` Dic–Feb.
- **Columnas dinámicas en `Clases`:** `asegurarColumnasHoja` agrega `modalidad`, `ciclo`, `bloque`, `orden`, `impartida`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `duracion_estimada`, `coordinador` sin romper filas existentes.
- **Cruce de rotaciones/vacaciones:** Se resuelve por `id_usuario` **o** nombre normalizado de residente para funcionar en producción y pruebas aunque cambien los IDs.
- **Privacidad en `obtenerTablero`:** `ausencias_programadas` nunca expone el `motivo` privado de solicitudes a otros usuarios.
- **CORS / Secretos / PWA:** `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'`; `FCM_SERVICE_ACCOUNT` solo en Script Properties (nunca en el repo); `sw.js` en `v6`.
- **Despliegue backend (PC):** `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke` (sube `backend/Code.js` y `backend/Datos.js`).

---

## 4. Siguientes pasos pendientes
- **Desplegar `backend/Code.js` y `backend/Datos.js` en Apps Script (`clasp` desde PC)** para habilitar en producción `cargarProgramaOperativoOficial`, candados bidireccionales y columnas de proyección/trimestre.
- **Fase 2 — Apartado de Rotaciones:** Construir la vista/módulo de Rotaciones reutilizando `ROTACIONES_OFICIALES_DATA` y `VACACIONES_OFICIALES_DATA` (intrahospitalarias, externas y vacaciones por residente), permitiendo editar/agregar rotaciones desde la hoja `'Rotaciones'`.
- **Cargar el Programa Operativo Oficial 2026–2027** desde `Clases → Cargar temario → Cargar Programa Oficial` (una vez desplegado `backend/`).
- **Configurar `FCM_SERVICE_ACCOUNT` y probar Push** en dispositivos móviles; vaciar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` y `Tesis`.
