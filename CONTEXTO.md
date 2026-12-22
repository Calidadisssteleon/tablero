# CONTEXTO.md — Tablero de Control de Residencia (Calidad de la Atención Clínica · ISSSTE León)

> Documento de traspaso vigente al **22 de diciembre de 2026** (**requiere desplegar `backend/Code.js` y `backend/Datos.js` en Apps Script con `clasp` desde PC y configurar `FCM_SERVICE_ACCOUNT`**).
> **Preferencia de flujo:** hacer `commit` y `push` a `main` al terminar cada tarea completa para actualizar Vercel; `backend/` requiere `clasp` manual en PC.

---

## 1. Estado actual y archivos clave
- **Arquitectura:** PWA estática Vanilla HTML5/CSS3/JS (`frontend/`, sin build step, desplegable en Vercel/Netlify) conectada por `POST` (`text/plain;charset=utf-8`, `redirect: 'follow'`) a Google Apps Script V8 (`backend/`) sobre Google Sheets (`1w-Hb1Qfqntd9Tgu5xsEgFXg3rG9RzVP_FQQSXyId8mA`), Google Drive y Firebase Cloud Messaging HTTP v1 (`tablero-calidad-issste`).
- **`backend/Datos.js`**: Catálogo oficial extraído de `PROGRAMA OPERATIVO FORMATO OFICIAL.docx` (`2026-2027`): `PROGRAMA_OPERATIVO_DATA` (**91 temas**: `49 R1`, `33 R2`, `9 R3` con `bloque`, `tema`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `coordinador`, `duracion_estimada`), `VACACIONES_OFICIALES_DATA` (12 periodos oficiales) y `ROTACIONES_OFICIALES_DATA` (38 rangos contiguos intrahospitalarios/externos listos para el futuro módulo de Rotaciones).
- **`backend/Code.js`**: API unificada (`doGet`, `doPost`), auth/sesiones/recuperación, `COLUMNAS_EXTRA_CLASES` dinámicas (`modalidad`, `ciclo`, `bloque`, `orden`, `impartida`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `duracion_estimada`, `coordinador`), helpers de disponibilidad (`obtenerRotacionesEfectivas`, `obtenerVacacionesOficialesEfectivas`, `evaluarConflictosClase`), `obtenerTablero` (calcula `excede_proyeccion`, ordena por fecha o mes proyectado, omite falsos pendientes en clases sin fecha y expone `rotaciones`, `vacaciones_oficiales`, `ausencias_programadas`), `cargarProgramaOperativoOficial` (soporta `reemplazar_todas_ciclo` y `marcar_pasadas_concluidas`), `sincronizarConcluidasPasadas`, `cargarTemarioMasivo` (fecha opcional, mes/trimestre, `R1`/`R2`/`R3` en ponente, coordinador externo), `guardarClase` (`forzar_conflicto` + aviso urgente), `reordenarClases` (fecha/mes opcional y candados), `crearSolicitud` y `resolverIncidencia` (`CANDADO DE CLASE:`).
- **`frontend/index.html`**: Interfaz completa (`Clases` con filtros por ciclo Mar–Feb, grado `R1`/`R2`/`R3`, trimestre `T1–T4` y agrupación por unidades/cronológico; pestañas con conteo `Próximas` vs `Concluidas` incluyendo clases de fechas/meses pasados con etiqueta `Pasada · por cerrar` y botón `#btnCerrarPasadas`; banner `#btnQuickSyncPO` cuando detecta clases legadas sin Unidad Didáctica; modal `openAddCls` con panel live `#clsDispBox`; `openReordenarClasesMd`; `openUploadTemarioMd` con `.po-card` para reemplazo total + pasadas concluidas; confirmación de `CANDADO DE CLASE:` en `approveR`).
- **`frontend/temario-original.js`**: Catálogo oficial actualizado (`porGrado` R1/R2/R3 + metadatos `programaOperativo` con docentes, colaboradores, clases, rotaciones y vacaciones).
- **`frontend/sw.js` (`v7`)**, **`frontend/manifest.webmanifest`**, **`vercel.json`**, **`netlify.toml`**: PWA offline/cache `tablero-calidad-v7` y push FCM `data`-only.
- **`test/mock_backend.test.js`**: Suite local de **36 pruebas unitarias** cargando `Datos.js`, `Poblador.js` y `Code.js`.

