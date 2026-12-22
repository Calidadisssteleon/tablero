# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **22 de diciembre de 2026** (**requiere desplegar `backend/Code.js` y `backend/Datos.js` en Apps Script con `clasp` desde PC y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada tarea completa para actualizar Vercel; `backend/` requiere `clasp` manual en PC.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel/Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Datos.js`**: Catálogo oficial extraído de `PROGRAMA OPERATIVO FORMATO OFICIAL.docx` (`2026-2027`): `PROGRAMA_OPERATIVO_DATA` (**91 temas**: `49 R1`, `33 R2`, `9 R3` con `bloque`, `tema`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `coordinador`, `duracion_estimada`), `VACACIONES_OFICIALES_DATA` (12 periodos oficiales) y `ROTACIONES_OFICIALES_DATA` (38 rangos contiguos intrahospitalarios/externos listos para el futuro módulo de Rotaciones).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `COLUMNAS_EXTRA_CLASES` dinámicas (`modalidad`, `ciclo`, `bloque`, `orden`, `impartida`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `duracion_estimada`, `coordinador`), helpers de disponibilidad (`obtenerRotacionesEfectivas`, `obtenerVacacionesOficialesEfectivas`, `evaluarConflictosClase`), asignación jerárquica automática (`construirMapaTurnosRevision`, `usuarioEnRotacionExternaMes`, `asignarPonenteYAsesorPorJerarquia`), `obtenerTablero`, `cargarProgramaOperativoOficial` (asigna ponentes y asesores por jerarquía del tablero evitando rotaciones externas, soporta `reemplazar_todas_ciclo` y `marcar_pasadas_concluidas`), `sincronizarConcluidasPasadas`, `cargarTemarioMasivo`, `guardarClase`, `reordenarClases`, `crearSolicitud` y `resolverIncidencia` (`CANDADO DE CLASE:`).
- **`frontend/index.html`**: Interfaz completa (`Clases` con filtros por ciclo Mar–Feb, grado `R1`/`R2`/`R3`, trimestre `T1–T4` y agrupación por unidades/cronológico; pestañas con conteo `Próximas` vs `Concluidas` incluyendo clases pasadas + `#btnCerrarPasadas`; etiquetas `Asesor:` y nota de jerarquía `R1→R2/R3 · R2→R3 · R3→Adjunto/Titular`; banner `#btnQuickSyncPO`; `openAddCls` con `#clsDispBox`; `openReordenarClasesMd`; `openUploadTemarioMd`; confirmación de `CANDADO DE CLASE:`).
- **`frontend/temario-original.js`**: Catálogo oficial actualizado (`porGrado` R1/R2/R3 + metadatos `programaOperativo` con docentes, colaboradores, clases, rotaciones y vacaciones).
- **`frontend/sw.js` (`v8`)**, **`frontend/manifest.webmanifest`**, **`vercel.json`**, **`netlify.toml`**: PWA offline/cache `tablero-calidad-v8` y push FCM `data`-only.
- **`desplegar-backend.bat`**: Script de Windows en la raíz del repo para ejecutar con doble clic `git pull origin main`, `clasp.cmd push -f` y `clasp.cmd deploy` en la implementación activa.
- **`test/mock_backend.test.js`**: Suite local de **36 pruebas unitarias** cargando `Datos.js`, `Poblador.js` y `Code.js`.

---

## 2. Cambios completados y probados en esta sesión
- **Jerarquía real de ponentes y asesores (`backend/Code.js`, `frontend/index.html`, Google Sheet `Clases`):**
  - Reemplazada la asignación de coordinadores externos del Word por [`asignarPonenteYAsesorPorJerarquia`](file:///home/antigravity/dave90ia/Tablero-Especialidad-Calidad/backend/Code.js) usando los usuarios activos reales de `Usuarios` y `Turnos_revision`: **R1** (expone R1 · asesora R2/R3), **R2** (expone R2 · asesora R3), **R3** (expone R3 · asesora Adjunto/Titular), evitando asignar residentes en rotación externa de mes completo.
  - **Base de datos actualizada en vivo (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`, hoja `Clases`):** actualizadas las **91 filas oficiales** (`F2:G92`, `K2:K92`, `Y2:Y92`) con `id_expone` e `id_revisor` reales según la jerarquía y limpiado el campo `coordinador` externo.
  - Etiquetas en `frontend/index.html` ajustadas a `Asesor:` con nota de jerarquía; `frontend/sw.js` actualizado a `tablero-calidad-v8`.
  - Agregado `desplegar-backend.bat` en la raíz para desplegar `backend/` en Windows con doble clic.
- **Verificación:** `node --check` OK en los 4 archivos `.js`, validación `vm.Script` de `frontend/index.html` (`FRONTEND_INLINE_SCRIPTS_OK: 1`), lectura de verificación en Google Sheets y `node test/mock_backend.test.js` (**36/36 OK**).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Jerarquía de asesorías (`Turnos_revision`):** `R1` → `R2 y R3`; `R2` → `R3`; `R3` → `Adjunto / Titular` (`U_ADJUNTO_DAVID`, `U_ADJUNTO_GABRIELA`, `U_TITULAR_MARIANA`).
- **Ciclos y trimestres de residencia:** Mar–Feb (`month >= 3` → `Y-(Y+1)`, `month <= 2` → `(Y-1)-Y`); `T1` Mar–May, `T2` Jun–Ago, `T3` Sep–Nov, `T4` Dic–Feb.
- **Columnas dinámicas en `Clases`:** `asegurarColumnasHoja` agrega `modalidad`, `ciclo`, `bloque`, `orden`, `impartida`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `duracion_estimada`, `coordinador`.
- **Cruce de rotaciones/vacaciones:** Se resuelve por `id_usuario` o nombre normalizado; `ausencias_programadas` nunca expone `motivo` privado.
- **CORS / Secretos / PWA:** `POST` `text/plain;charset=utf-8` + `redirect: 'follow'`; `FCM_SERVICE_ACCOUNT` solo en Script Properties; `sw.js` en `v8`.
- **Despliegue backend (PC):** `git pull origin main`, `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Desplegar `backend/Code.js` en Apps Script (`clasp` desde PC)** para que futuras cargas oficiales usen la asignación jerárquica automática (la hoja `Clases` actual ya quedó actualizada directamente en Google Sheets).
- **Fase 2 — Apartado de Rotaciones:** Construir la vista/módulo de Rotaciones reutilizando `ROTACIONES_OFICIALES_DATA` y `VACACIONES_OFICIALES_DATA` (y poblar la pestaña `Rotaciones` en Google Sheets).
- **Configurar `FCM_SERVICE_ACCOUNT` y probar Push** en dispositivos móviles; vaciar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` y `Tesis`.