---

## 2. Cambios completados y probados en esta sesión
- **Sincronización limpia con el Programa Operativo Oficial (`2026-2027`) y manejo de pasadas en `Concluidas`:**
  - `cargarTemarioMasivo` y `cargarProgramaOperativoOficial` (`backend/Code.js`) ahora soportan `reemplazar_todas_ciclo: true` (elimina el listado anterior no oficial incluyendo filas `concluida` legadas) y `marcar_pasadas_concluidas: true` (marca automáticamente `concluida` toda clase cuyo `mes_proyectado` ya pasó).
  - Nuevo endpoint `sincronizarConcluidasPasadas` (`backend/Code.js`) para cerrar en 1 clic todas las clases de fechas o meses vencidos en un ciclo/grado.
  - En `vClases()` (`frontend/index.html`): `esClasePasada` separa las clases vencidas de `Próximas` y las muestra en `Concluidas` (con conteo en pestañas, insignia `Pasada · por cerrar` y botón `#btnCerrarPasadas` para coordinación). Además, si la hoja `Clases` aún tiene filas sin Unidad Didáctica oficial, muestra el banner `#btnQuickSyncPO` para sincronizar las 91 clases oficiales en 1 clic.
  - Actualizada la tarjeta `.po-card` en `openUploadTemarioMd` con checkboxes por defecto para reemplazo total y cierre automático de meses pasados; `frontend/sw.js` actualizado a `tablero-calidad-v7`.
- **Verificación:** `node --check` OK en `backend/Datos.js`, `backend/Code.js`, `frontend/temario-original.js` y `frontend/sw.js`; validación `vm.Script` de `<script>` inline en `frontend/index.html` (`FRONTEND_INLINE_SCRIPTS_OK: 1`); `node test/mock_backend.test.js` (**36/36 OK**, incluyendo nueva prueba 36).

---

## 3. Decisiones técnicas, configuraciones o dependencias críticas que no se deben romper
- **Endpoint activo Apps Script:** `https://script.google.com/macros/s/AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke/exec` (Deployment ID: `AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`).
- **Ciclos y trimestres de residencia:** Mar–Feb (`month >= 3` → `Y-(Y+1)`, `month <= 2` → `(Y-1)-Y`); `T1` Mar–May, `T2` Jun–Ago, `T3` Sep–Nov, `T4` Dic–Feb.
- **Columnas dinámicas en `Clases`:** `asegurarColumnasHoja` agrega `modalidad`, `ciclo`, `bloque`, `orden`, `impartida`, `mes_proyectado`, `mes_limite_unidad`, `trimestre`, `duracion_estimada`, `coordinador` sin romper filas existentes.
- **Cruce de rotaciones/vacaciones:** Se resuelve por `id_usuario` **o** nombre normalizado de residente para funcionar en producción y pruebas aunque cambien los IDs.
- **Privacidad en `obtenerTablero`:** `ausencias_programadas` nunca expone el `motivo` privado de solicitudes a otros usuarios.
- **CORS / Secretos / PWA:** `POST` con `Content-Type: text/plain;charset=utf-8` y `redirect: 'follow'`; `FCM_SERVICE_ACCOUNT` solo en Script Properties (nunca en el repo); `sw.js` en `v7`.
- **Despliegue backend (PC):** `git pull origin main`, `clasp.cmd push -f` y `clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke`.

---

## 4. Siguientes pasos pendientes
- **Desplegar `backend/Code.js` en Apps Script (`clasp` desde PC)** y luego pulsar **`📋 Sincronizar con Programa Oficial`** en `Clases` para reemplazar las 31 clases anteriores por las 91 oficiales del ciclo `2026-2027` con meses pasados en `Concluidas`.
- **Fase 2 — Apartado de Rotaciones:** Construir la vista/módulo de Rotaciones reutilizando `ROTACIONES_OFICIALES_DATA` y `VACACIONES_OFICIALES_DATA` (intrahospitalarias, externas y vacaciones por residente), permitiendo editar/agregar rotaciones desde la hoja `'Rotaciones'`.
- **Configurar `FCM_SERVICE_ACCOUNT` y probar Push** en dispositivos móviles; vaciar `CORREO_PRUEBAS` (`''`) en `backend/Code.js` al pasar a producción.
- **Módulos futuros ("Próximamente"):** `Calificaciones` y `Tesis`.
