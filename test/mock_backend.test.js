const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// In-memory Sheets simulation
const sheetsData = {
  Usuarios: [
    ['id_usuario', 'nombre', 'correo', 'telefono', 'rol', 'grado', 'estado', 'hash', 'sal', 'fecha_solicitud', 'fecha_resolucion', 'id_aprueba', 'fecha_baja']
  ],
  Sesiones: [
    ['token', 'id_usuario', 'expira']
  ],
  Recuperacion: [
    ['id_usuario', 'codigo_hash', 'expira']
  ],
  Avisos: [
    ['id_aviso', 'tipo', 'destinatario', 'titulo', 'mensaje', 'fecha_inicio', 'fecha_fin', 'prioridad', 'id_autor'],
    ['EJ-A1', 'general', 'todos', 'Ejemplo', 'Debe filtrarse', '2026-01-01', '2099-12-31', 'normal', 'EJ-U0']
  ],
  Clases: [
    ['id_clase', 'tema', 'grado', 'fecha', 'hora', 'id_expone', 'id_revisor', 'estatus', 'intentos_usados', 'id_cambio', 'observaciones'],
    ['EJ-C1', 'Ejemplo clase', 'R1', '2026-12-01', '08:00', 'EJ-U2', 'EJ-U3', 'programada', 0, '', '']
  ],
  Guardias: [
    ['id_guardia', 'fecha', 'id_usuario', 'actividades_realizadas', 'cumplida', 'observaciones'],
    ['EJ-G1', '2026-11-11', 'EJ-U2', 'Ejemplo', 'sí', '']
  ],
  Solicitudes: [
    ['id_solicitud', 'id_usuario', 'tipo', 'fecha_inicio', 'fecha_fin', 'motivo', 'estatus', 'id_aprueba', 'fecha_resolucion', 'comentario']
  ],
  Revisiones: [
    ['id_revision', 'id_clase', 'numero_intento', 'id_revisor', 'fecha_envio', 'fecha_limite', 'fecha_retro', 'id_categoria', 'observaciones', 'calificacion', 'resultado']
  ],
  Expediente_documentos: [
    ['id_doc', 'id_usuario', 'tipo', 'titulo', 'url', 'fecha'],
    ['EJ-D1', 'EJ-U2', 'constancia', 'Ejemplo', 'https://ejemplo.com', '2026-10-01']
  ],
  Evaluaciones_trimestrales: [
    ['id_eval', 'periodo', 'grado', 'temas', 'fecha_aplicacion', 'id_usuario', 'resultado']
  ],
  Historial_disciplinario: [
    ['id_registro', 'id_usuario', 'fecha', 'id_revision', 'id_categoria', 'sancion', 'numero_en_nivel', 'observacion', 'id_registra']
  ],
  Categorias_retro: [
    ['id_categoria', 'categoria', 'descripcion', 'cuenta_para_sancion', 'gravedad'],
    ['C01', 'Contenido y fondo', 'Sustento y precisión', 'sí', 'moderada'],
    ['C04', 'Puntualidad de entrega', 'Envío fuera de plazo', 'sí', 'moderada'],
    ['Categorías propuestas: edítalas con la coordinación.', '', '', '', '']
  ],
  Recursos: [
    ['id_recurso', 'tipo', 'titulo', 'url', 'grado_destino'],
    ['REC1', 'guía', 'Temario Operativo Oficial', 'https://drive.google.com/file/d/test', 'todos']
  ],
  Rotaciones_catalogo: [
    ['id_servicio', 'servicio', 'tipo', 'sede', 'duracion_meses', 'formato_url', 'requisitos'],
    ['EJ-SV1', 'Servicio de ejemplo', 'interna', 'Hospital Regional ISSSTE León', '2', '', '']
  ],
  Rotaciones: [
    ['estatus', 'fecha_fin', 'id_rotacion', 'fecha_inicio', 'id_servicio', 'calificacion_final', 'id_usuario'],
    ['en curso', '2026-10-31', 'EJ-RT1', '2026-09-01', 'EJ-SV1', '', 'EJ-U2']
  ],
  Rotantes: [
    ['id_rotante', 'id_usuario', 'institucion', 'grado_equivalente', 'fecha_inicio', 'fecha_fin', 'horario', 'fecha_induccion', 'evidencias_url', 'evaluacion_final'],
    ['EJ-RN1', 'EJ-U9', 'Hospital de origen', 'R2', '2026-11-01', '2026-12-31', '8:00-15:00', '2026-11-01', '', '']
  ],
  Proyectos: [
    ['id_proyecto', 'id_usuario', 'id_rotacion', 'tipo', 'titulo', 'avance_pct', 'pendientes', 'entregables', 'observaciones'],
    ['EJ-P1', 'EJ-U2', 'EJ-RT1', 'nuevo', 'Proyecto de ejemplo', 50, '', '', '']
  ],
  Rotaciones_evidencias: [
    ['id_evidencia', 'id_rotacion', 'id_proyecto', 'id_usuario', 'rubro', 'categoria', 'titulo', 'descripcion', 'url', 'drive_file_id', 'subido_por', 'fecha', 'estatus_rev', 'comentario_rev']
  ],
  Calificaciones: [
    ['id_calif', 'id_usuario', 'periodo', 'actividad', 'id_referencia', 'puntaje', 'peso'],
    ['EJ-K1', 'EJ-U2', '2026-nov', 'clase', 'EJ-C1', 8.5, 1]
  ],
  Config: [
    ['parametro', 'valor', 'descripcion', 'estado'],
    ['escala_calificacion', '1 a 10', 'Escala de calificaciones', 'definido']
  ],
  Escalera_sanciones: [
    ['orden', 'sancion', 'cantidad_para_escalar', 'nota'],
    [1, 'llamada de atención', 3, 'Por las mismas observaciones'],
    [2, 'extrañamiento', 3, ''],
    [3, 'nota mala', 3, ''],
    [4, 'expulsión', '', 'Reprobar un año completo también lo causa']
  ],
  Tesis: [
    ['id_tesis', 'id_usuario', 'linea_investigacion', 'fase', 'avance_pct', 'fecha_siguiente_entrega', 'asesor', 'observaciones'],
    ['EJ-T1', 'EJ-U2', 'Seguridad del paciente', 'protocolo', 45, '2026-12-01', 'EJ-U0', '']
  ],
  Eventos_coordinacion: [
    ['id_evento', 'nombre', 'fecha', 'responsable', 'estatus', 'tareas'],
    ['EJ-E1', 'Día Mundial de la Seguridad del Paciente', '2027-09-17', 'EJ-U0', 'planeado', '']
  ]
};

const cacheStore = {};

const mockSpreadsheetApp = {
  getActive() {
    return {
      getSheetByName(name) {
        if (!sheetsData[name]) return null;
        return {
          getDataRange() {
            return {
              getValues() {
                return sheetsData[name].map(row => [...row]);
              }
            };
          },
          getLastColumn() {
            return sheetsData[name][0].length;
          },
          getLastRow() {
            return sheetsData[name].length;
          },
          getRange(row, col, numRows = 1, numCols = 1) {
            return {
              getValues() {
                return [sheetsData[name][row - 1].slice(col - 1, col - 1 + numCols)];
              },
              setValue(val) {
                while (sheetsData[name][row - 1].length < col) {
                  sheetsData[name][row - 1].push('');
                }
                sheetsData[name][row - 1][col - 1] = val;
              },
              setValues(vals) {
                vals.forEach((rArr, rIdx) => {
                  const targetRow = row - 1 + rIdx;
                  while (sheetsData[name].length <= targetRow) sheetsData[name].push([]);
                  rArr.forEach((val, cIdx) => {
                    const targetCol = col - 1 + cIdx;
                    while (sheetsData[name][targetRow].length < targetCol) sheetsData[name][targetRow].push('');
                    sheetsData[name][targetRow][targetCol] = val;
                  });
                });
              },
              clearContent() {
                for (let rIdx = row - 1; rIdx < row - 1 + numRows; rIdx++) {
                  if (!sheetsData[name][rIdx]) continue;
                  for (let cIdx = col - 1; cIdx < col - 1 + numCols; cIdx++) {
                    if (cIdx < sheetsData[name][rIdx].length) sheetsData[name][rIdx][cIdx] = '';
                  }
                }
              }
            };
          },
          appendRow(rowArr) {
            sheetsData[name].push([...rowArr]);
          },
          deleteRow(rowIdx) {
            sheetsData[name].splice(rowIdx - 1, 1);
          }
        };
      },
      insertSheet(name) {
        if (!sheetsData[name]) sheetsData[name] = [];
        return this.getSheetByName(name);
      }
    };
  },
  openById(id) {
    if (id === '10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc') {
      return {
        getSheetByName(name) {
          if (name !== 'Hospital') return null;
          return {
            getDataRange() {
              return {
                getValues() {
                  return [
                    [' ', 'SGC', 'Cargo', 'Puesto', '', 'Nombre', 'Ext', 'Correo', 'Correo Alterno ', 'Telefono', 'Iniciales ', 'COCASEP'],
                    ['MED', 'SAME', 'Coordinación ', 'Coordinador de Enseñanza', 'Dr.', 'Osvaldo Rafael Ramírez Ibarra', '', '2646.ensenanzahrl@issste.gob.mx', '', '', 'ORRI', ''],
                    ['ADM', 'SAME', 'Coordinación ', 'Coordinador de Mantenimiento', 'Ing.', 'Arnol Heriberto Gutiérrez González', '', '', '', '', 'AHGG', '']
                  ];
                }
              };
            }
          };
        }
      };
    }
    return null;
  }
};

const mockUtilities = {
  DigestAlgorithm: { SHA_256: 'SHA-256' },
  computeDigest(alg, str) {
    const hash = crypto.createHash('sha256').update(str, 'utf8').digest();
    return Array.from(hash);
  },
  computeRsaSha256Signature(input, key) {
    return Array.from(crypto.createHash('sha256').update(String(input) + String(key), 'utf8').digest());
  },
  base64EncodeWebSafe(bytes) {
    return Buffer.from(bytes).toString('base64url');
  },
  getUuid() {
    return crypto.randomUUID();
  },
  formatDate(date, tz, fmt) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    if (fmt === 'yyyy-MM-dd') return `${y}-${m}-${day}`;
    if (fmt === 'yyyy-MM-dd HH:mm:ss') return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
    return d.toISOString();
  },
  base64Decode(str) {
    return Array.from(Buffer.from(str, 'base64'));
  },
  newBlob(bytes, mime, name) {
    const arr = typeof bytes === 'string' ? Array.from(Buffer.from(bytes, 'utf8')) : bytes;
    return { bytes: arr, mime, name, getBytes() { return arr; } };
  }
};

const driveFolders = {};
const driveFoldersById = {};
const driveFiles = {};
let driveSeq = 1;
let driveFolderSeq = 1;
function makeFolder(name) {
  const fid = 'FLD' + (driveFolderSeq++);
  const folder = {
    id: fid,
    name,
    getId() { return fid; },
    getUrl() { return 'https://drive.google.com/drive/folders/' + fid; },
    setSharing() {},
    getFoldersByName(sub) {
      const key = name + '/' + sub;
      let yielded = false;
      return {
        hasNext() { return !yielded && !!driveFolders[key]; },
        next() { yielded = true; return driveFolders[key]; }
      };
    },
    createFolder(sub) {
      const key = name + '/' + sub;
      driveFolders[key] = makeFolder(key);
      return driveFolders[key];
    },
    createFile(blob) {
      const id = 'DRV' + (driveSeq++);
      const f = {
        id,
        folderId: fid,
        blob,
        trashed: false,
        getId() { return id; },
        getUrl() { return 'https://drive.google.com/file/d/' + id + '/view'; },
        setSharing() {},
        setTrashed(v) { this.trashed = v; }
      };
      driveFiles[id] = f;
      return f;
    }
  };
  driveFoldersById[fid] = folder;
  return folder;
}
const mockDriveApp = {
  Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' },
  Permission: { VIEW: 'VIEW' },
  getFoldersByName(name) {
    let yielded = false;
    return {
      hasNext() { return !yielded && !!driveFolders[name]; },
      next() { yielded = true; return driveFolders[name]; }
    };
  },
  createFolder(name) {
    driveFolders[name] = makeFolder(name);
    return driveFolders[name];
  },
  getFolderById(id) {
    if (!driveFoldersById[id]) throw new Error('Folder not found: ' + id);
    return driveFoldersById[id];
  },
  getFileById(id) {
    if (!driveFiles[id]) throw new Error('File not found: ' + id);
    return driveFiles[id];
  }
};

const mockLockService = {
  getScriptLock() {
    return {
      tryLock() { return true; },
      waitLock() { return true; },
      releaseLock() {}
    };
  }
};

const mockCacheService = {
  getScriptCache() {
    return {
      get(k) { return cacheStore[k] || null; },
      put(k, v) { cacheStore[k] = v; },
      remove(k) { delete cacheStore[k]; }
    };
  }
};

const sentEmails = [];
const mockMailApp = {
  sendEmail(to, subj, body) {
    sentEmails.push({ to, subj, body });
  }
};

const mockContentService = {
  MimeType: { JSON: 'application/json' },
  createTextOutput(text) {
    return {
      text,
      setMimeType() { return this; }
    };
  }
};

const scriptProps = {};
const mockPropertiesService = {
  getScriptProperties() {
    return {
      getProperty(k) { return scriptProps[k] || null; },
      setProperty(k, v) { scriptProps[k] = String(v); }
    };
  }
};

const fcmRequests = [];
const mockScriptApp = {
  getOAuthToken() { return 'MOCK_OAUTH_DRIVE_TOKEN'; }
};
const resumableUploads = {};
let resumableSeq = 0;
const mockUrlFetchApp = {
  fetch(url, opts) {
    const u = String(url);
    if (u.includes('oauth2.googleapis.com/token')) {
      return {
        getResponseCode() { return 200; },
        getContentText() { return JSON.stringify({ access_token: 'MOCK_OAUTH_TOKEN_FCM' }); }
      };
    }
    if (u.includes('fcm.googleapis.com/v1/projects/')) {
      const body = JSON.parse(opts.payload || '{}');
      fcmRequests.push({ url, auth: opts.headers && opts.headers.Authorization, body });
      if (body.message && body.message.token === 'TOKEN_EXPIRADO_UNREGISTERED_123456') {
        return {
          getResponseCode() { return 404; },
          getContentText() { return JSON.stringify({ error: { status: 'NOT_FOUND', details: [{ errorCode: 'UNREGISTERED' }] } }); }
        };
      }
      return {
        getResponseCode() { return 200; },
        getContentText() { return JSON.stringify({ name: 'projects/tablero-calidad-issste/messages/mock-1' }); }
      };
    }
    if (u.includes('www.googleapis.com/upload/drive/v3/files?uploadType=resumable')) {
      const method = String((opts && opts.method) || 'get').toLowerCase();
      if (method === 'post') {
        const meta = JSON.parse((opts && opts.payload) || '{}');
        resumableSeq++;
        const seq = resumableSeq;
        const loc = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=MOCK_UP_' + seq;
        resumableUploads[loc] = {
          seq,
          name: meta.name || 'archivo',
          mimeType: meta.mimeType || 'application/octet-stream',
          receivedEnd: -1,
          total: Number((opts && opts.headers && opts.headers['X-Upload-Content-Length']) || 0)
        };
        return {
          getResponseCode() { return 200; },
          getHeaders() { return { Location: loc }; },
          getContentText() { return ''; }
        };
      }
      if (method === 'put' && resumableUploads[u]) {
        const st = resumableUploads[u];
        const cr = String((opts && opts.headers && opts.headers['Content-Range']) || '');
        if (/^bytes\s+\*\//i.test(cr)) {
          return {
            getResponseCode() { return 308; },
            getHeaders() { return st.receivedEnd >= 0 ? { Range: 'bytes=0-' + st.receivedEnd } : {}; },
            getContentText() { return ''; }
          };
        }
        const m = cr.match(/^bytes\s+(\d+)-(\d+)\/(\d+)$/i);
        if (!m) {
          return { getResponseCode() { return 400; }, getHeaders() { return {}; }, getContentText() { return 'Invalid Content-Range'; } };
        }
        const ini = Number(m[1]), fin = Number(m[2]), tot = Number(m[3]);
        const payloadBytes = (opts && opts.payload) || [];
        if (payloadBytes.length !== (fin - ini + 1)) {
          return { getResponseCode() { return 400; }, getHeaders() { return {}; }, getContentText() { return 'Length mismatch'; } };
        }
        st.receivedEnd = fin;
        if (fin + 1 < tot) {
          return {
            getResponseCode() { return 308; },
            getHeaders() { return { Range: 'bytes=0-' + fin }; },
            getContentText() { return ''; }
          };
        }
        const fid = 'DRV_RESUMABLE_' + st.seq;
        driveFiles[fid] = {
          id: fid,
          name: st.name,
          mimeType: st.mimeType,
          size: tot,
          trashed: false,
          shared: false,
          getId() { return fid; },
          getUrl() { return 'https://drive.google.com/file/d/' + fid + '/view'; },
          setSharing() { this.shared = true; },
          setTrashed(v) { this.trashed = v; }
        };
        return {
          getResponseCode() { return 200; },
          getHeaders() { return {}; },
          getContentText() { return JSON.stringify({ id: fid, name: st.name, webViewLink: driveFiles[fid].getUrl() }); }
        };
      }
    }
    return { getResponseCode() { return 404; }, getHeaders() { return {}; }, getContentText() { return ''; } };
  }
};

const context = {
  SpreadsheetApp: mockSpreadsheetApp,
  DriveApp: mockDriveApp,
  Utilities: mockUtilities,
  LockService: mockLockService,
  CacheService: mockCacheService,
  MailApp: mockMailApp,
  ContentService: mockContentService,
  PropertiesService: mockPropertiesService,
  ScriptApp: mockScriptApp,
  UrlFetchApp: mockUrlFetchApp,
  console: console,
  Date: Date,
  Math: Math,
  JSON: JSON,
  String: String,
  Number: Number,
  parseInt: parseInt,
  isNaN: isNaN,
  isFinite: isFinite
};

vm.createContext(context);
const datosCode = fs.readFileSync(path.join(__dirname, '../backend/Datos.js'), 'utf8');
const pobladorCode = fs.readFileSync(path.join(__dirname, '../backend/Poblador.js'), 'utf8');
const code = fs.readFileSync(path.join(__dirname, '../backend/Code.js'), 'utf8');
vm.runInContext(datosCode, context);
vm.runInContext(pobladorCode, context);
vm.runInContext(code, context);

function dispatch(action, payload) {
  const postData = {
    postData: {
      contents: JSON.stringify(Object.assign({ accion: action }, payload))
    }
  };
  const res = context.doPost(postData);
  return JSON.parse(res.text);
}

console.log('--- INICIANDO PRUEBAS UNITARIAS DE Code.js ---');

// 1. Crear titular inicial y login
const resTitular = context.crearTitular({
  nombre: 'Dra. Patricia Ruiz',
  correo: 'patricia@gmail.com',
  password: 'Password123'
});
console.log('✓ 1. Crear Titular:', resTitular.mensaje);

const resLogin = dispatch('login', {
  correo: 'patricia@gmail.com',
  password: 'Password123'
});
if (!resLogin.ok) throw new Error('Fallo login titular: ' + resLogin.error);
const adminToken = resLogin.data.token;
console.log('✓ 2. Login titular OK');

// 3. Crear residente Ana (R1) y aprobarla
const resSolAna = dispatch('solicitarAcceso', {
  nombre: 'Ana López',
  correo: 'ana.lopez@gmail.com',
  rol: 'R1',
  password: 'Password123'
});
if (!resSolAna.ok) throw new Error('Fallo solicitarAcceso Ana');
const idAna = dispatch('listarUsuarios', { token: adminToken }).data.find(u => u.correo === 'ana.lopez@gmail.com').id;
dispatch('resolverSolicitud', { token: adminToken, id: idAna, aprobar: true });
let anaToken = dispatch('login', { correo: 'ana.lopez@gmail.com', password: 'Password123' }).data.token;
console.log('✓ 3. Residente Ana aprobada y autenticada');

// 4. Crear otro residente Luis (R2) para pruebas de privacidad y guardias
dispatch('solicitarAcceso', {
  nombre: 'Luis Ortega',
  correo: 'luis.ortega@gmail.com',
  rol: 'R2',
  password: 'Password123'
});
const idLuis = dispatch('listarUsuarios', { token: adminToken }).data.find(u => u.correo === 'luis.ortega@gmail.com').id;
dispatch('resolverSolicitud', { token: adminToken, id: idLuis, aprobar: true });
const luisToken = dispatch('login', { correo: 'luis.ortega@gmail.com', password: 'Password123' }).data.token;
console.log('✓ 4. Residente Luis aprobado y autenticado');

// 5. Seguridad de rol
const resAnaListar = dispatch('listarUsuarios', { token: anaToken });
if (resAnaListar.ok) throw new Error('Fallo seguridad: Ana pudo listar usuarios');
console.log('✓ 5. Seguridad de rol verificada');

// 6. Fuerza bruta
for (let i = 1; i <= 5; i++) {
  dispatch('login', { correo: 'ana.lopez@gmail.com', password: 'Wrong' });
}
const resBloqueo = dispatch('login', { correo: 'ana.lopez@gmail.com', password: 'Password123' });
if (resBloqueo.ok || !resBloqueo.error.includes('bloqueada')) throw new Error('Fallo bloqueo fuerza bruta');
delete cacheStore['login_ana.lopez@gmail.com'];
console.log('✓ 6. Protección fuerza bruta verificada');

// 7. Cambio de contraseña e invalidación de token viejo
const viejoAna = anaToken;
const resPass = dispatch('cambiarPassword', { token: anaToken, actual: 'Password123', nueva: 'NuevoPass99' });
if (!resPass.ok) throw new Error('Fallo cambiarPassword');
anaToken = resPass.data.nuevoToken;
if (dispatch('obtenerTablero', { token: viejoAna }).ok) throw new Error('Token viejo no invalidado');
console.log('✓ 7. Cambio de contraseña e invalidación de sesión verificados');

// 8. Guardias: insertar guardias pasadas/hoy pendientes y futura
const hoy = context.fechaHoyISO();
sheetsData.Guardias.push(['G001', '2026-06-01', idAna, 'CALIDAD HOSPITALARIA (15:00-20:00)', 'pendiente', '']);
sheetsData.Guardias.push(['G002', hoy, idLuis, 'SAME (15:00-20:00)', 'pendiente', '']);
sheetsData.Guardias.push(['G003', '2099-01-10', idAna, 'SAME (15:00-20:00)', 'pendiente', '']);

// Residente NO puede calificar guardia
const resAnaCalif = dispatch('actualizarGuardia', { token: anaToken, id_guardia: 'G001', cumplida: 'sí' });
if (resAnaCalif.ok) throw new Error('Fallo seguridad: residente pudo calificar guardia');
// Residente SÍ puede guardar observaciones de su guardia
const resAnaObs = dispatch('actualizarGuardia', { token: anaToken, id_guardia: 'G001', observaciones: 'Pendiente revisar indicadores' });
if (!resAnaObs.ok) throw new Error('Residente no pudo guardar observaciones: ' + resAnaObs.error);

// Tablero de Admin debe reportar 2 guardias por calificar
const tabAdmin1 = dispatch('obtenerTablero', { token: adminToken }).data;
const cardCalif = tabAdmin1.tarjetas.find(t => t.etiqueta === 'Guardias por calificar');
const pendCalif = tabAdmin1.pendientes.find(p => p.titulo.includes('Guardias por calificar'));
if (!cardCalif || cardCalif.valor !== 2 || !pendCalif) {
  throw new Error('Fallo conteo Guardias por calificar: ' + JSON.stringify({ cardCalif, pendCalif }));
}

// Admin SÍ puede calificar 'sí' y 'no'
if (!dispatch('actualizarGuardia', { token: adminToken, id_guardia: 'G001', cumplida: 'sí' }).ok) throw new Error('Admin fallo calificar sí');
if (!dispatch('actualizarGuardia', { token: adminToken, id_guardia: 'G002', cumplida: 'no' }).ok) throw new Error('Admin fallo calificar no');
const tabAdmin2 = dispatch('obtenerTablero', { token: adminToken }).data;
if (tabAdmin2.tarjetas.find(t => t.etiqueta === 'Guardias por calificar').valor !== 0) {
  throw new Error('Guardias por calificar debió bajar a 0');
}
console.log('✓ 8. Calificación manual de guardias y pendientes de admin verificados');

// 9. Reasignar e intercambiar guardias
if (!dispatch('reasignarGuardia', { token: adminToken, id_guardia: 'G003', nuevo_id_usuario: idLuis, motivo: 'Ajuste' }).ok) {
  throw new Error('Fallo reasignarGuardia');
}
if (!dispatch('intercambiarGuardia', { token: adminToken, id_guardia_1: 'G001', id_guardia_2: 'G003', motivo: 'Permuta' }).ok) {
  throw new Error('Fallo intercambiarGuardia');
}
console.log('✓ 9. Reasignación e intercambio de guardias verificados');

// 10. Clases CRUD y regla de no pendiente para docentes
const resGuardarCls = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase de prueba',
  grado: 'R1',
  fecha: '2026-12-20',
  hora: '13:00',
  id_expone: idAna,
  id_revisor: idLuis
});
if (!resGuardarCls.ok) throw new Error('Fallo guardarClase: ' + resGuardarCls.error);
console.log('✓ 10. Guardar clase verificado');

// 11. Expediente: datos, documentos, evaluaciones y sanciones + privacidad por residente
if (!dispatch('guardarExpediente', {
  token: adminToken,
  id_usuario: idAna,
  telefono: '4771234567',
  domicilio: 'Blvd. Adolfo López Mateos 100',
  contacto_emergencia: 'María López',
  tel_emergencia: '4777654321',
  parentesco_emergencia: 'Madre'
}).ok) throw new Error('Fallo guardarExpediente');

const samplePdfB64 = Buffer.from('%PDF-1.4 sample').toString('base64');
const resDocSoloUrl = dispatch('agregarDocumentoExpediente', {
  token: anaToken,
  tipo: 'Constancia',
  titulo: 'Solo enlace',
  url: 'https://drive.google.com/file/d/cv-ana'
});
if (resDocSoloUrl.ok) throw new Error('Debió rechazar enlace externo sin archivo');

const resDocAna = dispatch('agregarDocumentoExpediente', {
  token: anaToken,
  categoria: 'personales',
  clave_doc: 'cv',
  tipo: 'personales',
  titulo: 'Currículum Vitae',
  archivo_base64: samplePdfB64,
  archivo_nombre: 'cv_ana.pdf',
  archivo_mime: 'application/pdf'
});
if (!resDocAna.ok) throw new Error('Fallo agregarDocumentoExpediente: ' + resDocAna.error);

const resDocLuis = dispatch('agregarDocumentoExpediente', {
  token: luisToken,
  categoria: 'otras_constancias',
  tipo: 'Constancia',
  titulo: 'Constancia de Luis',
  archivo_base64: samplePdfB64,
  archivo_nombre: 'constancia_luis.pdf',
  archivo_mime: 'application/pdf'
});
if (!resDocLuis.ok) throw new Error('Fallo agregarDocumentoExpediente Luis');

const resEvalAna = dispatch('registrarEvaluacion', {
  token: adminToken,
  id_usuario: idAna,
  periodo: 'noviembre',
  grado: 'R1',
  temas: 'Ética y Administración',
  resultado: 9.2
});
if (!resEvalAna.ok) throw new Error('Fallo registrarEvaluacion: ' + resEvalAna.error);

const resSan1 = dispatch('registrarSancion', {
  token: adminToken,
  id_usuario: idAna,
  id_categoria: 'C04',
  sancion: 'llamada de atención',
  observacion: 'Entrega tardía de presentación'
});
const resSan2 = dispatch('registrarSancion', {
  token: adminToken,
  id_usuario: idAna,
  id_categoria: 'C04',
  sancion: 'llamada de atención',
  observacion: 'Segunda entrega tardía'
});
if (!resSan1.ok || resSan2.data.numero_en_nivel !== 2) {
  throw new Error('Fallo registrarSancion / conteo nivel');
}

// Verificar privacidad en obtenerTablero para Luis (no debe ver docs, evals ni sanciones de Ana)
const tabLuis = dispatch('obtenerTablero', { token: luisToken }).data;
if (tabLuis.expediente_documentos.some(d => d.id_usuario === idAna)) throw new Error('Fuga privacidad docs');
if (tabLuis.evaluaciones_trimestrales.some(e => e.id_usuario === idAna)) throw new Error('Fuga privacidad evals');
if (tabLuis.historial_disciplinario.some(h => h.id_usuario === idAna)) throw new Error('Fuga privacidad sanciones');
const anaEnLuis = tabLuis.usuarios.find(u => u.id === idAna);
if (anaEnLuis.domicilio || anaEnLuis.tel_emergencia) throw new Error('Fuga privacidad datos contacto');

// Verificar que filas EJ-* fueron filtradas
if (tabLuis.avisos.some(a => a.id_aviso === 'EJ-A1') || tabLuis.clases.some(c => c.id === 'EJ-C1')) {
  throw new Error('Filas EJ-* no fueron filtradas');
}
console.log('✓ 11. Expedientes (documentos, evaluaciones, sanciones, privacidad y filtro EJ) verificados');

// 12. Eliminar documento propio y purga
if (!dispatch('eliminarDocumentoExpediente', { token: anaToken, id_doc: resDocAna.data.id }).ok) {
  throw new Error('Fallo eliminarDocumentoExpediente');
}
const resPurga = dispatch('purgarVencidos', {});
console.log('✓ 12. Eliminación de documento y purga verificadas:', resPurga.data);

// 13. Subida directa a Drive sin límite de peso (>100 KB), reemplazo por clave_doc y Otras constancias
const bigBase64 = Buffer.alloc(120 * 1024, 'A').toString('base64');
const resDocDrive = dispatch('agregarDocumentoExpediente', {
  token: anaToken,
  categoria: 'acreditacion',
  clave_doc: 'enarm_constancia',
  tipo: 'acreditacion',
  titulo: 'Constancia original de seleccionado del ENARM',
  archivo_base64: bigBase64,
  archivo_nombre: 'enarm_ana_hd.pdf',
  archivo_mime: 'application/pdf'
});
if (!resDocDrive.ok || !String(resDocDrive.data.url || '').includes('drive.google.com/file/d/DRV')) {
  throw new Error('Fallo subida directa sin límite de peso a Drive: ' + JSON.stringify(resDocDrive));
}
// Reemplazar mismo documento obligatorio (no debe duplicar, debe mandar el previo a papelera)
const resDocDrive2 = dispatch('agregarDocumentoExpediente', {
  token: anaToken,
  categoria: 'acreditacion',
  clave_doc: 'enarm_constancia',
  tipo: 'acreditacion',
  titulo: 'Constancia original de seleccionado del ENARM',
  archivo_base64: bigBase64,
  archivo_nombre: 'enarm_ana_v2.pdf',
  archivo_mime: 'application/pdf'
});
if (!resDocDrive2.ok || resDocDrive2.data.id !== resDocDrive.data.id) {
  throw new Error('Fallo reemplazo de documento obligatorio');
}
const resOtraConst = dispatch('agregarDocumentoExpediente', {
  token: anaToken,
  categoria: 'otras_constancias',
  tipo: 'Reconocimiento',
  titulo: 'Constancia Auditor Interno SGC 2026',
  archivo_base64: bigBase64,
  archivo_nombre: 'auditor.pdf',
  archivo_mime: 'application/pdf'
});
if (!resOtraConst.ok) throw new Error('Fallo Otras constancias: ' + resOtraConst.error);
console.log('✓ 13. Subida sin límite de peso a Drive, reemplazo obligatorio y Otras constancias verificados');

// 14. Foto de perfil y validación de datos obligatorios de contacto/emergencia
const resExpIncompleto = dispatch('guardarExpediente', {
  token: anaToken,
  telefono: '4771234567',
  domicilio: '',
  contacto_emergencia: 'María López',
  tel_emergencia: '4777654321',
  parentesco_emergencia: 'Madre'
});
if (resExpIncompleto.ok) throw new Error('Debió exigir domicilio obligatorio para residente');
const resFoto = dispatch('guardarFotoPerfil', {
  token: anaToken,
  foto_perfil: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD'
});
if (!resFoto.ok || !resFoto.data.foto_perfil) throw new Error('Fallo guardarFotoPerfil');
const tabAna = dispatch('obtenerTablero', { token: anaToken }).data;
if (!tabAna.usuario.foto_perfil) throw new Error('foto_perfil no llegó en obtenerTablero');
if (!tabAna.expediente_resumen[idAna] || tabAna.expediente_resumen[idAna].docs_obligatorios_subidos !== 1) {
  throw new Error('expediente_resumen incorrecto: ' + JSON.stringify(tabAna.expediente_resumen[idAna]));
}
console.log('✓ 14. Foto de perfil y validación de contacto/emergencia obligatorios verificados');

// 15. Notificación por correo de faltantes (individual y masiva)
const mailsAntes = sentEmails.length;
const resNotif = dispatch('notificarFaltantesExpediente', { token: adminToken, todos: true });
if (!resNotif.ok || resNotif.data.enviados < 2 || sentEmails.length <= mailsAntes) {
  throw new Error('Fallo notificarFaltantesExpediente: ' + JSON.stringify(resNotif));
}
console.log('✓ 15. Notificaciones de expediente incompleto verificadas:', resNotif.data.mensaje);

// 16. Revisión documental (pendiente -> rechazado -> aprobado + protección contra borrado por residente + edición admin)
if (resDocDrive2.data.estatus_rev !== 'pendiente') {
  throw new Error('Documento subido por residente debió iniciar en pendiente');
}
const resRechDoc = dispatch('revisarDocumentoExpediente', {
  token: adminToken,
  id_doc: resDocDrive2.data.id,
  estatus_rev: 'rechazado',
  comentario_rev: 'Imagen borrosa'
});
if (!resRechDoc.ok || resRechDoc.data.estatus_rev !== 'rechazado') throw new Error('Fallo rechazo de documento');
const resAprobDoc = dispatch('revisarDocumentoExpediente', {
  token: adminToken,
  id_doc: resDocDrive2.data.id,
  estatus_rev: 'aprobado'
});
if (!resAprobDoc.ok || resAprobDoc.data.estatus_rev !== 'aprobado') throw new Error('Fallo autorización de documento');
const resDelBloq = dispatch('eliminarDocumentoExpediente', { token: anaToken, id_doc: resDocDrive2.data.id });
if (resDelBloq.ok) throw new Error('Residente no debió poder eliminar un documento ya autorizado');
const resEditDoc = dispatch('editarDocumentoExpediente', {
  token: adminToken,
  id_doc: resOtraConst.data.id,
  titulo: 'Constancia Auditor SGC Editada',
  tipo: 'Constancia'
});
if (!resEditDoc.ok) throw new Error('Fallo editarDocumentoExpediente');
console.log('✓ 16. Revisión, autorización, protección y edición de documentos verificadas');

// 17. Jerarquía de bajas (solo titular puede dar de baja a adjunto) + preservación de historial
dispatch('solicitarAcceso', {
  nombre: 'Dra. Adjunta Uno', correo: 'adj1@issste.gob.mx', password: 'Password123', rol: 'R3'
});
dispatch('solicitarAcceso', {
  nombre: 'Dr. Adjunto Dos', correo: 'adj2@issste.gob.mx', password: 'Password123', rol: 'R3'
});
const uAdj1Id = dispatch('listarUsuarios', { token: adminToken }).data.find(u => u.correo === 'adj1@issste.gob.mx').id;
const uAdj2Id = dispatch('listarUsuarios', { token: adminToken }).data.find(u => u.correo === 'adj2@issste.gob.mx').id;
dispatch('resolverSolicitud', { token: adminToken, id: uAdj1Id, aprobar: true });
dispatch('resolverSolicitud', { token: adminToken, id: uAdj2Id, aprobar: true });
// Promover a adjunto desde titular
dispatch('guardarExpediente', {
  token: adminToken, id_usuario: uAdj1Id, rol: 'adjunto', grado: 'Adjunto',
  telefono: '4771111111', domicilio: 'León', contacto_emergencia: 'X', tel_emergencia: '4772222222', parentesco_emergencia: 'Hermano'
});
dispatch('guardarExpediente', {
  token: adminToken, id_usuario: uAdj2Id, rol: 'adjunto', grado: 'Adjunto',
  telefono: '4771111112', domicilio: 'León', contacto_emergencia: 'Y', tel_emergencia: '4772222223', parentesco_emergencia: 'Hermano'
});
const adj1Token = dispatch('login', { correo: 'adj1@issste.gob.mx', password: 'Password123' }).data.token;

if (dispatch('darDeBaja', { token: adj1Token, id: uAdj2Id }).ok) {
  throw new Error('Adjunto NO debió poder dar de baja a otro adjunto');
}
if (!dispatch('darDeBaja', { token: adminToken, id: uAdj2Id }).ok) {
  throw new Error('Titular SÍ debió poder dar de baja a un adjunto');
}
const resBajaLuis = dispatch('darDeBaja', { token: adj1Token, id: idLuis });
if (!resBajaLuis.ok) {
  throw new Error('Adjunto debió poder dar de baja a residente: ' + resBajaLuis.error);
}
if (dispatch('obtenerTablero', { token: luisToken }).ok) {
  throw new Error('Sesión de residente dado de baja debió quedar revocada');
}
const tabAdminPostBaja = dispatch('obtenerTablero', { token: adminToken }).data;
if (!tabAdminPostBaja.expediente_documentos.some(d => d.id_usuario === idLuis)) {
  throw new Error('Los documentos del residente dado de baja debieron conservarse');
}
if (!dispatch('reactivar', { token: adj1Token, id: idLuis }).ok) {
  throw new Error('Adjunto debió poder reactivar residente');
}
console.log('✓ 17. Jerarquía de bajas (titular vs adjunto), revocación y preservación de historial verificadas');

// 18. Alta de profesor adjunto y delegación de permisos de Titular
if (dispatch('crearProfesorAdjunto', {
  token: adj1Token, nombre: 'No autorizado', correo: 'no@issste.gob.mx', password: 'Password123'
}).ok) {
  throw new Error('Adjunto sin permiso de titular no debió poder dar de alta a otro adjunto');
}
const resAltaAdj = dispatch('crearProfesorAdjunto', {
  token: adminToken, nombre: 'Dra. Adjunta Tres', correo: 'adj3@issste.gob.mx', password: 'Password123', permiso_titular: false
});
if (!resAltaAdj.ok || !resAltaAdj.data.id) throw new Error('Fallo crearProfesorAdjunto por titular: ' + resAltaAdj.error);

// Delegar permisos de titular a adj1
const resGrant = dispatch('togglePermisoTitular', { token: adminToken, id_usuario: uAdj1Id, otorgar: true });
if (!resGrant.ok || resGrant.data.permiso_titular !== 'sí') throw new Error('Fallo togglePermisoTitular');
// Ahora adj1 con permisos de titular SÍ puede dar de baja a adj3
if (!dispatch('darDeBaja', { token: adj1Token, id: resAltaAdj.data.id }).ok) {
  throw new Error('Adjunto con permisos de titular debió poder dar de baja a otro adjunto');
}
// Revocar permisos de titular a adj1
if (!dispatch('togglePermisoTitular', { token: adminToken, id_usuario: uAdj1Id, otorgar: false }).ok) {
  throw new Error('Fallo revocar permiso_titular');
}
console.log('✓ 18. Alta de adjunto y delegación/revocación de permisos de Titular verificadas');

// 19. Avisos internos: comunicación total (titular -> todos, residente -> residente privado, residente -> coordinación) e hilos
const luisTokenAct = dispatch('login', { correo: 'luis.ortega@gmail.com', password: 'Password123' }).data.token;
const correosAntesAv = sentEmails.length;
const resAvTodos = dispatch('crearAviso', {
  token: adminToken,
  destinatario: 'todos',
  modulo: 'general',
  prioridad: 'urgente',
  titulo: 'Sesión general de calidad',
  mensaje: 'Asistencia obligatoria mañana 08:00 hrs.',
  enviar_correo: true
});
if (!resAvTodos.ok || !resAvTodos.data.id_aviso) {
  throw new Error('Fallo crearAviso del titular a todos: ' + JSON.stringify(resAvTodos));
}
if (sentEmails.length <= correosAntesAv) {
  throw new Error('Debió enviarse correo al marcar enviar_correo=true');
}

// Mensaje privado de Luis (R2) hacia Ana (R1)
const correosAntesPriv = sentEmails.length;
const resAvPriv = dispatch('crearAviso', {
  token: luisTokenAct,
  destinatario: idAna,
  modulo: 'clases',
  prioridad: 'normal',
  titulo: 'Material de apoyo R1',
  mensaje: 'Ana, te comparto las diapositivas base.',
  enviar_correo: false
});
if (!resAvPriv.ok) throw new Error('Residente debió poder enviar aviso a otro residente: ' + resAvPriv.error);
if (sentEmails.length !== correosAntesPriv) {
  throw new Error('No debió enviarse correo cuando enviar_correo=false');
}

// Mensaje de Ana hacia coordinación
const resAvCoord = dispatch('crearAviso', {
  token: anaToken,
  destinatario: 'coordinacion',
  modulo: 'guardias',
  prioridad: 'normal',
  titulo: 'Duda de guardia',
  mensaje: 'Confirmando horario de guardia festiva.',
  enviar_correo: false
});
if (!resAvCoord.ok) throw new Error('Residente debió poder enviar aviso a coordinación');

// Verificar aislamiento de visibilidad y respuesta en hilo
const tabAdj1Av = dispatch('obtenerTablero', { token: adj1Token }).data;
const tabAnaAv = dispatch('obtenerTablero', { token: anaToken }).data;
if (tabAdj1Av.avisos.some(a => a.id_aviso === resAvPriv.data.id_aviso)) {
  throw new Error('Aviso privado Luis->Ana no debió ser visible para adj1');
}
if (!tabAdj1Av.avisos.some(a => a.id_aviso === resAvCoord.data.id_aviso)) {
  throw new Error('Aviso a coordinación sí debió ser visible para adj1');
}
if (!tabAnaAv.avisos.some(a => a.id_aviso === resAvPriv.data.id_aviso)) {
  throw new Error('Aviso privado Luis->Ana sí debió ser visible para Ana');
}
if (dispatch('crearAviso', { token: adj1Token, id_padre: resAvPriv.data.id_aviso, mensaje: 'Intruso' }).ok) {
  throw new Error('Usuario ajeno al hilo privado no debió poder responder');
}
const resRespHilo = dispatch('crearAviso', {
  token: anaToken,
  id_padre: resAvPriv.data.id_aviso,
  mensaje: 'Recibido Luis, gracias.',
  enviar_correo: false
});
if (!resRespHilo.ok) throw new Error('Destinatario debió poder responder en el hilo: ' + resRespHilo.error);
const tabLuisHilo = dispatch('obtenerTablero', { token: luisTokenAct }).data;
const hiloPriv = tabLuisHilo.avisos.find(a => a.id_aviso === resAvPriv.data.id_aviso);
if (!hiloPriv || hiloPriv.respuestas.length !== 1 || hiloPriv.respuestas[0].mensaje !== 'Recibido Luis, gracias.') {
  throw new Error('La respuesta no quedó reflejada en el hilo');
}
console.log('✓ 19. Comunicación interna total, visibilidad aislada, correo opcional e hilos verificados');

// 20. Confirmación de "Enterado", historial con timestamp, idempotencia y conteo de pendientes
const sinEntAntes = tabAnaAv.avisos_sin_enterado;
const resEnt1 = dispatch('confirmarEnterado', { token: anaToken, id_aviso: resAvTodos.data.id_aviso });
if (!resEnt1.ok || resEnt1.data.ya_confirmado) throw new Error('Fallo confirmarEnterado: ' + JSON.stringify(resEnt1));
const resEntDup = dispatch('confirmarEnterado', { token: anaToken, id_aviso: resAvTodos.data.id_aviso });
if (!resEntDup.ok || !resEntDup.data.ya_confirmado) throw new Error('Debió marcar ya_confirmado en segundo intento');
if (dispatch('confirmarEnterado', { token: adj1Token, id_aviso: resAvPriv.data.id_aviso }).ok) {
  throw new Error('Usuario fuera del aviso no debió poder confirmar enterado');
}
const tabAnaPostEnt = dispatch('obtenerTablero', { token: anaToken }).data;
if (tabAnaPostEnt.avisos_sin_enterado !== sinEntAntes - 1) {
  throw new Error('avisos_sin_enterado no disminuyó tras confirmar');
}
const avTodosAna = tabAnaPostEnt.avisos.find(a => a.id_aviso === resAvTodos.data.id_aviso);
if (!avTodosAna || !avTodosAna.mi_enterado || !avTodosAna.enterados.some(e => e.id === idAna && e.fecha)) {
  throw new Error('El acuse de enterado con fecha no se reflejó en el historial');
}
console.log('✓ 20. Confirmación de enterado, idempotencia y conteo verificados');

// 21. Notificaciones automáticas desde los distintos apartados
const resTabAutoAna = dispatch('obtenerTablero', { token: anaToken }).data;
const resTabAutoAdmin = dispatch('obtenerTablero', { token: adminToken }).data;
const hayAutoDoc = resTabAutoAdmin.avisos.some(a => a.tipo === 'sistema' && a.modulo === 'expediente');
const hayAutoDocRech = resTabAutoAna.avisos.some(a => a.tipo === 'sistema' && a.modulo === 'expediente' && a.titulo.toLowerCase().includes('documento'));
const hayAutoSol = resTabAutoAdmin.avisos.some(a => a.tipo === 'sistema' && a.modulo === 'solic');
if (!hayAutoDoc || !hayAutoDocRech || !hayAutoSol) {
  throw new Error('Faltaron avisos automáticos generados desde expedientes o solicitudes');
}
// Probar notificación automática al subir presentación y dar retroalimentación
const tabCls = dispatch('obtenerTablero', { token: adminToken }).data;
const clsReal = tabCls.clases[0];
if (clsReal) {
  const revToken = clsReal.id_revisor === idLuis ? luisTokenAct : adminToken;
  dispatch('subirPresentacion', { token: adminToken, id_clase: clsReal.id, url_presentacion: 'https://ejemplo.com/pres.pdf' });
  const tabCheckRev = dispatch('obtenerTablero', { token: revToken }).data;
  if (!tabCheckRev.avisos.some(a => a.modulo === 'clases' && a.ref_id === clsReal.id)) {
    throw new Error('Faltó notificación automática de clase tras subirPresentacion');
  }
}
console.log('✓ 21. Notificaciones automáticas desde apartados verificadas');

// 22. Eliminación de avisos e hilos (autor o titular; bloqueo a terceros)
if (dispatch('eliminarAviso', { token: adj1Token, id_aviso: resAvPriv.data.id_aviso }).ok) {
  throw new Error('Adjunto sin permiso titular ni autoría no debió poder eliminar aviso privado');
}
const resDelAv = dispatch('eliminarAviso', { token: luisTokenAct, id_aviso: resAvPriv.data.id_aviso });
if (!resDelAv.ok || resDelAv.data.eliminados !== 2) {
  throw new Error('Autor debió poder eliminar su aviso junto con su respuesta: ' + JSON.stringify(resDelAv));
}
console.log('✓ 22. Eliminación de avisos y respuestas con control de permisos verificada');

// 23. Edición de estatus en clases y transición de revisión previa a "por calificar"
const resClsRub = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Benchmarking en Calidad Hospitalaria',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2026-12-28',
  hora: '14:00',
  id_expone: idAna,
  id_revisor: idLuis
});
if (!resClsRub.ok) throw new Error('Fallo al crear clase para rúbrica: ' + resClsRub.error);
const clsRub = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.tema === 'Benchmarking en Calidad Hospitalaria');
if (!clsRub || clsRub.estatus !== 'programada' || clsRub.modalidad !== 'vespertina') {
  throw new Error('Clase creada sin estatus o modalidad esperada');
}
// Ana envía presentación y Luis (R2 revisor) la aprueba -> debe pasar a "por calificar" (no concluida)
if (!dispatch('enviarPresentacion', { token: anaToken, id_clase: clsRub.id }).ok) {
  throw new Error('Ana debió poder enviar su presentación');
}
const resRetroOk = dispatch('registrarRetroalimentacion', {
  token: luisTokenAct,
  id_clase: clsRub.id,
  resultado: 'aprobada',
  observaciones: 'Lista para exposición y evaluación con rúbrica'
});
if (!resRetroOk.ok) throw new Error('Fallo registrarRetroalimentacion: ' + resRetroOk.error);
let clsRubState = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.id === clsRub.id);
if (clsRubState.estatus !== 'por calificar') {
  throw new Error('La clase aprobada en revisión previa debió pasar a "por calificar", llegó: ' + clsRubState.estatus);
}
console.log('✓ 23. Flujo de revisión previa a "por calificar" verificado');

// 24. Evaluación por rúbrica oficial (jerarquía, ponderación, candados y reversión de estatus)
// Ana (ponente R1) NO puede autocalificarse
if (dispatch('calificarClase', { token: anaToken, id_clase: clsRub.id, r1_rigor: 25, r2_dominio: 25, r3_benchmarking: 20, r4_estructura: 15, r5_diseno: 10, r6_proceso: 5 }).ok) {
  throw new Error('El ponente no debe poder autocalificar su propia clase');
}
// Luis (R2, mayor jerarquía y revisor) SÍ puede calificar a Ana (R1) con penalización S.A.M.E. (-20 pts)
const resCalSame = dispatch('calificarClase', {
  token: luisTokenAct,
  id_clase: clsRub.id,
  modalidad: 'vespertina',
  candado_pptx: 'si',
  candado_ia: 'si',
  candado_revision: 'si',
  candado_same: 'no',
  r1_rigor: 25,
  r2_dominio: 20,
  r3_benchmarking: 16,
  r4_estructura: 15,
  r5_diseno: 10,
  r6_proceso: 5,
  fortalezas: 'Buen dominio general',
  oportunidades: 'Solicitar autorización S.A.M.E. previa'
});
if (!resCalSame.ok || resCalSame.data.calificacion_final !== 71 || resCalSame.data.equivalente_10 !== 7.1 || resCalSame.data.estatus !== 'concluida') {
  throw new Error('Cálculo ponderado o penalización S.A.M.E. incorrecto: ' + JSON.stringify(resCalSame));
}
// Admin puede quitar el estatus "concluida" al editar la clase
const resRevEst = dispatch('guardarClase', {
  token: adminToken,
  id_clase: clsRub.id,
  tema: clsRub.tema,
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: clsRub.fecha,
  hora: '14:00',
  id_expone: idAna,
  id_revisor: idLuis,
  estatus: 'por calificar'
});
if (!resRevEst.ok) throw new Error('Admin debió poder editar/quitar estatus concluida: ' + resRevEst.error);
clsRubState = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.id === clsRub.id);
if (clsRubState.estatus !== 'por calificar') {
  throw new Error('No se revirtió el estatus de la clase al editarla: ' + clsRubState.estatus);
}
// Candado crítico: falla de .pptx -> Clase dada por vista (0 pts)
const resVista = dispatch('calificarClase', {
  token: adminToken,
  id_clase: clsRub.id,
  modalidad: 'vespertina',
  candado_pptx: 'no',
  candado_ia: 'si',
  candado_revision: 'si',
  candado_same: 'na',
  r1_rigor: 25, r2_dominio: 25, r3_benchmarking: 20, r4_estructura: 15, r5_diseno: 10, r6_proceso: 5
});
if (!resVista.ok || resVista.data.calificacion_final !== 0 || resVista.data.estatus !== 'dada por vista') {
  throw new Error('Candado .pptx debió marcar "dada por vista" con 0 pts: ' + JSON.stringify(resVista));
}
// Candado crítico: incumplimiento de Política de IA -> Anulada (0 pts)
const resIA = dispatch('calificarClase', {
  token: adminToken,
  id_clase: clsRub.id,
  modalidad: 'vespertina',
  candado_pptx: 'si',
  candado_ia: 'no',
  candado_revision: 'si',
  candado_same: 'na',
  r1_rigor: 25, r2_dominio: 25, r3_benchmarking: 20, r4_estructura: 15, r5_diseno: 10, r6_proceso: 5
});
if (!resIA.ok || resIA.data.calificacion_final !== 0 || resIA.data.estatus !== 'anulada') {
  throw new Error('Candado IA debió marcar "anulada" con 0 pts: ' + JSON.stringify(resIA));
}
console.log('✓ 24. Rúbrica oficial de clases, jerarquía, candados críticos y edición de estatus verificados');

// 25. Subida de presentación a Drive y exposición de url_presentacion en obtenerTablero
const resSubPres = dispatch('subirPresentacion', {
  token: adminToken,
  id_clase: clsRub.id,
  archivo_nombre: 'Benchmarking_Calidad.pptx',
  archivo_mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  archivo_base64: Buffer.from('PPTX_DUMMY_CONTENT').toString('base64')
});
if (!resSubPres.ok || !resSubPres.data.url_presentacion || !resSubPres.data.url_presentacion.includes('drive.google.com/file/d/')) {
  throw new Error('subirPresentacion debió guardar archivo en Drive y devolver URL: ' + JSON.stringify(resSubPres));
}
const clsConPres = dispatch('obtenerTablero', { token: luisTokenAct }).data.clases.find(c => c.id === clsRub.id);
if (!clsConPres || clsConPres.url_presentacion !== resSubPres.data.url_presentacion || clsConPres.estatus !== 'en revisión') {
  throw new Error('obtenerTablero no devolvió url_presentacion o estatus en revisión: ' + JSON.stringify(clsConPres));
}
console.log('✓ 25. Subida de presentación a Drive y visualización para revisor verificadas');

// 26. Notificaciones Push Firebase (FCM HTTP v1): registro, envío, badge, limpieza UNREGISTERED y baja
scriptProps.FCM_SERVICE_ACCOUNT = JSON.stringify({
  project_id: 'tablero-calidad-issste',
  client_email: 'firebase-adminsdk@tablero-calidad-issste.iam.gserviceaccount.com',
  private_key: '-----BEGIN PRIVATE KEY-----\nMOCK\n-----END PRIVATE KEY-----\n',
  token_uri: 'https://oauth2.googleapis.com/token'
});
const resRegAna = dispatch('registrarTokenPush', {
  token: anaToken,
  token_fcm: 'TOKEN_ANA_VALIDO_ANDROID_PWA_1234567890',
  plataforma: 'Android PWA'
});
if (!resRegAna.ok || !resRegAna.data.registrado) {
  throw new Error('Falló registrarTokenPush para Ana: ' + JSON.stringify(resRegAna));
}
const resRegLuisExp = dispatch('registrarTokenPush', {
  token: luisTokenAct,
  token_fcm: 'TOKEN_EXPIRADO_UNREGISTERED_123456',
  plataforma: 'iOS PWA'
});
if (!resRegLuisExp.ok) {
  throw new Error('Falló registrarTokenPush para Luis: ' + JSON.stringify(resRegLuisExp));
}
fcmRequests.length = 0;
const resAvPush = dispatch('crearAviso', {
  token: adminToken,
  destinatario: 'todos',
  titulo: 'Sesión urgente de calidad',
  mensaje: 'Nos vemos a las 13:00 en aula magna.',
  prioridad: 'urgente'
});
if (!resAvPush.ok) throw new Error('Falló crearAviso para prueba Push: ' + resAvPush.error);
if (fcmRequests.length !== 2) {
  throw new Error('Debieron enviarse 2 peticiones FCM (Ana + Luis), enviadas: ' + fcmRequests.length);
}
const reqAna = fcmRequests.find(r => r.body.message.token === 'TOKEN_ANA_VALIDO_ANDROID_PWA_1234567890');
if (!reqAna || reqAna.auth !== 'Bearer MOCK_OAUTH_TOKEN_FCM' || !reqAna.body.message.data.title.includes('[URGENTE]') || Number(reqAna.body.message.data.badge) < 1) {
  throw new Error('Payload FCM HTTP v1 incorrecto: ' + JSON.stringify(reqAna));
}
// Token UNREGISTERED debió limpiarse automáticamente de DispositivosPush
const tokensRestantes = sheetsData.DispositivosPush.slice(1).map(r => r[1]);
if (tokensRestantes.includes('TOKEN_EXPIRADO_UNREGISTERED_123456') || !tokensRestantes.includes('TOKEN_ANA_VALIDO_ANDROID_PWA_1234567890')) {
  throw new Error('No se purgó el token UNREGISTERED o se borró el válido: ' + JSON.stringify(tokensRestantes));
}
const resProbar = dispatch('probarPush', { token: anaToken });
if (!resProbar.ok || resProbar.data.enviados !== 1) {
  throw new Error('probarPush debió enviar 1 notificación de prueba a Ana: ' + JSON.stringify(resProbar));
}
const resDelTok = dispatch('eliminarTokenPush', { token_fcm: 'TOKEN_ANA_VALIDO_ANDROID_PWA_1234567890' });
if (!resDelTok.ok || !resDelTok.data.eliminado || sheetsData.DispositivosPush.length !== 1) {
  throw new Error('eliminarTokenPush debió remover el token al cerrar sesión: ' + JSON.stringify(resDelTok));
}
console.log('✓ 26. Notificaciones Push Firebase (FCM HTTP v1), badge y limpieza automática verificados');

// 27. Ciclos de residencia (marzo–febrero)
const resBulkCiclos = dispatch('cargarTemarioMasivo', {
  token: adminToken,
  clases: [
    { fecha: '2026-07-10', hora: '13:00', modalidad: 'vespertina', bloque: 'Bloque A', tema: 'Ética médica 2026', grado: 'R1', ponente: 'Ana', asesor: 'Luis' },
    { fecha: '2027-02-20', hora: '13:00', modalidad: 'vespertina', bloque: 'Bloque A', tema: 'Cierre ciclo feb 2027', grado: 'R1', ponente: 'Ana', asesor: 'Luis' },
    { fecha: '2027-03-02', hora: '13:00', modalidad: 'vespertina', bloque: 'Bloque B', tema: 'Inicio ciclo mar 2027', grado: 'R1', ponente: 'Ana', asesor: 'Luis' }
  ],
  notificar: true
});
if (!resBulkCiclos.ok || resBulkCiclos.data.creadas !== 3) {
  throw new Error('Falló cargarTemarioMasivo para prueba de ciclos: ' + JSON.stringify(resBulkCiclos));
}
if (JSON.stringify(resBulkCiclos.data.ciclos) !== JSON.stringify(['2026-2027', '2027-2028'])) {
  throw new Error('Ciclos calculados incorrectos: ' + JSON.stringify(resBulkCiclos.data.ciclos));
}
const dashCic = dispatch('obtenerTablero', { token: adminToken }).data;
const cJul = dashCic.clases.find(c => c.tema === 'Ética médica 2026');
const cFeb = dashCic.clases.find(c => c.tema === 'Cierre ciclo feb 2027');
const cMar = dashCic.clases.find(c => c.tema === 'Inicio ciclo mar 2027');
if (!cJul || cJul.ciclo !== '2026-2027' || !cFeb || cFeb.ciclo !== '2026-2027' || !cMar || cMar.ciclo !== '2027-2028') {
  throw new Error('Diferenciación de ciclos Marzo–Febrero incorrecta: ' + JSON.stringify({ cJul, cFeb, cMar }));
}
console.log('✓ 27. Ciclos de residencia Marzo–Febrero diferenciados correctamente');

// 28. Permisos de Profesor Adjunto (sin permiso_titular) y Titular vs Residentes para editar/eliminar/cargar/reordenar
const resAdjCreate = dispatch('crearProfesorAdjunto', {
  token: adminToken,
  nombre: 'Dra. Adjunta Prueba',
  correo: 'adjunta.clases@issste.gob.mx',
  password: 'Password123',
  permiso_titular: false
});
if (!resAdjCreate.ok) throw new Error('Falló crearProfesorAdjunto: ' + resAdjCreate.error);
const adjLogin = dispatch('login', { correo: 'adjunta.clases@issste.gob.mx', password: 'Password123' });
if (!adjLogin.ok) throw new Error('Falló login de adjunta: ' + adjLogin.error);
const adjToken = adjLogin.data.token;

// Residentes NO deben poder guardar/eliminar/cargar/reordenar
if (dispatch('guardarClase', { token: anaToken, tema: 'No debe', fecha: '2026-08-10' }).ok) {
  throw new Error('Residente R1 no debe poder crear clases');
}
if (dispatch('eliminarClasesMasivo', { token: anaToken, ids_clases: [cJul.id] }).ok) {
  throw new Error('Residente R1 no debe poder eliminar clases masivamente');
}
// Adjunto SÍ puede editar y crear
const resAdjEdit = dispatch('guardarClase', {
  token: adjToken,
  id_clase: cMar.id,
  tema: 'Inicio ciclo mar 2027 (Editado por Adjunto)',
  bloque: 'Bloque B',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2027-03-04',
  hora: '13:00',
  id_expone: idAna,
  id_revisor: idLuis
});
if (!resAdjEdit.ok) throw new Error('Profesor adjunto debe poder editar clases: ' + resAdjEdit.error);
// Adjunto SÍ puede eliminar masivamente
const resAdjBulkDel = dispatch('eliminarClasesMasivo', { token: adjToken, ids_clases: [cMar.id] });
if (!resAdjBulkDel.ok || resAdjBulkDel.data.eliminadas !== 1) {
  throw new Error('Profesor adjunto debe poder eliminar clases: ' + JSON.stringify(resAdjBulkDel));
}
console.log('✓ 28. Permisos de Profesor Adjunto y Titular verificados (Residentes bloqueados)');

// 29. Carga masiva mixta (vespertina + matutina), resolución de nombres y aviso consolidado
const avAntesBulk = sheetsData.Avisos.length;
const resImportMix = dispatch('cargarTemarioMasivo', {
  token: adjToken,
  clases: [
    { fecha: '2026-09-01', hora: '13:00', modalidad: 'Vespertina', bloque: 'Bloque 1', tema: 'Tema Vesp 1', grado: 'R1', ponente: 'Ana', asesor: 'Luis' },
    { fecha: '2026-09-08', hora: '13:00', modalidad: 'Vespertina', bloque: 'Bloque 2', tema: 'Tema Vesp 2', grado: 'R2', ponente: 'Luis', asesor: 'Dra. Adjunta Prueba' },
    { fecha: '2026-09-09', hora: '08:00', modalidad: 'Matutina', bloque: 'Matutinas', tema: 'Tema Matutino 1', grado: 'R1', ponente: 'Ana', asesor: 'Luis' }
  ],
  notificar: true
});
if (!resImportMix.ok || resImportMix.data.creadas !== 3) {
  throw new Error('Falló carga masiva mixta: ' + JSON.stringify(resImportMix));
}
const dashMix = dispatch('obtenerTablero', { token: adminToken }).data;
const cV1 = dashMix.clases.find(c => c.tema === 'Tema Vesp 1');
const cV2 = dashMix.clases.find(c => c.tema === 'Tema Vesp 2');
const cM1 = dashMix.clases.find(c => c.tema === 'Tema Matutino 1');
if (!cV1 || cV1.id_expone !== idAna || cV1.id_revisor !== idLuis || cV1.bloque !== 'Bloque 1') {
  throw new Error('Resolución de nombres o bloque incorrecto en vespertina: ' + JSON.stringify(cV1));
}
if (!cM1 || cM1.modalidad !== 'matutina' || cM1.id_revisor !== '' || cM1.limite_envio !== '' || cM1.limite_retro !== '') {
  throw new Error('Clase matutina debe quedar sin revisor ni plazos de revisión: ' + JSON.stringify(cM1));
}
if (sheetsData.Avisos.length <= avAntesBulk) {
  throw new Error('cargarTemarioMasivo debió generar aviso en Avisos');
}
console.log('✓ 29. Carga masiva mixta, resolución de nombres y aviso consolidado verificados');

// 30. Reordenamiento de bloques/clases + inserción con recorrido y avisos automáticos
const avAntesReord = sheetsData.Avisos.length;
const resReord = dispatch('reordenarClases', {
  token: adjToken,
  motivo: 'Intercambio de bloques',
  items: [
    { id_clase: cV2.id, fecha: '2026-09-01', hora: '13:00', bloque: 'Bloque 2' },
    { es_nueva: true, tema: 'Tema Nuevo Insertado', grado: 'R1', modalidad: 'vespertina', fecha: '2026-09-08', hora: '13:00', bloque: 'Bloque 2', id_expone: idAna, id_revisor: idLuis },
    { id_clase: cV1.id, fecha: '2026-09-15', hora: '13:00', bloque: 'Bloque 1' }
  ],
  notificar: true,
  notificar_general: true
});
if (!resReord.ok || resReord.data.movidas !== 2 || resReord.data.nuevas !== 1) {
  throw new Error('Resultado de reordenarClases incorrecto: ' + JSON.stringify(resReord));
}
const avisosNuevosReord = sheetsData.Avisos.slice(avAntesReord).map(r => r[3] + ' | ' + r[4]).join('\n');
if (!avisosNuevosReord.includes('→') || !avisosNuevosReord.includes('Tema Nuevo Insertado')) {
  throw new Error('No se generaron avisos de fechas movidas y nueva clase: ' + avisosNuevosReord);
}
// Insertar clase y recorrer siguientes desde guardarClase
const resInsRec = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Emergente Recorre',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2026-09-01',
  hora: '13:00',
  id_expone: idAna,
  id_revisor: idLuis,
  insertar_y_recorrer: true
});
if (!resInsRec.ok) throw new Error('Falló guardarClase con insertar_y_recorrer: ' + resInsRec.error);
const dashPostIns = dispatch('obtenerTablero', { token: adminToken }).data;
const cV2Mov = dashPostIns.clases.find(c => c.id === cV2.id);
if (!cV2Mov || cV2Mov.fecha !== '2026-09-08') {
  throw new Error('cV2 debió recorrerse al 2026-09-08 tras insertar en 2026-09-01: ' + JSON.stringify(cV2Mov));
}
console.log('✓ 30. Reordenamiento de bloques, inserción con recorrido y avisos automáticos verificados');

// 31. Flujo de clases matutinas (sin revisión previa ni retroalimentación, solo impartida / no impartida)
if (dispatch('enviarPresentacion', { token: anaToken, id_clase: cM1.id }).ok) {
  throw new Error('enviarPresentacion debe bloquearse para clases matutinas');
}
if (dispatch('registrarRetroalimentacion', { token: adminToken, id_clase: cM1.id, resultado: 'corrección', observaciones: 'No aplica' }).ok) {
  throw new Error('registrarRetroalimentacion debe bloquearse para clases matutinas');
}
const resSubMat = dispatch('subirPresentacion', {
  token: anaToken,
  id_clase: cM1.id,
  url_presentacion: 'https://docs.google.com/presentation/d/MATUTINA_TEST/view',
  nombre_archivo: 'Matutina.pptx'
});
if (!resSubMat.ok || resSubMat.data.estatus !== 'programada') {
  throw new Error('subirPresentacion en matutina no debe enviarla a "en revisión": ' + JSON.stringify(resSubMat));
}
const cM1PostSub = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.id === cM1.id);
if (cM1PostSub.intentos !== 0 || cM1PostSub.estatus !== 'programada') {
  throw new Error('Matutina tras subir presentación debe seguir programada con 0 intentos: ' + JSON.stringify(cM1PostSub));
}
const resCalMatNo = dispatch('calificarClase', {
  token: adjToken,
  id_clase: cM1.id,
  modalidad: 'matutina',
  impartida: 'no',
  nota: 'Suspendida por contingencia'
});
if (!resCalMatNo.ok || resCalMatNo.data.estatus !== 'no impartida' || resCalMatNo.data.calificacion_final !== null) {
  throw new Error('Matutina no impartida incorrecta: ' + JSON.stringify(resCalMatNo));
}
const resCalMatSi = dispatch('calificarClase', {
  token: adjToken,
  id_clase: cM1.id,
  modalidad: 'matutina',
  impartida: 'sí',
  nota: 'Impartida en tiempo'
});
if (!resCalMatSi.ok || resCalMatSi.data.estatus !== 'concluida' || resCalMatSi.data.nivel_evaluacion !== 'Impartida' || resCalMatSi.data.calificacion_final !== null) {
  throw new Error('Matutina impartida incorrecta: ' + JSON.stringify(resCalMatSi));
}
console.log('✓ 31. Flujo completo de clases matutinas (sin revisión, solo impartida / no impartida) verificado');

// 32. Carga del Programa Operativo Oficial 2026-2027 (91 clases sin fecha exacta ni falsos pendientes)
const resPO = dispatch('cargarProgramaOperativoOficial', {
  token: adminToken,
  grados: ['R1', 'R2', 'R3'],
  reemplazar_pendientes_ciclo: false,
  notificar: true,
  notificar_general: true
});
if (!resPO.ok || resPO.data.creadas !== 91) {
  throw new Error('Falló cargarProgramaOperativoOficial (esperadas 91): ' + JSON.stringify(resPO));
}
if (resPO.data.por_grado.R1 !== 49 || resPO.data.por_grado.R2 !== 33 || resPO.data.por_grado.R3 !== 9) {
  throw new Error('Conteo por grado del PO incorrecto: ' + JSON.stringify(resPO.data.por_grado));
}
const dashPO = dispatch('obtenerTablero', { token: adminToken }).data;
const clasesPO = dashPO.clases.filter(c => String(c.observaciones || '').startsWith('Programa Operativo Oficial 2026-2027'));
if (clasesPO.length !== 91) {
  throw new Error('No se recuperaron las 91 clases del PO en obtenerTablero: ' + clasesPO.length);
}
if (clasesPO.some(c => c.fecha !== '')) {
  throw new Error('Todas las clases oficiales del PO deben iniciar sin fecha exacta');
}
if (clasesPO.some(c => !c.mes_proyectado || !['T1', 'T2', 'T3', 'T4'].includes(c.trimestre))) {
  throw new Error('Faltan mes_proyectado o trimestre T1-T4 en clases del PO');
}
if (clasesPO.some(c => c.coordinador !== '')) {
  throw new Error('Las clases oficiales no deben asignar coordinadores externos del Word por defecto');
}
const cR1PO = clasesPO.find(c => c.grado === 'R1');
if (!cR1PO || cR1PO.id_expone !== idAna || cR1PO.id_revisor !== idLuis) {
  throw new Error('R1 del PO debió asignarse por jerarquía (ponente R1 Ana, asesor R2 Luis): ' + JSON.stringify(cR1PO));
}
const cR2PO = clasesPO.find(c => c.grado === 'R2');
if (!cR2PO || cR2PO.id_expone !== idLuis || !cR2PO.id_revisor || cR2PO.id_revisor === idLuis) {
  throw new Error('R2 del PO debió asignarse a ponente R2 Luis con asesor de mayor jerarquía: ' + JSON.stringify(cR2PO));
}
const pendientesPrematuros = (dashPO.pendientes || []).filter(p =>
  String(p.titulo || p.accion || '').toLowerCase().includes('enviar presentación') &&
  clasesPO.some(c => c.id === p.id_clase || (p.ref_id && p.ref_id === c.id))
);
if (pendientesPrematuros.length > 0) {
  throw new Error('No deben generarse pendientes prematuros "Enviar presentación" para clases sin fecha exacta: ' + JSON.stringify(pendientesPrematuros));
}
console.log('✓ 32. Carga de Programa Operativo Oficial 2026-2027 (91 clases sin fecha exacta ni falsos pendientes) verificada');

// 33. Alerta excede_proyeccion cuando una clase rebasa el mes límite de su Unidad Didáctica
const claseEtica = clasesPO.find(c => c.grado === 'R1' && c.bloque === 'Ética');
if (!claseEtica || claseEtica.mes_limite_unidad !== '2026-04') {
  throw new Error('No se encontró clase de Ética con mes_limite_unidad 2026-04: ' + JSON.stringify(claseEtica));
}
const resEticaExcede = dispatch('guardarClase', {
  token: adminToken,
  id_clase: claseEtica.id,
  tema: claseEtica.tema,
  bloque: claseEtica.bloque,
  grado: claseEtica.grado,
  modalidad: 'vespertina',
  fecha: '2026-05-10',
  mes_proyectado: '2026-04',
  mes_limite_unidad: '2026-04',
  hora: '13:00',
  id_expone: idAna
});
if (!resEticaExcede.ok) {
  throw new Error('guardarClase en Ética fuera de proyección debió permitirse con advertencia: ' + resEticaExcede.error);
}
const msgEtica = String(resEticaExcede.data && (resEticaExcede.data.mensaje || resEticaExcede.data) || '');
if (!msgEtica.toLowerCase().includes('advertencia') && !msgEtica.toLowerCase().includes('excede') && !msgEtica.toLowerCase().includes('rebas') && !msgEtica.toLowerCase().includes('proyec')) {
  throw new Error('Respuesta de guardarClase debió incluir advertencia de proyección: ' + msgEtica);
}
const claseEticaPost = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.id === claseEtica.id);
if (!claseEticaPost || claseEticaPost.excede_proyeccion !== true) {
  throw new Error('claseEtica debió marcar excede_proyeccion === true en obtenerTablero: ' + JSON.stringify(claseEticaPost));
}
console.log('✓ 33. Detección de exceso sobre mes límite de Unidad Didáctica (excede_proyeccion) verificada');

// 34. Candados de rotación externa (SESEQ) y vacaciones oficiales + excepción forzar_conflicto
const resSolRubi = dispatch('solicitarAcceso', {
  nombre: 'Dra. Rubi Daniela Sotelo Serna',
  correo: 'rubi.sotelo@test.com',
  rol: 'R3',
  password: 'Password123'
});
if (!resSolRubi.ok) throw new Error('Falló solicitarAcceso Rubi: ' + resSolRubi.error);
const idRubi = dispatch('listarUsuarios', { token: adminToken }).data.find(u => u.correo === 'rubi.sotelo@test.com').id;
const resAprRubi = dispatch('resolverSolicitud', { token: adminToken, id: idRubi, aprobar: true });
if (!resAprRubi.ok) throw new Error('Falló aprobar Rubi: ' + resAprRubi.error);

const resLockRot = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Bloqueada Rotación SESEQ',
  grado: 'R3',
  modalidad: 'vespertina',
  fecha: '2026-05-15',
  hora: '13:00',
  id_expone: idRubi
});
if (resLockRot.ok || !(/candado/i.test(resLockRot.error) || /rotaci[oó]n externa/i.test(resLockRot.error))) {
  throw new Error('Debió bloquearse clase en rotación externa SESEQ (2026-05-15): ' + JSON.stringify(resLockRot));
}

const resLockVac = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Bloqueada Vacaciones Oficiales',
  grado: 'R3',
  modalidad: 'vespertina',
  fecha: '2026-07-10',
  hora: '13:00',
  id_expone: idRubi
});
if (resLockVac.ok || !(/candado/i.test(resLockVac.error) || /vacaciones/i.test(resLockVac.error))) {
  throw new Error('Debió bloquearse clase en vacaciones oficiales (2026-07-10): ' + JSON.stringify(resLockVac));
}

const resForzRot = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Excepción Rotación SESEQ',
  grado: 'R3',
  modalidad: 'vespertina',
  fecha: '2026-05-15',
  hora: '13:00',
  id_expone: idRubi,
  forzar_conflicto: true
});
if (!resForzRot.ok) {
  throw new Error('Debió permitirse guardarClase con forzar_conflicto: true: ' + resForzRot.error);
}
const avisosPostForz = dispatch('obtenerTablero', { token: adminToken }).data.avisos || [];
if (!avisosPostForz.some(a => String(a.titulo || '').includes('Excepción autorizada en programación') && a.prioridad === 'urgente')) {
  throw new Error('No se emitió aviso urgente por excepción autorizada en programación');
}
console.log('✓ 34. Candados de rotación externa, vacaciones oficiales y excepción forzar_conflicto verificados');

// 35. Candado bidireccional entre Solicitudes (permiso/vacaciones) y Clases
const resClsAnaPerm = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Candado Permiso Ana',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2026-08-20',
  hora: '13:00',
  id_expone: idAna
});
if (!resClsAnaPerm.ok) throw new Error('Falló programar clase de Ana el 2026-08-20: ' + resClsAnaPerm.error);

const resSolPermAna = dispatch('crearSolicitud', {
  token: anaToken,
  tipo: 'permiso',
  fecha_inicio: '2026-08-19',
  fecha_fin: '2026-08-21',
  motivo: 'Congreso académico'
});
if (!resSolPermAna.ok) throw new Error('Falló crearSolicitud de Ana: ' + resSolPermAna.error);
const msgSolPerm = String(resSolPermAna.data && (resSolPermAna.data.mensaje || resSolPermAna.data) || '');
if (!msgSolPerm.toLowerCase().includes('conflicto')) {
  throw new Error('crearSolicitud debió informar conflicto con clase programada: ' + msgSolPerm);
}
const dashPostSolPerm = dispatch('obtenerTablero', { token: adminToken }).data;
const avisoSolConf = (dashPostSolPerm.avisos || []).find(a => String(a.mensaje || '').includes('Conflicto con') && String(a.mensaje || '').includes('Clase Candado Permiso Ana'));
if (!avisoSolConf) {
  throw new Error('No se encontró aviso a coordinación mencionando "Conflicto con" la clase de Ana');
}
const solAnaObj = (dashPostSolPerm.solicitudes || []).find(s => s.id_usuario === idAna && s.fecha_inicio === '2026-08-19' && s.fecha_fin === '2026-08-21');
if (!solAnaObj) throw new Error('No se encontró solicitud recién creada de Ana en obtenerTablero');

const resAprBloq = dispatch('resolverIncidencia', {
  token: adminToken,
  id_solicitud: solAnaObj.id,
  aprobar: true
});
if (resAprBloq.ok || !String(resAprBloq.error || '').includes('CANDADO DE CLASE:')) {
  throw new Error('resolverIncidencia debió bloquearse con CANDADO DE CLASE: ' + JSON.stringify(resAprBloq));
}

const resAprConf = dispatch('resolverIncidencia', {
  token: adminToken,
  id_solicitud: solAnaObj.id,
  aprobar: true,
  confirmar_conflicto_clase: true
});
if (!resAprConf.ok) throw new Error('resolverIncidencia con confirmar_conflicto_clase debió aprobarse: ' + resAprConf.error);
const avisosPostApr = dispatch('obtenerTablero', { token: adminToken }).data.avisos || [];
if (!avisosPostApr.some(a => a.modulo === 'clases' && a.prioridad === 'urgente' && String(a.titulo || '').includes('Reprogramar clase por permiso aprobada'))) {
  throw new Error('No se creó aviso urgente de reprogramación tras aprobar permiso con confirmar_conflicto_clase');
}

const resClsSobrePerm = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Otra Clase Sobre Permiso Aprobado',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2026-08-20',
  hora: '16:00',
  id_expone: idAna
});
if (resClsSobrePerm.ok || !/permiso|vacaci|candado/i.test(resClsSobrePerm.error)) {
  throw new Error('Debió bloquearse nueva clase para Ana el 2026-08-20 por permiso aprobado activo: ' + JSON.stringify(resClsSobrePerm));
}
console.log('✓ 35. Candado bidireccional entre Solicitudes y Clases verificado');

// 36. Reemplazo total del ciclo oficial + marcado automático de meses pasados + sincronizarConcluidasPasadas
const resPORepl = dispatch('cargarProgramaOperativoOficial', {
  token: adminToken,
  grados: ['R1', 'R2', 'R3'],
  reemplazar_todas_ciclo: true,
  marcar_pasadas_concluidas: true,
  notificar: false
});
if (!resPORepl.ok || resPORepl.data.creadas !== 91) {
  throw new Error('Falló reemplazo total PO: ' + JSON.stringify(resPORepl));
}
const dashPORepl = dispatch('obtenerTablero', { token: adminToken }).data;
const cls2627 = dashPORepl.clases.filter(c => c.ciclo === '2026-2027');
if (cls2627.length !== 91) {
  throw new Error('Tras reemplazar_todas_ciclo deben quedar exactamente 91 clases en 2026-2027, encontradas: ' + cls2627.length);
}
const mesHoyTest = context.fechaHoyISO().slice(0, 7);
const pasadasOfic = cls2627.filter(c => c.mes_proyectado && c.mes_proyectado < mesHoyTest);
if (pasadasOfic.length > 0 && pasadasOfic.some(c => c.estatus !== 'concluida')) {
  throw new Error('Las clases con mes_proyectado anterior al mes actual debieron marcarse como concluidas');
}
const resClsPasada = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Pasada Sin Cerrar Test',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2025-05-10',
  hora: '13:00'
});
if (!resClsPasada.ok) throw new Error('Falló crear clase pasada de prueba: ' + resClsPasada.error);
const resSyncPas = dispatch('sincronizarConcluidasPasadas', { token: adminToken, ciclo: '2025-2026' });
if (!resSyncPas.ok || resSyncPas.data.actualizadas < 1) {
  throw new Error('sincronizarConcluidasPasadas debió cerrar la clase pasada: ' + JSON.stringify(resSyncPas));
}
const clsPasadaPost = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.tema === 'Clase Pasada Sin Cerrar Test');
if (!clsPasadaPost || clsPasadaPost.estatus !== 'concluida') {
  throw new Error('La clase pasada debió quedar en estatus concluida: ' + JSON.stringify(clsPasadaPost));
}
console.log('✓ 36. Reemplazo total del ciclo oficial, meses pasados concluidos y sincronizarConcluidasPasadas verificados');

// 37. cargarRotacionesOficiales con columnas desordenadas (mapeo por encabezado), sin duplicados y bloqueo a residentes
if (dispatch('cargarRotacionesOficiales', { token: anaToken }).ok) {
  throw new Error('Residente NO debe poder sincronizar rotaciones oficiales');
}
const resSyncRot = dispatch('cargarRotacionesOficiales', { token: adminToken, notificar: true });
if (!resSyncRot.ok || resSyncRot.data.rotaciones !== 33 || resSyncRot.data.catalogo !== 21) {
  throw new Error('Falló cargarRotacionesOficiales: ' + JSON.stringify(resSyncRot));
}
const tabPostRot = dispatch('obtenerTablero', { token: adminToken }).data;
if (tabPostRot.rotaciones.length !== 33 || tabPostRot.rotaciones_catalogo.length !== 21) {
  throw new Error('Deben llegar exactamente 33 rotaciones y 21 servicios sin duplicados: ' + JSON.stringify({ r: tabPostRot.rotaciones.length, c: tabPostRot.rotaciones_catalogo.length }));
}
if (tabPostRot.rotaciones.some(r => String(r.id_rotacion).startsWith('EJ'))) {
  throw new Error('No debe colarse EJ-RT1 en rotaciones');
}
const hdrRot = sheetsData.Rotaciones[0];
const idxIdRot = hdrRot.indexOf('id_rotacion');
const idxIdUsu = hdrRot.indexOf('id_usuario');
const idxTipo = hdrRot.indexOf('tipo');
const rot02Sheet = sheetsData.Rotaciones.slice(1).find(r => r[idxIdRot] === 'ROT02');
if (!rot02Sheet || rot02Sheet[idxIdUsu] !== 'U_R3_RUBI' || rot02Sheet[idxTipo] !== 'externa') {
  throw new Error('Escritura por nombre de encabezado incorrecta en Rotaciones: ' + JSON.stringify({ hdrRot, rot02Sheet }));
}
console.log('✓ 37. cargarRotacionesOficiales con encabezados desordenados, catálogo (21) y 38 rotaciones sin duplicados verificados');

// 38. guardarRotacion (alta/edición por Adjunto y Titular), fechas inválidas, traslape y aviso automático
if (dispatch('guardarRotacion', {
  token: anaToken, id_usuario: idAna, tipo: 'intrahospitalaria', servicio: 'Urgencias', fecha_inicio: '2026-03-01', fecha_fin: '2026-03-31'
}).ok) {
  throw new Error('Residente NO debe poder crear rotaciones');
}
const resRotInv = dispatch('guardarRotacion', {
  token: adjToken, id_usuario: idAna, tipo: 'intrahospitalaria', servicio: 'Urgencias', fecha_inicio: '2026-04-30', fecha_fin: '2026-04-01'
});
if (resRotInv.ok) throw new Error('Debió rechazar fecha_fin < fecha_inicio');

const avAntesRot = sheetsData.Avisos.length;
const resRotAlta = dispatch('guardarRotacion', {
  token: adjToken,
  id_usuario: idAna,
  tipo: 'intrahospitalaria',
  hospital: 'HR/HAE León',
  servicio: 'Calidad',
  adscrito: 'Dra. Mariana',
  fecha_inicio: '2027-03-01',
  fecha_fin: '2027-04-30',
  observaciones: 'Rotación inicial ciclo 2027-2028'
});
if (!resRotAlta.ok || !resRotAlta.data.id_rotacion) {
  throw new Error('Adjunto debió poder crear rotación: ' + JSON.stringify(resRotAlta));
}
const idRotAna = resRotAlta.data.id_rotacion;
if (sheetsData.Avisos.length <= avAntesRot) {
  throw new Error('guardarRotacion debió enviar aviso automático al residente');
}
const resRotTras = dispatch('guardarRotacion', {
  token: adminToken,
  id_usuario: idAna,
  tipo: 'intrahospitalaria',
  servicio: 'SAME',
  fecha_inicio: '2027-04-15',
  fecha_fin: '2027-05-31'
});
if (resRotTras.ok || !/traslape/i.test(resRotTras.error)) {
  throw new Error('Debió rechazar traslape de rotaciones para el mismo residente: ' + JSON.stringify(resRotTras));
}
const resRotEdit = dispatch('guardarRotacion', {
  token: adminToken,
  id_rotacion: idRotAna,
  id_usuario: idAna,
  tipo: 'intrahospitalaria',
  hospital: 'HR/HAE León',
  servicio: 'Planeación',
  fecha_inicio: '2027-03-01',
  fecha_fin: '2027-04-30'
});
if (!resRotEdit.ok) throw new Error('Titular debió poder editar rotación: ' + resRotEdit.error);
const tabAnaRotAv = dispatch('obtenerTablero', { token: anaToken }).data;
if (!tabAnaRotAv.avisos.some(a => a.modulo === 'rotaciones' && a.titulo.includes('Planeación'))) {
  throw new Error('Ana no recibió el aviso automático de actualización de rotación');
}
console.log('✓ 38. guardarRotacion (alta/edición), validación de fechas, traslape y avisos verificados');

// 39. Candado de rotación externa ante clases y guardias pendientes + excepción forzar_conflicto
const resClsExtTest = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase en 2027-05-12',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2027-05-12',
  hora: '13:00',
  id_expone: idAna,
  id_revisor: idLuis
});
if (!resClsExtTest.ok) throw new Error('Falló crear clase 2027-05-12: ' + resClsExtTest.error);
sheetsData.Guardias.push(['G-EXT-TEST', '2027-05-18', idAna, 'SAME (15:00-20:00)', 'pendiente', '']);

const resRotExtLock = dispatch('guardarRotacion', {
  token: adminToken,
  id_usuario: idAna,
  tipo: 'externa',
  hospital: 'Hospital Español CDMX',
  servicio: 'Calidad',
  fecha_inicio: '2027-05-01',
  fecha_fin: '2027-06-30'
});
if (resRotExtLock.ok || !String(resRotExtLock.error).includes('CANDADO DE ROTACIÓN EXTERNA:')) {
  throw new Error('Debió bloquear rotación externa por clase y guardia pendientes: ' + JSON.stringify(resRotExtLock));
}
if (!resRotExtLock.error.includes('2027-05-12') || !resRotExtLock.error.includes('guardia')) {
  throw new Error('Mensaje de candado debe mencionar clase y guardia: ' + resRotExtLock.error);
}
const resRotExtForz = dispatch('guardarRotacion', {
  token: adminToken,
  id_usuario: idAna,
  tipo: 'externa',
  hospital: 'Hospital Español CDMX',
  servicio: 'Calidad',
  fecha_inicio: '2027-05-01',
  fecha_fin: '2027-06-30',
  forzar_conflicto: true
});
if (!resRotExtForz.ok) throw new Error('Debió permitir guardar rotación externa con forzar_conflicto: ' + resRotExtForz.error);
const idRotExtAna = resRotExtForz.data.id_rotacion;
const avPostForzRot = dispatch('obtenerTablero', { token: adminToken }).data.avisos;
if (!avPostForzRot.some(a => a.modulo === 'rotaciones' && a.prioridad === 'urgente' && a.titulo.includes('Reprogramación requerida'))) {
  throw new Error('Faltó aviso urgente de reprogramación tras forzar rotación externa');
}
console.log('✓ 39. Candado de rotación externa (clases y guardias) y excepción forzar_conflicto verificados');

// 40. Integración inmediata con candados de Clases y Solicitudes y liberación al eliminarRotacion
const resClsBloqPorRot = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Bloqueada Por Nueva Externa',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2027-06-10',
  hora: '13:00',
  id_expone: idAna
});
if (resClsBloqPorRot.ok || !/rotaci[oó]n externa/i.test(resClsBloqPorRot.error)) {
  throw new Error('Nueva rotación externa debió bloquear guardarClase el 2027-06-10: ' + JSON.stringify(resClsBloqPorRot));
}
const resSolEnExt = dispatch('crearSolicitud', {
  token: anaToken,
  tipo: 'Permiso personal',
  fecha_inicio: '2027-06-05',
  fecha_fin: '2027-06-07',
  motivo: 'Trámite'
});
if (!resSolEnExt.ok || !String(resSolEnExt.data).toLowerCase().includes('rotación externa')) {
  throw new Error('crearSolicitud debió advertir coincidencia con rotación externa: ' + JSON.stringify(resSolEnExt));
}
const resDelRot = dispatch('eliminarRotacion', { token: adjToken, id_rotacion: idRotExtAna });
if (!resDelRot.ok) throw new Error('Adjunto debió poder eliminar rotación: ' + resDelRot.error);
const resClsLibre = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Libre Tras Eliminar Externa',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2027-06-10',
  hora: '13:00',
  id_expone: idAna
});
if (!resClsLibre.ok) {
  throw new Error('Tras eliminarRotacion el candado debió liberarse de inmediato en Clases: ' + resClsLibre.error);
}
console.log('✓ 40. Integración inmediata con candados de Clases, Solicitudes y liberación al eliminarRotacion verificada');

// 41. Rotación internacional en estado "solicitada" -> advertencia (no bloquea); al marcarla "aceptada" -> activa candado (Regla A3)
const resRotIntlSol = dispatch('guardarRotacion', {
  token: adminToken,
  id_usuario: idAna,
  tipo: 'internacional',
  hospital: 'Hospital Clínic de Barcelona',
  pais_ciudad: 'Barcelona, España',
  servicio: 'Calidad y Seguridad',
  estatus_gestion: 'solicitada',
  fecha_solicitud_sede: '2026-07-01',
  requisitos_sede: 'Seguro internacional, pasaporte y carta de aceptación',
  fecha_inicio: '2027-07-01',
  fecha_fin: '2027-08-31'
});
if (!resRotIntlSol.ok || resRotIntlSol.data.estatus_gestion !== 'solicitada') {
  throw new Error('Falló alta de rotación internacional solicitada: ' + JSON.stringify(resRotIntlSol));
}
const idRotIntl = resRotIntlSol.data.id_rotacion;
// Mientras está solicitada, guardarClase NO debe bloquearse
const resClsEnSolic = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Durante Internacional Solicitada',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2027-07-15',
  hora: '13:00',
  id_expone: idAna
});
if (!resClsEnSolic.ok) {
  throw new Error('Rotación internacional en estado "solicitada" no debía bloquear guardarClase: ' + resClsEnSolic.error);
}
// Al cambiar estatus_gestion a "aceptada", ahora sí activa candado de rotación (requiere forzar_conflicto o falla por la clase del 2027-07-15)
const resIntlAceptLock = dispatch('guardarRotacion', {
  token: adminToken,
  id_rotacion: idRotIntl,
  id_usuario: idAna,
  tipo: 'internacional',
  hospital: 'Hospital Clínic de Barcelona',
  pais_ciudad: 'Barcelona, España',
  servicio: 'Calidad y Seguridad',
  estatus_gestion: 'aceptada',
  fecha_inicio: '2027-07-01',
  fecha_fin: '2027-08-31'
});
if (resIntlAceptLock.ok || !String(resIntlAceptLock.error).includes('CANDADO DE ROTACIÓN')) {
  throw new Error('Al marcar internacional como aceptada debió detectar conflicto con clase del 2027-07-15: ' + JSON.stringify(resIntlAceptLock));
}
const resIntlAceptOk = dispatch('guardarRotacion', {
  token: adminToken,
  id_rotacion: idRotIntl,
  id_usuario: idAna,
  tipo: 'internacional',
  hospital: 'Hospital Clínic de Barcelona',
  pais_ciudad: 'Barcelona, España',
  servicio: 'Calidad y Seguridad',
  estatus_gestion: 'aceptada',
  fecha_inicio: '2027-07-01',
  fecha_fin: '2027-08-31',
  forzar_conflicto: true
});
if (!resIntlAceptOk.ok) throw new Error('Falló aceptar rotación internacional con forzar_conflicto: ' + resIntlAceptOk.error);
const resClsBloqIntl = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Bloqueada Por Internacional Aceptada',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2027-08-10',
  hora: '13:00',
  id_expone: idAna
});
if (resClsBloqIntl.ok || !/internacional/i.test(resClsBloqIntl.error)) {
  throw new Error('Rotación internacional aceptada debió bloquear guardarClase el 2027-08-10: ' + JSON.stringify(resClsBloqIntl));
}
console.log('✓ 41. Rotación internacional (solicitada = aviso, aceptada = candado estricto A3) verificada');

// 42. Proyecto de rotación (1ª semana) por residente + carpeta Drive + continuidad por otro residente
const resProy1 = dispatch('guardarProyectoRotacion', {
  token: anaToken,
  id_rotacion: idRotIntl,
  titulo: 'Implementación de rondas de seguridad',
  tipo: 'nuevo',
  avance_pct: 45,
  estatus_proyecto: 'en desarrollo',
  entregables: 'Diagnóstico basal y lista de cotejo',
  pendientes: 'Evaluación post-intervención en segundo periodo'
});
if (!resProy1.ok || !resProy1.data.drive_folder_url || !resProy1.data.drive_folder_url.includes('drive.google.com/drive/folders/')) {
  throw new Error('guardarProyectoRotacion debió crear proyecto y carpeta Drive: ' + JSON.stringify(resProy1));
}
const idProy1 = resProy1.data.id_proyecto;
const folderUrlProy1 = resProy1.data.drive_folder_url;
// Crear rotación para Luis en el mismo servicio y continuar el proyecto de Ana
const resRotLuisCont = dispatch('guardarRotacion', {
  token: adminToken,
  id_usuario: idLuis,
  tipo: 'intrahospitalaria',
  hospital: 'HR/HAE León',
  servicio: 'Calidad y Seguridad',
  fecha_inicio: '2027-09-01',
  fecha_fin: '2027-10-31'
});
if (!resRotLuisCont.ok) throw new Error('Falló crear rotación de Luis: ' + resRotLuisCont.error);
const resProyCont = dispatch('guardarProyectoRotacion', {
  token: luisTokenAct,
  id_rotacion: resRotLuisCont.data.id_rotacion,
  proyecto_padre_id: idProy1,
  titulo: 'Implementación de rondas de seguridad (Fase 2)',
  avance_pct: 80,
  estatus_proyecto: 'en desarrollo'
});
if (!resProyCont.ok || resProyCont.data.tipo !== 'continuidad' || resProyCont.data.drive_folder_url !== folderUrlProy1) {
  throw new Error('Proyecto de continuidad debió heredar tipo continuidad y carpeta Drive del proyecto padre: ' + JSON.stringify(resProyCont));
}
console.log('✓ 42. Proyecto de rotación, creación de carpeta Drive y continuidad entre residentes verificados');

// 43. Evidencias y requisitos flexibles (estilo Expedientes) en carpeta Drive + eliminación
const resEvid1 = dispatch('subirEvidenciaRotacion', {
  token: anaToken,
  id_rotacion: idRotIntl,
  rubro: 'Carta de aceptación sede',
  categoria: 'requisito_sede',
  titulo: 'Carta de aceptación Hospital Clínic',
  archivo_nombre: 'carta_aceptacion.pdf',
  archivo_mime: 'application/pdf',
  archivo_base64: Buffer.from('PDF_CARTA_ACEPTACION').toString('base64')
});
if (!resEvid1.ok || !resEvid1.data.url || !resEvid1.data.drive_file_id) {
  throw new Error('subirEvidenciaRotacion debió subir archivo a carpeta Drive: ' + JSON.stringify(resEvid1));
}
const tabConEvid = dispatch('obtenerTablero', { token: anaToken }).data;
if (!tabConEvid.evidencias_rotacion.some(e => e.id_evidencia === resEvid1.data.id_evidencia && e.rubro === 'Carta de aceptación sede')) {
  throw new Error('obtenerTablero no expuso la nueva evidencia en evidencias_rotacion');
}
const resDelEv = dispatch('eliminarEvidenciaRotacion', { token: anaToken, id_evidencia: resEvid1.data.id_evidencia });
if (!resDelEv.ok) throw new Error('Residente debió poder eliminar su propia evidencia: ' + resDelEv.error);
console.log('✓ 43. Subida de evidencias/requisitos flexibles a Drive y eliminación verificadas');

// 44. Cierre de rotación por admin: calificación final, conformidad, rúbrica firmada a Drive y aviso al residente
if (dispatch('registrarCierreRotacion', { token: anaToken, id_rotacion: idRotIntl, calificacion_final: 10 }).ok) {
  throw new Error('Residente no debe poder ejecutar registrarCierreRotacion');
}
const resCierre = dispatch('registrarCierreRotacion', {
  token: adminToken,
  id_rotacion: idRotIntl,
  calificacion_final: 9.6,
  conformidad_responsable: 'conforme',
  nota_conformidad: 'Excelente desempeño y entrega documentada para continuidad',
  estatus_proyecto: 'continuidad_pendiente',
  pendientes_proyecto: 'Aplicar segunda medición en trimestre siguiente',
  rubrica_nombre: 'rubrica_firmada_barcelona.pdf',
  rubrica_mime: 'application/pdf',
  rubrica_base64: Buffer.from('PDF_RUBRICA_FIRMADA').toString('base64')
});
if (!resCierre.ok || resCierre.data.calificacion_final !== 9.6 || !resCierre.data.rubrica_url) {
  throw new Error('Falló registrarCierreRotacion: ' + JSON.stringify(resCierre));
}
const tabPostCierre = dispatch('obtenerTablero', { token: anaToken }).data;
const rotCerrada = tabPostCierre.rotaciones.find(r => r.id_rotacion === idRotIntl);
const proyCerrado = tabPostCierre.proyectos_rotacion.find(p => p.id_proyecto === idProy1);
if (!rotCerrada || Number(rotCerrada.calificacion_final) !== 9.6 || rotCerrada.conformidad_responsable !== 'conforme' || !rotCerrada.rubrica_url) {
  throw new Error('obtenerTablero no reflejó cierre/calificación/conformidad/rúbrica: ' + JSON.stringify(rotCerrada));
}
if (!proyCerrado || proyCerrado.estatus_proyecto !== 'continuidad_pendiente') {
  throw new Error('Proyecto no actualizó estatus_proyecto a continuidad_pendiente: ' + JSON.stringify(proyCerrado));
}
if (!tabPostCierre.avisos.some(a => a.modulo === 'rotaciones' && a.titulo.includes('Cierre y evaluación'))) {
  throw new Error('Residente no recibió aviso automático del cierre de rotación');
}
console.log('✓ 44. Cierre de rotación (calificación, conformidad, rúbrica a Drive, continuidad y aviso) verificado');

// 45. Directorio hospitalario dinámico + evaluación oficial (Cédula 1 y 2) + sincronización a Expediente y Calificaciones
const tabDir = dispatch('obtenerTablero', { token: adminToken }).data;
if (!Array.isArray(tabDir.directorio_hospital) || tabDir.directorio_hospital.length < 2) {
  throw new Error('obtenerTablero debió exponer directorio_hospital dinámico: ' + JSON.stringify(tabDir.directorio_hospital));
}
if (!tabDir.directorio_hospital.some(d => d.nombre_completo.includes('Osvaldo Rafael Ramírez Ibarra') && d.puesto.includes('Enseñanza'))) {
  throw new Error('directorio_hospital no parseó correctamente título, nombre y puesto');
}
const resEvalOfic = dispatch('registrarCierreRotacion', {
  token: adminToken,
  id_rotacion: idRotIntl,
  conformidad_responsable: 'conforme',
  nota_conformidad: 'Cédula oficial completa',
  evaluacion_json: {
    profesor_evalua: 'Dr. Osvaldo Rafael Ramírez Ibarra',
    fecha_evaluacion: '2027-08-31',
    cedula1: { d1: 'A', d2: 'A', d3: 'B' }, // (10+10+9)/3 = 9.7
    cedula2: { v1: 'Excl', v2: 'Bien', h1: 'Excl' } // (10+8+10)/3 = 9.3
  }
});
if (!resEvalOfic.ok || resEvalOfic.data.calif_cedula1 !== 9.7 || resEvalOfic.data.calif_cedula2 !== 9.3 || resEvalOfic.data.calificacion_final !== 9.5) {
  throw new Error('Cálculo automático de Cédula 1/2 y promedio final incorrecto: ' + JSON.stringify(resEvalOfic));
}
const tabPostEv = dispatch('obtenerTablero', { token: anaToken }).data;
const evEnExp = (tabPostEv.evaluaciones_trimestrales || []).find(e => e.id === 'EVROT-' + idRotIntl);
if (!evEnExp || Number(evEnExp.resultado) !== 9.5 || !['junio', 'septiembre', 'noviembre', 'febrero'].includes(evEnExp.periodo)) {
  throw new Error('La evaluación de rotación debió sincronizarse en Evaluaciones_trimestrales con periodo válido: ' + JSON.stringify(tabPostEv.evaluaciones_trimestrales));
}
const calEnHoja = sheetsData.Calificaciones.slice(1).find(r => r[3] === 'rotación' && r[4] === idRotIntl);
if (!calEnHoja || Number(calEnHoja[5]) !== 9.5) {
  throw new Error('La evaluación de rotación debió sincronizarse en la hoja Calificaciones con actividad "rotación": ' + JSON.stringify(sheetsData.Calificaciones));
}
console.log('✓ 45. Directorio hospitalario dinámico, cédulas oficiales interactivas y sincronización con Expediente y Calificaciones verificados');

// 46. fecha_oficio editable en guardarRotacion + actualización y restauración de hoja membretada (solo Titular/Adjunto)
const resFechaOf = dispatch('guardarRotacion', {
  token: adminToken,
  id_rotacion: idRotIntl,
  id_usuario: idAna,
  tipo: 'internacional',
  hospital: 'Hospital Clínic de Barcelona',
  servicio: 'Calidad y Seguridad',
  estatus_gestion: 'aceptada',
  fecha_inicio: '2027-07-01',
  fecha_fin: '2027-08-31',
  fecha_oficio: '2027-06-25',
  forzar_conflicto: true
});
if (!resFechaOf.ok) throw new Error('Falló actualizar fecha_oficio: ' + resFechaOf.error);
const rotFechaCheck = dispatch('obtenerTablero', { token: adminToken }).data.rotaciones.find(r => r.id_rotacion === idRotIntl);
if (!rotFechaCheck || rotFechaCheck.fecha_oficio !== '2027-06-25') {
  throw new Error('fecha_oficio no se persistió correctamente: ' + JSON.stringify(rotFechaCheck));
}
// Residente NO puede cambiar hoja membretada
if (dispatch('subirMembreteOficio', { token: anaToken, anio_etiqueta: '2027', archivo_base64: Buffer.from('PNG').toString('base64'), archivo_mime: 'image/png', archivo_nombre: 'm2027.png' }).ok) {
  throw new Error('Residente no debe poder actualizar la hoja membretada');
}
// Adjunto/Titular SÍ puede actualizar y restaurar la hoja membretada
const resMem = dispatch('subirMembreteOficio', {
  token: adjToken,
  anio_etiqueta: '2027',
  archivo_base64: Buffer.from('FAKE_PNG_2027').toString('base64'),
  archivo_mime: 'image/png',
  archivo_nombre: 'hoja_membretada_2027.png'
});
if (!resMem.ok || !resMem.data.url || !resMem.data.url.includes('lh3.googleusercontent.com/d/') || resMem.data.anio !== '2027') {
  throw new Error('Falló subirMembreteOficio: ' + JSON.stringify(resMem));
}
const tabConMem = dispatch('obtenerTablero', { token: adminToken }).data;
if (!tabConMem.membrete_oficio || tabConMem.membrete_oficio.url !== resMem.data.url || tabConMem.membrete_oficio.anio !== '2027') {
  throw new Error('obtenerTablero no expuso membrete_oficio actualizado: ' + JSON.stringify(tabConMem.membrete_oficio));
}
const resMemReset = dispatch('subirMembreteOficio', { token: adminToken, restaurar_default: true });
if (!resMemReset.ok || resMemReset.data.url !== '') {
  throw new Error('Falló restaurar hoja membretada por defecto: ' + JSON.stringify(resMemReset));
}
console.log('✓ 46. fecha_oficio editable y actualización/restauración de hoja membretada (Titular/Adjunto) verificados');

// 47. Evaluación de la rotación por el residente (360°): permisos, promedio objetivo 1-5 y alerta urgente si no recomienda sede
// Luis NO puede evaluar la rotación de Ana
if (dispatch('guardarEvaluacionResidenteRotacion', {
  token: luisTokenAct,
  id_rotacion: idRotIntl,
  criterios: { aprendizaje: 4 },
  recomienda: 'si_mantener'
}).ok) {
  throw new Error('Un residente no debe poder evaluar la rotación de otro residente');
}
// Ana (dueña de la rotación ya evaluada por el responsable) evalúa la sede y marca no_recomendar
const resEvRes = dispatch('guardarEvaluacionResidenteRotacion', {
  token: anaToken,
  id_rotacion: idRotIntl,
  criterios: { aprendizaje: 2, acompanamiento: 2, ambiente: 3, proyecto: 2, organizacion: 1 }, // promedio 2.0
  recomienda: 'no_recomendar',
  lo_mejor: 'Buen acceso a casos clínicos',
  por_mejorar: 'Faltó supervisión del responsable asignado'
});
if (!resEvRes.ok || resEvRes.data.eval_residente_calif !== 2 || resEvRes.data.eval_residente_recomienda !== 'no_recomendar') {
  throw new Error('Falló guardarEvaluacionResidenteRotacion: ' + JSON.stringify(resEvRes));
}
const tabEvRes = dispatch('obtenerTablero', { token: adminToken }).data;
const rotConEvRes = tabEvRes.rotaciones.find(r => r.id_rotacion === idRotIntl);
if (!rotConEvRes || Number(rotConEvRes.eval_residente_calif) !== 2 || rotConEvRes.eval_residente_recomienda !== 'no_recomendar') {
  throw new Error('obtenerTablero no expuso evaluación del residente: ' + JSON.stringify(rotConEvRes));
}
if (!tabEvRes.avisos.some(a => a.modulo === 'rotaciones' && a.prioridad === 'urgente' && a.titulo.includes('Alerta de sede'))) {
  throw new Error('Coordinación debió recibir aviso urgente cuando el residente marca no_recomendar');
}
console.log('✓ 47. Evaluación 360° de la rotación por el residente, permisos y alerta de sede a coordinación verificados');

// 48. Cierre de rotación sin proyecto previo: debe guardar pendientes_proyecto creando registro vinculado en Proyectos
const resRotSinProy = dispatch('guardarRotacion', {
  token: adminToken,
  id_usuario: idAna,
  tipo: 'intrahospitalaria',
  hospital: 'HR/HAE León',
  servicio: 'Farmacia',
  fecha_inicio: '2027-11-01',
  fecha_fin: '2027-12-31'
});
if (!resRotSinProy.ok) throw new Error('Falló crear rotación sin proyecto: ' + resRotSinProy.error);
const idRotSinP = resRotSinProy.data.id_rotacion;
const resCierreSinP = dispatch('registrarCierreRotacion', {
  token: adminToken,
  id_rotacion: idRotSinP,
  calificacion_final: 9.8,
  conformidad_responsable: 'conforme',
  estatus_proyecto: 'continuidad_pendiente',
  nota_conformidad: 'Buen trabajo',
  pendientes_proyecto: 'Completar indicador de abasto en siguiente bimestre'
});
if (!resCierreSinP.ok) throw new Error('Falló cerrar rotación sin proyecto previo: ' + resCierreSinP.error);
const tabSinP = dispatch('obtenerTablero', { token: adminToken }).data;
const proyAuto = tabSinP.proyectos_rotacion.find(p => p.id_rotacion === idRotSinP);
if (!proyAuto || proyAuto.pendientes !== 'Completar indicador de abasto en siguiente bimestre' || proyAuto.estatus_proyecto !== 'continuidad_pendiente') {
  throw new Error('Debió persistir pendientes_proyecto creando registro automático en Proyectos: ' + JSON.stringify(proyAuto));
}
console.log('✓ 48. Guardado automático de pendientes_proyecto al cerrar rotación sin proyecto previo verificado');

// 49. Escritura en bloque (actualizar) y caché de lectura por petición en obtenerTablero sin datos obsoletos
const tabAntesPerf = dispatch('obtenerTablero', { token: adminToken }).data;
const rotPerf = tabAntesPerf.rotaciones.find(r => r.id_rotacion === idRotSinP);
if (!rotPerf) throw new Error('No se encontró la rotación para probar escritura en bloque');
const resEditPerf = dispatch('guardarRotacion', {
  token: adminToken,
  id_rotacion: idRotSinP,
  id_usuario: idAna,
  tipo: 'intrahospitalaria',
  hospital: 'HR/HAE León',
  servicio: 'Farmacia',
  adscrito: 'Dra. Prueba Batch',
  adscrito_puesto: 'Jefa de Farmacia',
  observaciones: 'Actualización en bloque verificada',
  fecha_inicio: '2027-11-01',
  fecha_fin: '2027-12-31'
});
if (!resEditPerf.ok) throw new Error('Falló edición en bloque de rotación: ' + resEditPerf.error);
const tabDespuesPerf = dispatch('obtenerTablero', { token: adminToken }).data;
const rotPerfPost = tabDespuesPerf.rotaciones.find(r => r.id_rotacion === idRotSinP);
if (!rotPerfPost || rotPerfPost.adscrito !== 'Dra. Prueba Batch' || rotPerfPost.adscrito_puesto !== 'Jefa de Farmacia' || rotPerfPost.observaciones !== 'Actualización en bloque verificada') {
  throw new Error('Escritura en bloque o invalidación de caché falló: ' + JSON.stringify(rotPerfPost));
}
if (Number(rotPerfPost.calificacion_final) !== 9.8) {
  throw new Error('Escritura en bloque sobrescribió columna no modificada (calificacion_final): ' + JSON.stringify(rotPerfPost));
}
console.log('✓ 49. Escritura en bloque (setValues) y caché por petición en obtenerTablero verificados sin datos obsoletos');

// 50. obtenerTablero expone calificaciones, config_calificaciones y escalera_sanciones con aislamiento por rol
const tabCalAdmin = dispatch('obtenerTablero', { token: adminToken }).data;
const cfgDef = tabCalAdmin.config_calificaciones;
if (!cfgDef || cfgDef.ponderacion_evaluacion !== 0.4 || cfgDef.ponderacion_proyecto !== 0.2 || cfgDef.ponderacion_actividades !== 0.1 || cfgDef.ponderacion_sesiones !== 0.1 || cfgDef.ponderacion_competencias !== 0.2) {
  throw new Error('Ponderaciones por defecto incorrectas: ' + JSON.stringify(cfgDef));
}
if (cfgDef.calificacion_aprobatoria !== 8 || cfgDef.penalizacion_llamada_atencion !== 0.2 || cfgDef.penalizacion_extranamiento !== 0.5 || cfgDef.penalizacion_nota_mala !== 1.0 || cfgDef.penalizacion_maxima !== 3.0) {
  throw new Error('Parámetros de aprobación/penalización por defecto incorrectos: ' + JSON.stringify(cfgDef));
}
if (!Array.isArray(tabCalAdmin.escalera_sanciones) || tabCalAdmin.escalera_sanciones.length !== 4) {
  throw new Error('escalera_sanciones debe tener 4 niveles oficiales: ' + JSON.stringify(tabCalAdmin.escalera_sanciones));
}
if (!Array.isArray(tabCalAdmin.calificaciones)) {
  throw new Error('obtenerTablero debe incluir el arreglo calificaciones');
}
// Agregar un registro KEXT para Luis y comprobar que Ana no lo ve
const resKextLuis = dispatch('guardarCalificacionExtra', {
  token: adminToken,
  id_usuario: idLuis,
  periodo: '2026-2027',
  trimestre: 'junio',
  actividad: 'tarea',
  id_referencia: 'TAREA-LUIS-ISO',
  puntaje: 9.1,
  peso: 1
});
if (!resKextLuis.ok) throw new Error('Falló alta de calificación para prueba de aislamiento: ' + resKextLuis.error);
const tabCalAna = dispatch('obtenerTablero', { token: anaToken }).data;
if (tabCalAna.calificaciones.some(k => k.id_usuario === idLuis)) {
  throw new Error('Residente Ana no debe ver calificaciones de Luis');
}
console.log('✓ 50. obtenerTablero expone calificaciones, config oficial y escalera_sanciones con aislamiento por rol');

// 51. guardarConfigCalificaciones: permisos, validación de suma = 100%, guardado y restauración oficial
if (dispatch('guardarConfigCalificaciones', { token: anaToken, en_porcentaje: true, ponderacion_evaluacion: 40, ponderacion_proyecto: 20, ponderacion_actividades: 10, ponderacion_sesiones: 10, ponderacion_competencias: 20 }).ok) {
  throw new Error('Residente no debe poder modificar ponderaciones');
}
if (dispatch('guardarConfigCalificaciones', { token: adminToken, en_porcentaje: true, ponderacion_evaluacion: 50, ponderacion_proyecto: 20, ponderacion_actividades: 10, ponderacion_sesiones: 10, ponderacion_competencias: 20 }).ok) {
  throw new Error('Debe rechazar ponderaciones cuya suma sea distinta de 100%');
}
const resCfgMod = dispatch('guardarConfigCalificaciones', {
  token: adminToken,
  en_porcentaje: true,
  ponderacion_evaluacion: 35,
  ponderacion_proyecto: 25,
  ponderacion_actividades: 10,
  ponderacion_sesiones: 10,
  ponderacion_competencias: 20,
  calificacion_aprobatoria: 7.5,
  penalizacion_llamada_atencion: 0.3,
  penalizacion_extranamiento: 0.6,
  penalizacion_nota_mala: 1.2,
  penalizacion_maxima: 2.5
});
if (!resCfgMod.ok || resCfgMod.data.config_calificaciones.ponderacion_evaluacion !== 0.35 || resCfgMod.data.config_calificaciones.calificacion_aprobatoria !== 7.5) {
  throw new Error('guardarConfigCalificaciones no actualizó Config correctamente: ' + JSON.stringify(resCfgMod));
}
const resCfgRest = dispatch('guardarConfigCalificaciones', {
  token: adminToken,
  en_porcentaje: true,
  ponderacion_evaluacion: 40,
  ponderacion_proyecto: 20,
  ponderacion_actividades: 10,
  ponderacion_sesiones: 10,
  ponderacion_competencias: 20,
  calificacion_aprobatoria: 8,
  penalizacion_llamada_atencion: 0.2,
  penalizacion_extranamiento: 0.5,
  penalizacion_nota_mala: 1.0,
  penalizacion_maxima: 3.0
});
if (!resCfgRest.ok) throw new Error('Falló restauración de ponderaciones oficiales: ' + resCfgRest.error);
const tabCfgPost = dispatch('obtenerTablero', { token: adminToken }).data;
if (tabCfgPost.config_calificaciones.ponderacion_proyecto !== 0.2 || tabCfgPost.config_calificaciones.penalizacion_maxima !== 3.0) {
  throw new Error('Configuración restaurada no se reflejó en obtenerTablero');
}
console.log('✓ 51. guardarConfigCalificaciones valida permisos y suma 100%, guarda y restaura Config correctamente');

// 52. guardarBoletaTrimestral: Cédula oficial 2 páginas, sincronización EVEX-* sin duplicar EVROT-* e idempotencia
const avAntesBol = sheetsData.Avisos.length;
const resBol1 = dispatch('guardarBoletaTrimestral', {
  token: adminToken,
  id_usuario: idAna,
  ciclo: '2026-2027',
  periodo: 'junio',
  grado: 'R1',
  rubros: { examen: 9.0, proyecto: 9.5, actividades: 10, sesiones: '', competencias: 9.0 },
  sesiones_rubrica: { s1: 'Excl', s2: 'Excl', s3: 'Bien', s4: 'Excl', s5: 'Excl', s6: 'Bien', s7: 'Excl', s8: 'Excl', s9: 'Excl', s10: 'Excl', s11: 'Excl' },
  penalizacion: 0.2,
  servicio: 'Calidad Hospitalaria',
  profesor_evalua: 'Dra. Adjunta Prueba',
  profesor_titular: 'Dra. Titular Prueba',
  residente_mayor_jerarquia: 'Dra. R3 Prueba',
  fecha_evaluacion: '2026-06-25',
  observaciones: 'Excelente desempeño trimestral'
});
if (!resBol1.ok) throw new Error('Falló guardarBoletaTrimestral: ' + resBol1.error);
const idBolAna = 'BOLETA-2026-2027-junio-' + idAna;
if (resBol1.data.id_calif !== idBolAna || resBol1.data.boleta.reactivos_pag2 !== 11 || resBol1.data.boleta.rubros.sesiones === '') {
  throw new Error('Boleta oficial no calculó reactivos Página 2 correctamente: ' + JSON.stringify(resBol1.data));
}
// Verificar idempotencia al volver a guardar el mismo periodo
const cntBolAntes = sheetsData.Calificaciones.filter(r => r[0] === idBolAna).length;
const resBol2 = dispatch('guardarBoletaTrimestral', {
  token: adminToken,
  id_usuario: idAna,
  ciclo: '2026-2027',
  periodo: 'junio',
  grado: 'R1',
  rubros: { examen: 9.2, proyecto: 9.5, actividades: 10, sesiones: 9.6, competencias: 9.0 },
  sesiones_rubrica: { s1: 'Excl', s2: 'Excl' },
  penalizacion: 0.2,
  fecha_evaluacion: '2026-06-26',
  observaciones: 'Actualización de boleta'
});
if (!resBol2.ok) throw new Error('Falló actualización idempotente de boleta: ' + resBol2.error);
const cntBolDesp = sheetsData.Calificaciones.filter(r => r[0] === idBolAna).length;
if (cntBolAntes !== 1 || cntBolDesp !== 1) {
  throw new Error('guardarBoletaTrimestral duplicó filas de boleta: antes=' + cntBolAntes + ', desp=' + cntBolDesp);
}
const tabBolPost = dispatch('obtenerTablero', { token: adminToken }).data;
const evExAna = tabBolPost.evaluaciones_trimestrales.find(e => e.id === 'EVEX-2026-2027-junio-' + idAna);
if (!evExAna || Number(evExAna.resultado) !== 9.2 || evExAna.es_rotacion !== false) {
  throw new Error('No se sincronizó EVEX-* en Evaluaciones_trimestrales: ' + JSON.stringify(evExAna));
}
const avisoCal = tabBolPost.avisos.find(a => a.modulo === 'calificaciones' && a.destinatario === idAna);
if (!avisoCal || sheetsData.Avisos.length <= avAntesBol) {
  throw new Error('Debió generarse un aviso con modulo=calificaciones al guardar boleta');
}
console.log('✓ 52. guardarBoletaTrimestral guarda Cédula oficial 2 págs, sincroniza EVEX-*, avisa y es idempotente');

// 53. guardarCalificacionExtra y eliminarCalificacionExtra: CRUD, permisos y protección KROT-*
if (dispatch('guardarCalificacionExtra', { token: anaToken, id_usuario: idAna, actividad: 'tarea', puntaje: 10 }).ok) {
  throw new Error('Residente no debe poder crear calificaciones adicionales');
}
const resExtNew = dispatch('guardarCalificacionExtra', {
  token: adminToken,
  id_usuario: idAna,
  periodo: '2026-2027',
  trimestre: 'septiembre',
  actividad: 'tarea',
  id_referencia: 'INF-KPI',
  puntaje: 8.8,
  peso: 1,
  observaciones: 'Entrega puntual'
});
if (!resExtNew.ok) throw new Error('Falló guardarCalificacionExtra (alta): ' + resExtNew.error);
const idExt = resExtNew.data.id_calif;
const resExtEdit = dispatch('guardarCalificacionExtra', {
  token: adminToken,
  id_calif: idExt,
  id_usuario: idAna,
  periodo: '2026-2027',
  trimestre: 'septiembre',
  actividad: 'tarea',
  id_referencia: 'INF-KPI',
  puntaje: 9.4,
  peso: 1.5,
  observaciones: 'Actualizada'
});
if (!resExtEdit.ok) throw new Error('Falló guardarCalificacionExtra (edición): ' + resExtEdit.error);
const tabExtCheck = dispatch('obtenerTablero', { token: adminToken }).data;
const kExtRow = tabExtCheck.calificaciones.find(k => k.id === idExt);
if (!kExtRow || kExtRow.puntaje !== 9.4 || kExtRow.peso !== 1.5 || kExtRow.observaciones !== 'Actualizada') {
  throw new Error('Edición de calificación extra no persistió: ' + JSON.stringify(kExtRow));
}
if (dispatch('eliminarCalificacionExtra', { token: adminToken, id_calif: 'KROT-' + idRotSinP }).ok) {
  throw new Error('No debe permitir eliminar un registro KROT-* desde Calificaciones');
}
const resExtDel = dispatch('eliminarCalificacionExtra', { token: adminToken, id_calif: idExt });
if (!resExtDel.ok) throw new Error('Falló eliminarCalificacionExtra: ' + resExtDel.error);
if (dispatch('obtenerTablero', { token: adminToken }).data.calificaciones.some(k => k.id === idExt)) {
  throw new Error('La calificación extra eliminada sigue apareciendo en obtenerTablero');
}
console.log('✓ 53. guardarCalificacionExtra / eliminarCalificacionExtra y protección de KROT-* verificados');

// 54. registrarEvaluacion por encabezado con ciclo, actualización por id_eval y diferenciación de EVROT-*
const resEv1 = dispatch('registrarEvaluacion', {
  token: adminToken,
  id_usuario: idAna,
  periodo: 'noviembre',
  grado: 'R1',
  temas: 'Indicadores y calidad',
  fecha_aplicacion: '2026-11-20',
  resultado: 8.6
});
if (!resEv1.ok) throw new Error('Falló registrarEvaluacion: ' + resEv1.error);
const idEv1 = resEv1.data.id;
const resEvUpd = dispatch('registrarEvaluacion', {
  token: adminToken,
  id_eval: idEv1,
  id_usuario: idAna,
  periodo: 'noviembre',
  grado: 'R1',
  temas: 'Indicadores y calidad (revisión)',
  fecha_aplicacion: '2026-11-21',
  resultado: 9.1
});
if (!resEvUpd.ok || resEvUpd.data.id !== idEv1) throw new Error('Falló actualización de registrarEvaluacion por id_eval');
const tabEv54 = dispatch('obtenerTablero', { token: adminToken }).data;
const evAcad54 = tabEv54.evaluaciones_trimestrales.find(e => e.id === idEv1);
const evRot54 = tabEv54.evaluaciones_trimestrales.find(e => e.id.indexOf('EVROT-') === 0);
if (!evAcad54 || evAcad54.ciclo !== '2026-2027' || Number(evAcad54.resultado) !== 9.1 || evAcad54.es_rotacion !== false) {
  throw new Error('Evaluación académica con ciclo incorrecta: ' + JSON.stringify(evAcad54));
}
if (!evRot54 || evRot54.es_rotacion !== true) {
  throw new Error('Evaluación EVROT-* debe marcarse con es_rotacion: true: ' + JSON.stringify(evRot54));
}
console.log('✓ 54. registrarEvaluacion por encabezado con ciclo y separación de EVROT-* verificados');

// 55. Actividad de la clase: toggle No/Sí, título, descripción, involucrados, carpeta Drive y avisos
const clsActTarget = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.id_expone === idAna);
if (!clsActTarget) throw new Error('No se encontró clase de Ana para probar actividad');
const resActNo = dispatch('guardarActividadClase', {
  token: adminToken,
  id_clase: clsActTarget.id,
  requerida: 'no'
});
if (!resActNo.ok || resActNo.data.actividad_requerida !== 'no') {
  throw new Error('Falló guardarActividadClase (no): ' + JSON.stringify(resActNo));
}
const avAntesAct = sheetsData.Avisos.length;
const resActSi = dispatch('guardarActividadClase', {
  token: adminToken,
  id_clase: clsActTarget.id,
  requerida: 'sí',
  titulo: 'Mapa de riesgos de calidad',
  descripcion: 'Subir matriz de riesgos en formato PDF o XLSX',
  fecha_limite: '2026-12-30',
  involucrados: 'residentes,' + idAna,
  notificar: true
});
if (!resActSi.ok || resActSi.data.actividad_requerida !== 'sí' || !resActSi.data.actividad || !resActSi.data.actividad.drive_folder_url) {
  throw new Error('Falló guardarActividadClase (sí) o no creó carpeta Drive: ' + JSON.stringify(resActSi));
}
if (sheetsData.Avisos.length <= avAntesAct) {
  throw new Error('guardarActividadClase debió generar aviso para los involucrados');
}
const tabAct55 = dispatch('obtenerTablero', { token: anaToken }).data;
const clsActPost = tabAct55.clases.find(c => c.id === clsActTarget.id);
if (!clsActPost || clsActPost.actividad_requerida !== 'sí' || !clsActPost.actividad || clsActPost.actividad.titulo !== 'Mapa de riesgos de calidad') {
  throw new Error('obtenerTablero no expuso actividad de la clase: ' + JSON.stringify(clsActPost));
}
console.log('✓ 55. Actividad de la clase (No/Sí, involucrados, carpeta Drive y avisos) verificada');

// 56. Entregas en actividad de clase: subida de archivo a Drive por involucrado, enlace y eliminación con permisos
const resEntAna = dispatch('subirEntregaActividadClase', {
  token: anaToken,
  id_clase: clsActTarget.id,
  archivo_base64: Buffer.from('Contenido PDF prueba actividad').toString('base64'),
  archivo_nombre: 'matriz_riesgos_ana.pdf',
  archivo_mime: 'application/pdf',
  comentario: 'Entrega completada'
});
if (!resEntAna.ok || !resEntAna.data.entrega || !resEntAna.data.entrega.url) {
  throw new Error('Falló subirEntregaActividadClase con archivo: ' + JSON.stringify(resEntAna));
}
// Ana no debe poder subir una segunda evidencia sin eliminar primero la actual
if (dispatch('subirEntregaActividadClase', { token: anaToken, id_clase: clsActTarget.id, url: 'https://drive.google.com/file/d/dup/view' }).ok) {
  throw new Error('No debe permitir subir una segunda evidencia del mismo usuario sin eliminar la anterior');
}
const resEntLuis = dispatch('subirEntregaActividadClase', {
  token: luisTokenAct,
  id_clase: clsActTarget.id,
  url: 'https://drive.google.com/file/d/entrega_luis/view',
  nombre_archivo: 'Aporte Luis',
  comentario: 'Enlace compartido'
});
if (!resEntLuis.ok || resEntLuis.data.actividad.entregas.length !== 2) {
  throw new Error('Falló segunda entrega por otro residente involucrado: ' + JSON.stringify(resEntLuis));
}
// Ana no debe poder borrar la entrega de Luis
if (dispatch('eliminarEntregaActividadClase', { token: anaToken, id_clase: clsActTarget.id, id_entrega: resEntLuis.data.entrega.id }).ok) {
  throw new Error('Ana no debe poder eliminar la entrega de Luis');
}
// Luis sí puede borrar su propia entrega y luego volver a subir una nueva
const resDelEnt = dispatch('eliminarEntregaActividadClase', {
  token: luisTokenAct,
  id_clase: clsActTarget.id,
  id_entrega: resEntLuis.data.entrega.id
});
if (!resDelEnt.ok || resDelEnt.data.actividad.entregas.length !== 1) {
  throw new Error('Falló eliminarEntregaActividadClase por su autor: ' + JSON.stringify(resDelEnt));
}
const resReupLuis = dispatch('subirEntregaActividadClase', {
  token: luisTokenAct,
  id_clase: clsActTarget.id,
  url: 'https://drive.google.com/file/d/entrega_luis_v2/view',
  nombre_archivo: 'Aporte Luis v2'
});
if (!resReupLuis.ok || resReupLuis.data.actividad.entregas.length !== 2) {
  throw new Error('Luis debió poder subir una nueva evidencia tras eliminar la anterior: ' + JSON.stringify(resReupLuis));
}
console.log('✓ 56. Subida única por usuario, bloqueo de duplicado, eliminación y resubida verificados');

// 57. Organización centralizada en Drive bajo "Tablero de Control Residencia" y separación de presentaciones de clases
const allFolderPaths = Object.keys(driveFolders);
const fueraDeRaiz = allFolderPaths.filter(p => p !== 'Tablero de Control Residencia' && p.indexOf('Tablero de Control Residencia/') !== 0);
if (fueraDeRaiz.length) {
  throw new Error('Todas las carpetas deben crearse dentro de "Tablero de Control Residencia", fuera: ' + JSON.stringify(fueraDeRaiz));
}
const esperadas = [
  'Tablero de Control Residencia/Expedientes Residencia Calidad ISSSTE',
  'Tablero de Control Residencia/Rotaciones y Proyectos Calidad ISSSTE',
  'Tablero de Control Residencia/Clases y Presentaciones Calidad ISSSTE',
  'Tablero de Control Residencia/Actividades Clases Calidad ISSSTE'
];
esperadas.forEach(nom => {
  if (!allFolderPaths.includes(nom)) {
    throw new Error('Falta subcarpeta "' + nom + '" en Drive: ' + JSON.stringify(allFolderPaths));
  }
});
// Verificar que ninguna presentación se guardó dentro de Expedientes del residente
const archivosDrive = Object.values(driveFiles);
if (archivosDrive.some(f => String(f.name || '').includes('[presentaciones_clases]'))) {
  throw new Error('Las presentaciones de clases ya no deben guardarse con prefijo [presentaciones_clases] en Expedientes');
}
console.log('✓ 57. Todas las carpetas Drive centralizadas bajo "Tablero de Control Residencia" y presentaciones separadas de Expedientes');

// 58. Tesis — Permisos por rol (R1-R3, titular y adjunto permitidos; rotante bloqueado)
const resSolRot = dispatch('solicitarAcceso', {
  nombre: 'Dr. Rotante Tesis Bloqueado',
  correo: 'rotante.tesis@issste.gob.mx',
  rol: 'rotante',
  password: 'Password123'
});
if (!resSolRot.ok) throw new Error('Falló alta rotante para prueba 58: ' + resSolRot.error);
const usrRotRow = sheetsData.Usuarios.find(r => r[2] === 'rotante.tesis@issste.gob.mx');
const idRotanteTest = usrRotRow[0];
const resAprRot = dispatch('resolverSolicitud', { token: adminToken, id: idRotanteTest, aprobar: true });
if (!resAprRot.ok) throw new Error('Falló aprobar rotante: ' + resAprRot.error);
const rotLogin = dispatch('login', { correo: 'rotante.tesis@issste.gob.mx', password: 'Password123' });
if (!rotLogin.ok) throw new Error('Falló login rotante: ' + rotLogin.error);
const rotToken = rotLogin.data.token;

const tabRotTesis = dispatch('obtenerTablero', { token: rotToken }).data;
if (!Array.isArray(tabRotTesis.tesis) || tabRotTesis.tesis.length !== 0 || tabRotTesis.catalogo_tesis !== null) {
  throw new Error('Rotante no debe recibir datos ni catálogo de Tesis');
}
if (dispatch('guardarTesis', { token: rotToken, titulo: 'No permitido' }).ok) {
  throw new Error('Rotante no debe poder ejecutar guardarTesis');
}
if (dispatch('subirDocumentoTesis', { token: rotToken, clave_doc: 'protocolo_archivo', url: 'https://drive.google.com/x' }).ok) {
  throw new Error('Rotante no debe poder ejecutar subirDocumentoTesis');
}
const tabAnaTesis0 = dispatch('obtenerTablero', { token: anaToken }).data;
if (!tabAnaTesis0.tesis.some(t => t.id_usuario === idAna) || tabAnaTesis0.tesis.some(t => t.id_usuario === idLuis)) {
  throw new Error('Residente solo debe ver su propia tesis en obtenerTablero');
}
const tabAdmTesis0 = dispatch('obtenerTablero', { token: adminToken }).data;
if (!tabAdmTesis0.tesis.some(t => t.id_usuario === idAna) || !tabAdmTesis0.tesis.some(t => t.id_usuario === idLuis)) {
  throw new Error('Coordinación debe ver las tesis de todos los residentes activos');
}
// Un residente no puede editar la tesis de otro residente si no es su asesor
if (dispatch('guardarTesis', { token: luisTokenAct, id_usuario: idAna, titulo: 'Intrusión' }).ok) {
  throw new Error('Residente ajeno no debe poder editar tesis de otro residente');
}
console.log('✓ 58. Tesis: permisos por rol (R1–R3, titular/adjunto activos; rotante y terceros bloqueados) verificados');

// 59. Tesis — Datos generales, carpeta Drive bajo raíz centralizada y avance real sin inflación por fase
const resTesisBase = dispatch('guardarTesis', {
  token: anaToken,
  titulo: 'Mejora de adherencia a rondas de seguridad en hospitalización',
  linea_investigacion: 'Seguridad del paciente',
  modalidad: 'tradicional',
  diseno_metodologico: 'Cuasiexperimental de mejora continua (PHVA / PDSA)',
  guia_reporte: 'SQUIRE 2.0',
  fase: 'protocolo',
  fecha_siguiente_entrega: '2027-06-30',
  director: {
    id_usuario: '',
    nombre: 'Dra. Mariana Directora',
    especialidad_cedula: 'Calidad Clínica · Céd. 998877',
    adscripcion: 'HR ISSSTE León'
  }
});
if (!resTesisBase.ok || !resTesisBase.data.drive_folder_url) {
  throw new Error('Falló guardarTesis base: ' + JSON.stringify(resTesisBase));
}
if (!Object.keys(driveFolders).some(k => k.startsWith('Tablero de Control Residencia/Tesis Calidad ISSSTE/'))) {
  throw new Error('La carpeta de Tesis debe crearse dentro de "Tablero de Control Residencia/Tesis Calidad ISSSTE/": ' + JSON.stringify(Object.keys(driveFolders)));
}
const pctBase = resTesisBase.data.avance_pct;
if (pctBase <= 0 || pctBase >= 20) {
  throw new Error('Avance real con solo datos base + director (2/24 ≈ 8%) inesperado: ' + pctBase);
}
// Cambiar de protocolo a comités CI/CEI por sí solo NO debe inflar avance_pct
const resTesisFaseSolo = dispatch('guardarTesis', { token: anaToken, fase: 'comités CI/CEI' });
if (!resTesisFaseSolo.ok || resTesisFaseSolo.data.avance_pct !== pctBase) {
  throw new Error('Cambiar fase sin cumplir evidencias no debe inflar avance_pct: ' + JSON.stringify(resTesisFaseSolo));
}
console.log('✓ 59. Tesis: datos generales, carpeta Drive centralizada y avance real sin inflación por fase verificados');

// 60. Tesis — Candado Ético (Frente 1 NOM-012 / NOM-004 + Bioseguridad condicional)
const resBloqEtico = dispatch('guardarTesis', { token: anaToken, fase: 'recolección y análisis' });
if (resBloqEtico.ok || !String(resBloqEtico.error || '').includes('CANDADO ÉTICO')) {
  throw new Error('Debe bloquear paso a "recolección y análisis" sin candado ético completo: ' + JSON.stringify(resBloqEtico));
}
// Subir CI, CEI, Consentimiento y Declaratoria NOM-004 + marcar bioseguridad_aplica = true
dispatch('guardarTesis', {
  token: anaToken,
  frente1: {
    ci_folio: 'CI-2026-001',
    cei_folio: 'CEI-2026-001',
    bioseguridad_aplica: true,
    nivel_riesgo: 'riesgo_minimo',
    justificacion_riesgo: 'Intervención de mejora no invasiva con datos anonimizados.',
    checklist_nom004: {
      confidencialidad: true,
      anonimizacion: true,
      sin_conflicto: true,
      financiamiento_declarado: true
    }
  }
});
const subirPdf = (tok, uid, clave, extra = {}) => dispatch('subirDocumentoTesis', Object.assign({
  token: tok,
  id_usuario: uid,
  clave_doc: clave,
  archivo_base64: Buffer.from('PDF_' + clave).toString('base64'),
  archivo_mime: 'application/pdf',
  archivo_nombre: clave + '.pdf'
}, extra));

if (!subirPdf(anaToken, idAna, 'dictamen_ci').ok) throw new Error('Falló subida CI');
if (!subirPdf(anaToken, idAna, 'dictamen_cei').ok) throw new Error('Falló subida CEI');
if (!subirPdf(anaToken, idAna, 'consentimiento_dispensa').ok) throw new Error('Falló subida consentimiento');
if (!subirPdf(anaToken, idAna, 'declaratoria_nom004').ok) throw new Error('Falló subida declaratoria NOM-004');

// Con bioseguridad_aplica=true, aún debe bloquearse si falta CB
const resBloqCB = dispatch('guardarTesis', { token: anaToken, fase: 'recolección y análisis' });
if (resBloqCB.ok || !String(resBloqCB.error || '').includes('Bioseguridad')) {
  throw new Error('Debe exigir Comité de Bioseguridad cuando bioseguridad_aplica es true: ' + JSON.stringify(resBloqCB));
}
if (!subirPdf(anaToken, idAna, 'dictamen_cb', { folio: 'CB-2026-001' }).ok) throw new Error('Falló subida CB');
// Ahora SÍ debe desbloquear recolección y análisis (aún sin antiplagio, porque antiplagio solo bloquea defensa)
const resUnlockEtico = dispatch('guardarTesis', { token: anaToken, fase: 'recolección y análisis' });
if (!resUnlockEtico.ok || !resUnlockEtico.data.candado_etico_ok) {
  throw new Error('Con Frente 1 previo completo debió desbloquear recolección y análisis: ' + JSON.stringify(resUnlockEtico));
}
console.log('✓ 60. Tesis: candado ético NOM-012 / NOM-004 (incluyendo Bioseguridad condicional) y desbloqueo verificados');

// 61. Tesis — Subida única por slot en Drive, bloqueo duplicado, eliminación a papelera y nueva versión
const resDup = subirPdf(anaToken, idAna, 'dictamen_ci');
if (resDup.ok || !String(resDup.error || '').includes('Elimínalo primero')) {
  throw new Error('No debe permitir sobrescribir archivo existente sin eliminarlo primero: ' + JSON.stringify(resDup));
}
const docCiActual = dispatch('obtenerTablero', { token: anaToken }).data.tesis.find(t => t.id_usuario === idAna).detalle.documentos.find(d => d.clave_doc === 'dictamen_ci');
const fileIdCiPrev = docCiActual.drive_file_id;
const resDelCi = dispatch('eliminarDocumentoTesis', { token: anaToken, id_usuario: idAna, id_doc: docCiActual.id_doc });
if (!resDelCi.ok) throw new Error('Falló eliminarDocumentoTesis: ' + resDelCi.error);
if (!driveFiles[fileIdCiPrev] || !driveFiles[fileIdCiPrev].trashed) {
  throw new Error('Al eliminar documento de Tesis debe enviarse a papelera en Drive');
}
const resReupCi = subirPdf(anaToken, idAna, 'dictamen_ci', { folio: 'CI-2026-001-V2' });
if (!resReupCi.ok) throw new Error('Debe permitir subir nueva versión tras eliminar: ' + resReupCi.error);
console.log('✓ 61. Tesis: subida única por requisito, bloqueo de duplicado, envío a papelera y resubida verificados');

// 62. Tesis — Revisión docente, prohibición de auto-aprobación/umbral por residente, impacto de corrección y avisos
// El residente NO puede cambiar umbral_max de antiplagio
dispatch('guardarTesis', { token: anaToken, frente1: { antiplagio: { porcentaje: 25, umbral_max: 50 } } });
const tCheckUmb = dispatch('obtenerTablero', { token: anaToken }).data.tesis.find(t => t.id_usuario === idAna);
if (tCheckUmb.detalle.frente1.antiplagio.umbral_max !== 20) {
  throw new Error('El residente no debe poder alterar el umbral máximo de antiplagio (debe seguir en 20%)');
}
// El residente NO puede revisarse/aprobarse a sí mismo
if (dispatch('revisarElementoTesis', { token: anaToken, id_usuario: idAna, tipo: 'documento', clave_doc: 'dictamen_ci', decision: 'aprobado' }).ok) {
  throw new Error('El residente no debe poder auto-aprobarse en revisarElementoTesis');
}
// Docente solicita corrección -> baja avance_pct, semáforo en_riesgo y crea aviso modulo='tesis'
const avAntes = dispatch('obtenerTablero', { token: anaToken }).data.avisos.filter(a => a.modulo === 'tesis').length;
const resCorr = dispatch('revisarElementoTesis', {
  token: adminToken,
  id_usuario: idAna,
  tipo: 'documento',
  clave_doc: 'dictamen_ci',
  decision: 'correccion',
  comentario: 'Falta firma del presidente del Comité.'
});
if (!resCorr.ok || resCorr.data.resumen.semaforo !== 'en_riesgo') {
  throw new Error('Al solicitar corrección debe marcarse en_riesgo: ' + JSON.stringify(resCorr));
}
if (resCorr.data.avance_pct >= resReupCi.data.avance_pct) {
  throw new Error('Un documento en corrección no debe sumar al avance_pct');
}
const avDespues = dispatch('obtenerTablero', { token: anaToken }).data.avisos.filter(a => a.modulo === 'tesis');
if (avDespues.length <= avAntes) {
  throw new Error('revisarElementoTesis debe enviar aviso automático con modulo: "tesis"');
}
// Aprobar nuevamente el documento
const resAprCi = dispatch('revisarElementoTesis', {
  token: adminToken,
  id_usuario: idAna,
  tipo: 'documento',
  clave_doc: 'dictamen_ci',
  decision: 'aprobado',
  comentario: 'Firma verificada.'
});
if (!resAprCi.ok) throw new Error('Falló aprobación docente CI: ' + resAprCi.error);
console.log('✓ 62. Tesis: revisión docente, bloqueos al residente, impacto en semáforo/avance y avisos modulo="tesis" verificados');

// 63. Tesis — Antiplagio ≤ 20%, 10 secciones (s4 NA), Frente 3, paso a lista para defensa y cierre como Titulada
// Subir reporte antiplagio con 25% (>20%) -> debe seguir bloqueando lista para defensa / titulada
if (!subirPdf(anaToken, idAna, 'reporte_antiplagio', { porcentaje: 25 }).ok) throw new Error('Falló subida antiplagio 25%');
// Completar Frente 2: protocolo, 10 secciones (s4 hipotesis_no_aplica con justificación) y manuscrito final
subirPdf(anaToken, idAna, 'protocolo_archivo');
subirPdf(anaToken, idAna, 'manuscrito_final');
const secsPayload = {};
['s1', 's2', 's3', 's5', 's6', 's7', 's8', 's9', 's10'].forEach(k => { secsPayload[k] = { completada: true, nota_residente: 'Sección lista' }; });
secsPayload.s4 = { completada: false, hipotesis_no_aplica: true, nota_residente: 'Estudio descriptivo sin contraste de hipótesis.' };
dispatch('guardarTesis', { token: anaToken, secciones: secsPayload });
// Aprobar documentos obligatorios restantes y las 10 secciones por admin
dispatch('revisarElementoTesis', { token: adminToken, id_usuario: idAna, tipo: 'seccion', seccion_key: 'todas_completadas', decision: 'aprobado', comentario: 'Todas las secciones revisadas.' });
['dictamen_cei', 'dictamen_cb', 'consentimiento_dispensa', 'declaratoria_nom004', 'protocolo_archivo', 'manuscrito_final', 'reporte_antiplagio'].forEach(cl => {
  dispatch('revisarElementoTesis', { token: adminToken, id_usuario: idAna, tipo: 'documento', clave_doc: cl, decision: 'aprobado', comentario: 'OK' });
});
// Frente 3 completo (subidos por admin -> auto-aprobados)
['carta_conclusion_ci', 'liberacion_ensenanza', 'votos_aprobatorios', 'constancia_creditos'].forEach(cl => {
  if (!subirPdf(adminToken, idAna, cl).ok) throw new Error('Falló subida F3 ' + cl);
});
dispatch('guardarTesis', { token: adminToken, id_usuario: idAna, frente3: { defensa_fecha: '2027-02-20', defensa_estatus: 'aprobada' } });
// Con antiplagio en 25% (>20%) debe rechazar lista para defensa / titulada
const resBloqAp = dispatch('guardarTesis', { token: adminToken, id_usuario: idAna, fase: 'lista para defensa / titulada' });
if (resBloqAp.ok || !String(resBloqAp.error || '').includes('antiplagio')) {
  throw new Error('Debe bloquear lista para defensa si similitud antiplagio supera 20%: ' + JSON.stringify(resBloqAp));
}
// Corregir antiplagio a 14.2% (≤20%)
dispatch('guardarTesis', { token: adminToken, id_usuario: idAna, frente1: { antiplagio: { porcentaje: 14.2 } } });
const resLista = dispatch('guardarTesis', { token: adminToken, id_usuario: idAna, fase: 'lista para defensa / titulada' });
if (!resLista.ok || resLista.data.avance_pct !== 100) {
  throw new Error('Con todo aprobado y antiplagio 14.2% debió alcanzar 100% y pasar a lista para defensa / titulada: ' + JSON.stringify(resLista));
}
// Sin Acta de grado aún, no debe permitir marcar como Titulada
if (dispatch('guardarTesis', { token: adminToken, id_usuario: idAna, marcar_titulada: true }).ok) {
  throw new Error('No debe permitir marcar como Titulada sin subir el Acta de examen de grado');
}
// Subir Acta de grado (por admin) y marcar como Titulada
if (!subirPdf(adminToken, idAna, 'acta_examen_grado').ok) throw new Error('Falló subida acta_examen_grado');
const resTitulada = dispatch('guardarTesis', { token: adminToken, id_usuario: idAna, marcar_titulada: true });
if (!resTitulada.ok || resTitulada.data.estatus_titulacion !== 'titulada' || resTitulada.data.resumen.semaforo !== 'titulada') {
  throw new Error('Con defensa aprobada y Acta de grado debió marcarse como titulada: ' + JSON.stringify(resTitulada));
}
console.log('✓ 63. Tesis: umbral antiplagio ≤20%, 10 secciones (s4 NA), Frente 3, 100% real y estatus Titulada verificados');

/* ══════════════════════════════════════════════
   PRUEBAS #64–#69: ACTIVIDADES DE LA COORDINACIÓN
   ══════════════════════════════════════════════ */
const idAdminTest = dispatch('obtenerTablero', { token: adminToken }).data.usuario.id;

// Crear usuario pendiente (no activo) para comprobar exclusión automática
const resSolPendAct = dispatch('solicitarAcceso', {
  nombre: 'Usuario Pendiente Test',
  correo: 'pendiente.act@test.com',
  rol: 'R1',
  password: 'Password123'
});
if (!resSolPendAct.ok) throw new Error('Falló solicitarAcceso pendiente.act: ' + resSolPendAct.error);
const idPendAct = dispatch('listarUsuarios', { token: adminToken }).data.find(u => u.correo === 'pendiente.act@test.com').id;

// 64. Actividades — Creación con grupos + personas, exclusión de no activos, Drive centralizado, aviso y privacidad
const resAct1 = dispatch('guardarActividadCoordinacion', {
  token: adminToken,
  nombre: 'Auditoría de Higiene de Manos',
  categoria: 'Auditoría/Recorrido',
  descripcion: 'Entregar cédula de observación firmada en PDF.',
  fecha: '2026-11-02',
  fecha_limite: '2026-11-20',
  estatus: 'en curso',
  ciclo: '2026-2027',
  trimestre: 'noviembre',
  es_calificable: 'sí',
  usa_drive: 'sí',
  grupos: ['rotante'],
  personas: [idAna, idAdminTest, idPendAct],
  notificar: true
});
if (!resAct1.ok) throw new Error('Falló guardarActividadCoordinacion: ' + resAct1.error);
const idAct1 = resAct1.data.id_evento;
const invAct1Ids = resAct1.data.actividad.involucrados.map(p => p.id_usuario);
if (!invAct1Ids.includes(idAna) || !invAct1Ids.includes(idRotanteTest) || !invAct1Ids.includes(idAdminTest)) {
  throw new Error('Debió incluir a Ana (R1), Rotante y Titular/Admin: ' + JSON.stringify(invAct1Ids));
}
if (invAct1Ids.includes(idPendAct)) {
  throw new Error('NO debe incluir usuarios pendientes / no activos en Actividades de la Coordinación');
}
if (!resAct1.data.actividad.carpeta_drive_id || !resAct1.data.actividad.carpeta_drive_url) {
  throw new Error('Debe crear/reutilizar carpeta de Drive cuando usa_drive es sí: ' + JSON.stringify(resAct1.data.actividad));
}
// Aviso automático modulo='actividades'
const tabAnaAct = dispatch('obtenerTablero', { token: anaToken }).data;
if (!tabAnaAct.avisos.some(a => a.modulo === 'actividades' && a.ref_id === idAct1)) {
  throw new Error('Debe crear aviso automático con modulo="actividades" y ref_id=id_evento');
}
// Privacidad: Ana solo ve su propia participación; Luis (no involucrado) no ve la actividad
const actAnaView = tabAnaAct.actividades_coordinacion.find(a => a.id_evento === idAct1);
if (!actAnaView || actAnaView.involucrados.length !== 1 || actAnaView.involucrados[0].id_usuario !== idAna) {
  throw new Error('Ana solo debe ver su propia participación: ' + JSON.stringify(actAnaView));
}
const tabLuisAct = dispatch('obtenerTablero', { token: luisTokenAct }).data;
if (tabLuisAct.actividades_coordinacion.some(a => a.id_evento === idAct1)) {
  throw new Error('Un usuario no involucrado no debe ver la actividad privada');
}
console.log('✓ 64. Actividades: creación con grupos/personas activas, exclusión de no activos, Drive, aviso y privacidad verificados');

// 65. Actividades — Subida única en Drive (residente y rotante), bloqueo duplicado, papelera y resubida + aviso a coordinación
const subirEvAct = (tok, idEv, nom) => dispatch('subirEvidenciaActividadCoord', {
  token: tok,
  id_evento: idEv,
  archivo_nombre: nom || 'cedula.pdf',
  archivo_mime: 'application/pdf',
  archivo_base64: Buffer.from('%PDF-1.4 evidencia').toString('base64'),
  comentario: 'Entrega lista'
});
const resUpAna = subirEvAct(anaToken, idAct1, 'ana_cedula.pdf');
if (!resUpAna.ok || resUpAna.data.participacion.estatus !== 'entregada' || resUpAna.data.participacion.calificacion !== null) {
  throw new Error('Subida Ana debe marcar entregada sin calificación automática: ' + JSON.stringify(resUpAna));
}
const resUpRot = subirEvAct(rotToken, idAct1, 'rotante_cedula.pdf');
if (!resUpRot.ok || resUpRot.data.participacion.estatus !== 'entregada') {
  throw new Error('Rotante vigente debe poder subir su evidencia: ' + JSON.stringify(resUpRot));
}
// Bloqueo de segunda subida sin eliminar
const resUpDup = subirEvAct(anaToken, idAct1, 'ana_v2.pdf');
if (resUpDup.ok || !String(resUpDup.error || '').includes('Elimínala primero')) {
  throw new Error('Debe bloquear nueva carga hasta eliminar la evidencia actual: ' + JSON.stringify(resUpDup));
}
// Eliminar evidencia -> envía a papelera en Drive y regresa a pendiente
const prevActFileId = resUpAna.data.participacion.archivo_id;
const resDelEvAct = dispatch('eliminarEvidenciaActividadCoord', { token: anaToken, id_evento: idAct1 });
if (!resDelEvAct.ok || resDelEvAct.data.participacion.estatus !== 'pendiente') {
  throw new Error('Al eliminar evidencia debe volver a pendiente: ' + JSON.stringify(resDelEvAct));
}
if (!driveFiles[prevActFileId] || !driveFiles[prevActFileId].trashed) {
  throw new Error('Al eliminar evidencia debe enviarse a papelera en Drive');
}
// Resubida permitida tras eliminar
if (!subirEvAct(anaToken, idAct1, 'ana_v2.pdf').ok) {
  throw new Error('Debe permitir subir nuevo archivo tras eliminar el anterior');
}
const avisosAdminAct = dispatch('obtenerTablero', { token: adminToken }).data.avisos;
if (!avisosAdminAct.some(a => a.modulo === 'actividades' && a.ref_id === idAct1 && String(a.titulo || '').includes('Evidencia subida'))) {
  throw new Error('Debe notificar a coordinación al subir evidencia');
}
console.log('✓ 65. Actividades: subida única (residente y rotante), bloqueo de duplicado, papelera en Drive y resubida verificados');

// 66. Actividades — Calificación 1–10 (rechaza fuera de rango), sincronización KACT-* solo R1-R3/rotante y protección en Calificaciones
if (dispatch('calificarParticipanteActividadCoord', { token: adminToken, id_evento: idAct1, id_usuario: idAna, calificacion: 0 }).ok) {
  throw new Error('Debe rechazar calificación menor a 1');
}
if (dispatch('calificarParticipanteActividadCoord', { token: adminToken, id_evento: idAct1, id_usuario: idAna, calificacion: 11 }).ok) {
  throw new Error('Debe rechazar calificación mayor a 10');
}
const resCalLote = dispatch('calificarParticipanteActividadCoord', {
  token: adminToken,
  id_evento: idAct1,
  evaluaciones: [
    { id_usuario: idAna, estatus: 'calificada', calificacion: 9.2, observaciones: 'Excelente análisis' },
    { id_usuario: idRotanteTest, estatus: 'calificada', calificacion: 8.5, observaciones: 'Cumplió criterios' },
    { id_usuario: idAdminTest, estatus: 'calificada', calificacion: 10, observaciones: 'Participación docente' }
  ]
});
if (!resCalLote.ok) throw new Error('Falló calificarParticipanteActividadCoord en lote: ' + resCalLote.error);
const calRowsAct = sheetsData.Calificaciones.slice(1);
const kactAna = calRowsAct.find(r => r[0] === 'KACT-' + idAct1 + '-' + idAna);
const kactRot = calRowsAct.find(r => r[0] === 'KACT-' + idAct1 + '-' + idRotanteTest);
const kactAdmin = calRowsAct.find(r => r[0] === 'KACT-' + idAct1 + '-' + idAdminTest);
if (!kactAna || kactAna[3] !== 'tarea' || Number(kactAna[5]) !== 9.2) {
  throw new Error('Debe sincronizar KACT-* de Ana con actividad="tarea" y puntaje 9.2: ' + JSON.stringify(kactAna));
}
if (!kactRot || kactRot[3] !== 'tarea' || Number(kactRot[5]) !== 8.5) {
  throw new Error('Debe sincronizar KACT-* de Rotante con actividad="tarea" y puntaje 8.5: ' + JSON.stringify(kactRot));
}
if (kactAdmin) {
  throw new Error('NO debe crear KACT-* en Calificaciones para titular/adjunto');
}
// Protección contra edición/borrado manual de KACT-*
if (dispatch('guardarCalificacionExtra', { token: adminToken, id_calif: 'KACT-' + idAct1 + '-' + idAna, id_usuario: idAna, actividad: 'tarea', puntaje: 7 }).ok) {
  throw new Error('Debe bloquear edición manual de KACT-* en guardarCalificacionExtra');
}
if (dispatch('eliminarCalificacionExtra', { token: adminToken, id_calif: 'KACT-' + idAct1 + '-' + idAna }).ok) {
  throw new Error('Debe bloquear borrado manual de KACT-* en eliminarCalificacionExtra');
}
// Aviso de calificación al participante
if (!dispatch('obtenerTablero', { token: anaToken }).data.avisos.some(a => a.modulo === 'actividades' && String(a.titulo || '').includes('Calificación registrada'))) {
  throw new Error('Debe notificar al participante al registrar calificación');
}
console.log('✓ 66. Actividades: escala 1-10, KACT-* (R1-R3/rotante sí, admin no), protección en Calificaciones y avisos verificados');

// 67. Actividades — Limpieza automática de KACT-* al quitar calificación, cambiar a no calificable, remover participante o eliminar actividad
dispatch('calificarParticipanteActividadCoord', { token: adminToken, id_evento: idAct1, id_usuario: idRotanteTest, estatus: 'entregada', calificacion: null });
if (sheetsData.Calificaciones.slice(1).some(r => r[0] === 'KACT-' + idAct1 + '-' + idRotanteTest)) {
  throw new Error('Al borrar calificación debe eliminarse KACT-* del participante');
}
dispatch('guardarActividadCoordinacion', {
  token: adminToken,
  id_evento: idAct1,
  nombre: 'Auditoría de Higiene de Manos',
  categoria: 'Auditoría/Recorrido',
  es_calificable: 'no',
  usa_drive: 'sí',
  grupos: ['rotante'],
  personas: [idAna, idAdminTest],
  notificar: false
});
if (sheetsData.Calificaciones.slice(1).some(r => String(r[0]).indexOf('KACT-' + idAct1 + '-') === 0)) {
  throw new Error('Al cambiar es_calificable a no deben limpiarse los KACT-* de la actividad');
}
// Restaurar calificable y re-calificar para probar eliminarActividadCoordinacion
dispatch('guardarActividadCoordinacion', {
  token: adminToken,
  id_evento: idAct1,
  nombre: 'Auditoría de Higiene de Manos',
  categoria: 'Auditoría/Recorrido',
  es_calificable: 'sí',
  usa_drive: 'sí',
  grupos: ['rotante'],
  personas: [idAna, idAdminTest],
  notificar: false
});
if (!sheetsData.Calificaciones.slice(1).some(r => r[0] === 'KACT-' + idAct1 + '-' + idAna)) {
  throw new Error('Al reactivar es_calificable debe re-sincronizarse KACT-* de calificaciones previas');
}
const resDelAct1 = dispatch('eliminarActividadCoordinacion', { token: adminToken, id_evento: idAct1 });
if (!resDelAct1.ok || sheetsData.Calificaciones.slice(1).some(r => String(r[0]).indexOf('KACT-' + idAct1 + '-') === 0)) {
  throw new Error('Al eliminar actividad deben limpiarse sus KACT-*: ' + JSON.stringify(resDelAct1));
}
console.log('✓ 67. Actividades: limpieza automática de KACT-* al quitar nota, desactivar calificable y eliminar actividad verificada');

// 68. Actividades — Pendientes en Inicio ("Por hacer") para participante y entregas por revisar para coordinación
const resAct2 = dispatch('guardarActividadCoordinacion', {
  token: adminToken,
  nombre: 'Comisión de Seguridad del Paciente',
  categoria: 'Comisión especial',
  fecha: '2026-11-10',
  fecha_limite: '2026-12-30',
  estatus: 'en curso',
  es_calificable: 'sí',
  usa_drive: 'sí',
  personas: [idAna, idLuis]
});
if (!resAct2.ok) throw new Error('Falló crear Act2: ' + resAct2.error);
const idAct2 = resAct2.data.id_evento;
const pendAnaAct2 = dispatch('obtenerTablero', { token: anaToken }).data.pendientes;
if (!pendAnaAct2.some(p => p.nav_to === 'actividades' && p.ref_id === idAct2)) {
  throw new Error('Inicio debe mostrar actividad pendiente para el participante: ' + JSON.stringify(pendAnaAct2));
}
subirEvAct(anaToken, idAct2, 'comision_ana.pdf');
const pendAdminAct2 = dispatch('obtenerTablero', { token: adminToken }).data.pendientes;
if (!pendAdminAct2.some(p => p.nav_to === 'actividades' && String(p.titulo || '').includes('Entregas por revisar'))) {
  throw new Error('Inicio de coordinación debe mostrar entregas por revisar en Actividades: ' + JSON.stringify(pendAdminAct2));
}
console.log('✓ 68. Actividades: integración con Inicio ("Por hacer") para participantes y coordinación verificada');

// 69. Actividades — Sin Drive bloquea subida y No calificable rechaza nota numérica permitiendo estatus/observaciones
const resActNoDr = dispatch('guardarActividadCoordinacion', {
  token: adminToken,
  nombre: 'Sesión Extraordinaria Presencial',
  categoria: 'Sesión extraordinaria',
  estatus: 'planeado',
  es_calificable: 'no',
  usa_drive: 'no',
  personas: [idAna]
});
if (!resActNoDr.ok) throw new Error('Falló crear actividad sin Drive / no calificable: ' + resActNoDr.error);
const idActNoDr = resActNoDr.data.id_evento;
if (subirEvAct(anaToken, idActNoDr, 'no_debe.pdf').ok) {
  throw new Error('Actividad con usa_drive="no" debe bloquear subida de evidencia');
}
if (dispatch('calificarParticipanteActividadCoord', { token: adminToken, id_evento: idActNoDr, id_usuario: idAna, calificacion: 9 }).ok) {
  throw new Error('Actividad no calificable debe rechazar calificación numérica');
}
const resObsNoCal = dispatch('calificarParticipanteActividadCoord', { token: adminToken, id_evento: idActNoDr, id_usuario: idAna, estatus: 'entregada', observaciones: 'Asistencia confirmada' });
if (!resObsNoCal.ok || sheetsData.Calificaciones.slice(1).some(r => String(r[0]).indexOf('KACT-' + idActNoDr + '-') === 0)) {
  throw new Error('Actividad no calificable debe permitir estatus/observaciones sin crear KACT-*: ' + JSON.stringify(resObsNoCal));
}
console.log('✓ 69. Actividades: bloqueo de Drive desactivado y seguimiento no calificable sin KACT-* verificados');

// 70. Actividades — Desglose de acciones / checklist con responsables y avance en creación
const resActEvt = dispatch('guardarActividadCoordinacion', {
  token: adminToken,
  nombre: 'Jornada de Seguridad del Paciente',
  categoria: 'Comisión especial',
  descripcion: 'Organización logística y técnica del evento institucional.',
  fecha: '2026-11-15',
  fecha_limite: '2026-12-29',
  estatus: 'en curso',
  es_calificable: 'no',
  usa_drive: 'no',
  grupos: [],
  personas: [idAna],
  acciones: [
    { titulo: 'Encargado de lo digital y proyección', id_responsable: idAna, estatus: 'solicitada' },
    { titulo: 'Acomodar asistentes y registro', id_responsable: idLuis, estatus: 'en curso' },
    { titulo: 'Grabar ponencias y audio', id_responsable: idRotanteTest, estatus: 'solicitada' }
  ]
});
if (!resActEvt.ok) throw new Error('Falló crear actividad con checklist de acciones: ' + resActEvt.error);
const idActEvt = resActEvt.data.id_evento;
const evtObj = resActEvt.data.actividad;
if (!evtObj.acciones || evtObj.acciones.length !== 3 || evtObj.resumen.total_acciones !== 3 || evtObj.resumen.acciones_cumplidas !== 0) {
  throw new Error('Debió guardar las 3 acciones del checklist con resumen inicial: ' + JSON.stringify(evtObj));
}
// Luis y Rotante deben haberse sumado automáticamente a involucrados al ser responsables de acción
const invEvtIds = evtObj.involucrados.map(p => p.id_usuario);
if (!invEvtIds.includes(idLuis) || !invEvtIds.includes(idRotanteTest)) {
  throw new Error('Responsables de acciones deben quedar incluidos automáticamente en involucrados: ' + JSON.stringify(invEvtIds));
}
const pendLuisEvt = dispatch('obtenerTablero', { token: luisTokenAct }).data.pendientes.find(p => p.ref_id === idActEvt);
if (!pendLuisEvt || !String(pendLuisEvt.detalle || '').includes('acción(es) asignada(s)')) {
  throw new Error('Inicio debe mostrar las acciones asignadas pendientes al responsable: ' + JSON.stringify(pendLuisEvt));
}
console.log('✓ 70. Actividades: checklist de acciones con responsables, auto-inclusión y pendientes verificados');

// 71. Actividades — guardarAccionActividadCoord: estatus por responsable, bloqueo a terceros, alta y baja por admin
const accAna = evtObj.acciones.find(x => x.id_responsable === idAna);
const accLuis = evtObj.acciones.find(x => x.id_responsable === idLuis);
// Ana NO puede modificar la acción de Luis ni agregar/eliminar acciones
if (dispatch('guardarAccionActividadCoord', { token: anaToken, id_evento: idActEvt, id_accion: accLuis.id, estatus: 'cumplida' }).ok) {
  throw new Error('Un participante no debe poder modificar la acción de otro responsable');
}
if (dispatch('guardarAccionActividadCoord', { token: anaToken, id_evento: idActEvt, titulo: 'Acción no autorizada' }).ok) {
  throw new Error('Un participante no debe poder crear acciones nuevas');
}
if (dispatch('guardarAccionActividadCoord', { token: anaToken, id_evento: idActEvt, id_accion: accAna.id, eliminar: true }).ok) {
  throw new Error('Un participante no debe poder eliminar acciones');
}
// Ana sí puede actualizar su propia acción a "en curso" y luego "cumplida" (y notifica a coordinación)
if (!dispatch('guardarAccionActividadCoord', { token: anaToken, id_evento: idActEvt, id_accion: accAna.id, estatus: 'en curso' }).ok) {
  throw new Error('El responsable debe poder pasar su acción a "en curso"');
}
const resAccCumpl = dispatch('guardarAccionActividadCoord', { token: anaToken, id_evento: idActEvt, id_accion: accAna.id, estatus: 'cumplida' });
if (!resAccCumpl.ok || resAccCumpl.data.accion.estatus !== 'cumplida') {
  throw new Error('El responsable debe poder marcar su acción como "cumplida": ' + JSON.stringify(resAccCumpl));
}
const tabAdminEvt = dispatch('obtenerTablero', { token: adminToken }).data;
if (!tabAdminEvt.avisos.some(a => a.modulo === 'actividades' && a.ref_id === idActEvt && String(a.titulo || '').includes('Acción cumplida'))) {
  throw new Error('Debe avisar a coordinación cuando un responsable marca una acción como cumplida');
}
// Admin agrega una 4ta acción inline y luego la elimina
const resAddAcc = dispatch('guardarAccionActividadCoord', {
  token: adminToken,
  id_evento: idActEvt,
  titulo: 'Tomar fotografía oficial',
  id_responsable: idAdminTest,
  estatus: 'solicitada'
});
if (!resAddAcc.ok || !resAddAcc.data.accion || !resAddAcc.data.accion.id) {
  throw new Error('Admin debe poder agregar acciones inline: ' + JSON.stringify(resAddAcc));
}
const resDelAcc = dispatch('guardarAccionActividadCoord', {
  token: adminToken,
  id_evento: idActEvt,
  id_accion: resAddAcc.data.accion.id,
  eliminar: true
});
if (!resDelAcc.ok || resDelAcc.data.acciones.length !== 3) {
  throw new Error('Admin debe poder eliminar acciones del desglose: ' + JSON.stringify(resDelAcc));
}
console.log('✓ 71. Actividades: checklist interactivo (solicitada/en curso/cumplida), permisos por responsable y alta/baja inline verificados');

// 72. Subida resumible por bloques a Google Drive para presentaciones pesadas (80 MB+)
const resClsBig = dispatch('guardarClase', {
  token: adminToken,
  tema: 'Clase Presentación Pesada con Video',
  grado: 'R1',
  modalidad: 'vespertina',
  fecha: '2026-12-30',
  hora: '13:00',
  id_expone: idAna,
  id_revisor: idLuis
});
if (!resClsBig.ok) throw new Error('Falló crear clase para prueba 72: ' + resClsBig.error);
const clsBigObj = dispatch('obtenerTablero', { token: adminToken }).data.clases.find(c => c.tema === 'Clase Presentación Pesada con Video');
if (!clsBigObj) throw new Error('No se encontró la clase de prueba 72');

const totalBig = 262144 + 1000; // 263144 bytes (primer bloque múltiplo exacto de 256 KB)
// Luis no es ponente de la clase de Ana -> debe bloquearse
const resInitDenied = dispatch('iniciarSubidaPresentacionDrive', {
  token: luisToken,
  id_clase: clsBigObj.id,
  nombre_archivo: 'Presentacion_Video.pptx',
  archivo_mime: '',
  archivo_tamano: totalBig
});
if (resInitDenied.ok) {
  throw new Error('Residente no ponente no debe poder iniciar subida resumible de otra clase');
}
// Ana inicia la sesión resumible
const resInitOk = dispatch('iniciarSubidaPresentacionDrive', {
  token: anaToken,
  id_clase: clsBigObj.id,
  nombre_archivo: 'Presentacion_Video.pptx',
  archivo_mime: '',
  archivo_tamano: totalBig
});
if (!resInitOk.ok || !resInitOk.data.upload_id || resInitOk.data.chunk_size !== 4194304) {
  throw new Error('Falló iniciarSubidaPresentacionDrive: ' + JSON.stringify(resInitOk));
}
const upId = resInitOk.data.upload_id;
// Bloque 1: 262144 bytes (0..262143)
const b1 = Buffer.alloc(262144, 65).toString('base64');
const resBlk1 = dispatch('subirBloqueDrive', {
  token: anaToken,
  upload_id: upId,
  inicio: 0,
  fin: 262143,
  total: totalBig,
  chunk_base64: b1
});
if (!resBlk1.ok || resBlk1.data.completado !== false || resBlk1.data.siguiente_byte !== 262144) {
  throw new Error('Bloque 1 resumible inesperado: ' + JSON.stringify(resBlk1));
}
// Consultar estado para reanudar
const resSt = dispatch('subirBloqueDrive', {
  token: anaToken,
  upload_id: upId,
  consultar_estado: true
});
if (!resSt.ok || resSt.data.completado !== false || resSt.data.siguiente_byte !== 262144) {
  throw new Error('Consulta de estado resumible inesperada: ' + JSON.stringify(resSt));
}
// Otro usuario no puede continuar la sesión de Ana
const b2 = Buffer.alloc(1000, 66).toString('base64');
const resBlkDenied = dispatch('subirBloqueDrive', {
  token: luisToken,
  upload_id: upId,
  inicio: 262144,
  fin: totalBig - 1,
  total: totalBig,
  chunk_base64: b2
});
if (resBlkDenied.ok) {
  throw new Error('Otro usuario no debe poder subir bloques a un upload_id ajeno');
}
// Bloque 2 final (1000 bytes)
const resBlk2 = dispatch('subirBloqueDrive', {
  token: anaToken,
  upload_id: upId,
  inicio: 262144,
  fin: totalBig - 1,
  total: totalBig,
  chunk_base64: b2
});
if (!resBlk2.ok || resBlk2.data.completado !== true || resBlk2.data.fileId !== 'DRV_RESUMABLE_1' || !resBlk2.data.url.includes('DRV_RESUMABLE_1')) {
  throw new Error('Bloque final resumible inesperado: ' + JSON.stringify(resBlk2));
}
if (!driveFiles['DRV_RESUMABLE_1'] || !driveFiles['DRV_RESUMABLE_1'].shared) {
  throw new Error('El archivo subido debió quedar registrado y compartido en Drive');
}
// Registrar la presentación en la clase solo con el enlace generado
const resRegPres = dispatch('subirPresentacion', {
  token: anaToken,
  id_clase: clsBigObj.id,
  url_presentacion: resBlk2.data.url,
  nombre_archivo: resBlk2.data.nombre
});
if (!resRegPres.ok || resRegPres.data.url_presentacion !== resBlk2.data.url) {
  throw new Error('Falló registrar URL de presentación resumible en subirPresentacion: ' + JSON.stringify(resRegPres));
}
console.log('✓ 72. Subida resumible por bloques a Google Drive (permisos, estado, bloqueo cruzado y registro final) verificada');

// 73. Herramientas: catálogo inicial de 6 carpetas, recursos enriquecidos y filtro de visibilidad coordinacion
const resHerrAdm = dispatch('guardarRecursoHerramienta', {
  token: adminToken,
  titulo: 'Minuta Interna Coordinación',
  carpeta_id: 'issste',
  tipo: 'minuta',
  url: 'https://docs.google.com/document/d/minuta-coord-1/edit',
  grado_destino: 'coordinacion',
  descripcion: 'Uso exclusivo de titulares y adjuntos',
  etiquetas: 'minuta, interna',
  destacado: 'Sí'
});
if (!resHerrAdm.ok || resHerrAdm.data.recurso.destacado !== 'Sí' || resHerrAdm.data.recurso.formato !== 'DOCS') {
  throw new Error('Falló alta de recurso coordinacion: ' + JSON.stringify(resHerrAdm));
}
const tabAdmHerr = dispatch('obtenerTablero', { token: adminToken }).data;
if (!Array.isArray(tabAdmHerr.herramientas_carpetas) || tabAdmHerr.herramientas_carpetas.length !== 6) {
  throw new Error('Deben existir 6 carpetas iniciales en herramientas_carpetas');
}
if (!tabAdmHerr.recursos.some(r => r.id_recurso === resHerrAdm.data.recurso.id_recurso)) {
  throw new Error('Admin debe ver recursos de visibilidad coordinacion');
}
const tabAnaHerr = dispatch('obtenerTablero', { token: anaToken }).data;
if (tabAnaHerr.recursos.some(r => r.id_recurso === resHerrAdm.data.recurso.id_recurso)) {
  throw new Error('Residente NO debe ver recursos de visibilidad coordinacion');
}
const tabRotHerr = dispatch('obtenerTablero', { token: rotToken }).data;
if (tabRotHerr.recursos.some(r => r.id_recurso === resHerrAdm.data.recurso.id_recurso)) {
  throw new Error('Rotante NO debe ver recursos de visibilidad coordinacion');
}
console.log('✓ 73. Herramientas: 6 carpetas iniciales, metadatos enriquecidos y filtro coordinacion verificados');

// 74. Herramientas: gestión dinámica de carpetas y habilitación en Drive (solo Coordinación)
if (dispatch('guardarCarpetaHerramienta', { token: anaToken, nombre: 'No permitida' }).ok) {
  throw new Error('Residente no debe poder crear carpetas');
}
if (dispatch('guardarCarpetaHerramienta', { token: rotToken, nombre: 'No permitida' }).ok) {
  throw new Error('Rotante no debe poder crear carpetas');
}
const resNewCarp = dispatch('guardarCarpetaHerramienta', {
  token: adminToken,
  nombre: 'Auditorías Especiales',
  descripcion: 'Listas de cotejo y reportes',
  icono: 'chart',
  color: 'ok'
});
if (!resNewCarp.ok || !resNewCarp.data.carpeta || resNewCarp.data.carpeta.color !== 'ok' || resNewCarp.data.herramientas_carpetas.length !== 7) {
  throw new Error('Falló crear carpeta dinámica con color: ' + JSON.stringify(resNewCarp));
}
const carpAudId = resNewCarp.data.carpeta.id;
const resEditCarp = dispatch('guardarCarpetaHerramienta', {
  token: adminToken,
  id: carpAudId,
  nombre: 'Auditorías y Acreditación',
  descripcion: 'Reportes, cédulas y acreditación',
  icono: 'award',
  color: 'cl1'
});
if (!resEditCarp.ok || resEditCarp.data.carpeta.nombre !== 'Auditorías y Acreditación' || resEditCarp.data.carpeta.icono !== 'award' || resEditCarp.data.carpeta.color !== 'cl1') {
  throw new Error('Falló editar carpeta dinámica con color: ' + JSON.stringify(resEditCarp));
}
if (dispatch('habilitarCarpetaDriveHerramienta', { token: anaToken, id: carpAudId }).ok) {
  throw new Error('Residente no debe poder habilitar carpeta Drive');
}
const resDrvCarp = dispatch('habilitarCarpetaDriveHerramienta', { token: adminToken, id: carpAudId });
if (!resDrvCarp.ok || !resDrvCarp.data.drive_folder_id || !resDrvCarp.data.drive_folder_url.includes('drive.google.com')) {
  throw new Error('Falló habilitarCarpetaDriveHerramienta: ' + JSON.stringify(resDrvCarp));
}
const folderCreatedObj = driveFoldersById[resDrvCarp.data.drive_folder_id];
if (!folderCreatedObj || !folderCreatedObj.name.includes('Herramientas Calidad ISSSTE/Auditorías y Acreditación')) {
  throw new Error('La carpeta Drive debe crearse bajo Tablero de Control Residencia / Herramientas Calidad ISSSTE / <Carpeta>: ' + (folderCreatedObj && folderCreatedObj.name));
}
console.log('✓ 74. Herramientas: CRUD de carpetas y creación bajo Herramientas Calidad ISSSTE en Drive verificados');

// 75. Herramientas: alta de enlace y archivo directo a Drive por Coordinación + notificación y difusión en Avisos
const resRecNotif = dispatch('guardarRecursoHerramienta', {
  token: adminToken,
  titulo: 'NOM-004 Expediente Clínico',
  carpeta_id: 'normas',
  tipo: 'norma',
  descripcion: 'Lineamientos oficiales del expediente clínico',
  etiquetas: 'NOM, expediente, calidad',
  grado_destino: 'todos',
  destacado: 'Sí',
  origen: 'drive',
  nombre_archivo: 'NOM-004.pdf',
  archivo_mime: 'application/pdf',
  archivo_base64: Buffer.from('%PDF-1.4 NOM004').toString('base64'),
  notificar_aviso: true
});
if (!resRecNotif.ok || resRecNotif.data.recurso.formato !== 'PDF' || !resRecNotif.data.recurso.drive_file_id || !resRecNotif.data.aviso) {
  throw new Error('Falló alta de archivo directo con aviso: ' + JSON.stringify(resRecNotif));
}
const nomRecId = resRecNotif.data.recurso.id_recurso;
const avisoHeader = sheetsData.Avisos[0];
const idxModAv = avisoHeader.indexOf('modulo');
const idxRefAv = avisoHeader.indexOf('ref_id');
const avRowNom = sheetsData.Avisos.slice(1).find(r => r[idxModAv] === 'herramientas' && r[idxRefAv] === nomRecId);
if (!avRowNom) {
  throw new Error('Debe haberse creado un aviso en Avisos con modulo=herramientas y ref_id=' + nomRecId);
}
const resDifCarp = dispatch('difundirHerramientaEnAvisos', {
  token: adminToken,
  carpeta_id: carpAudId,
  destinatario: 'residentes',
  prioridad: 'urgente'
});
if (!resDifCarp.ok || !resDifCarp.data.aviso) {
  throw new Error('Falló difundirHerramientaEnAvisos para carpeta: ' + JSON.stringify(resDifCarp));
}
const avRowCarp = sheetsData.Avisos.slice(1).find(r => r[idxModAv] === 'herramientas' && r[idxRefAv] === ('carpeta:' + carpAudId));
if (!avRowCarp) {
  throw new Error('Debe existir aviso de difusión para carpeta:' + carpAudId);
}
console.log('✓ 75. Herramientas: archivo directo a Drive, notificación al publicar y difusión en Avisos verificados');

// 76. Herramientas: permisos de residentes (subir, editar y eliminar propios; restricciones)
if (dispatch('guardarRecursoHerramienta', {
  token: anaToken,
  titulo: 'Restringido ilegal',
  carpeta_id: 'issste',
  tipo: 'guía',
  url: 'https://www.gob.mx/issste',
  grado_destino: 'coordinacion'
}).ok) {
  throw new Error('Residente no debe poder usar visibilidad coordinacion');
}
const resResFile = dispatch('guardarRecursoHerramienta', {
  token: anaToken,
  titulo: 'Check-list SAME Nocturno',
  carpeta_id: 'same',
  tipo: 'formato',
  descripcion: 'Lista de verificación de turno',
  grado_destino: 'todos',
  destacado: 'Sí', // backend debe ignorar y dejar 'No' para residente
  origen: 'drive',
  nombre_archivo: 'checklist_same.xlsx',
  archivo_mime: '',
  archivo_base64: Buffer.from('XLSX_MOCK').toString('base64')
});
if (!resResFile.ok || resResFile.data.recurso.destacado !== 'No' || resResFile.data.recurso.formato !== 'XLSX') {
  throw new Error('Residente debe poder subir archivo sin fijar destacado: ' + JSON.stringify(resResFile));
}
const anaRecId = resResFile.data.recurso.id_recurso;
const anaFileId = resResFile.data.recurso.drive_file_id;
// Ana edita su propio recurso
const resResEdit = dispatch('guardarRecursoHerramienta', {
  token: anaToken,
  id_recurso: anaRecId,
  titulo: 'Check-list SAME Nocturno v2',
  carpeta_id: 'same',
  tipo: 'formato',
  grado_destino: 'todos',
  origen: 'drive',
  drive_file_id: anaFileId,
  url: resResFile.data.recurso.url,
  nombre_archivo: 'checklist_same.xlsx',
  destacado: 'Sí'
});
if (!resResEdit.ok || resResEdit.data.recurso.titulo !== 'Check-list SAME Nocturno v2' || resResEdit.data.recurso.destacado !== 'No') {
  throw new Error('Residente debe poder editar su propio recurso sin escalar destacado: ' + JSON.stringify(resResEdit));
}
// Luis NO puede editar ni eliminar el recurso de Ana, ni Ana el de Admin, ni difundir en Avisos
const resLuisEditDenied = dispatch('guardarRecursoHerramienta', { token: luisTokenAct, id_recurso: anaRecId, titulo: 'Hack', carpeta_id: 'same', tipo: 'formato', url: 'https://ejemplo.com' });
if (resLuisEditDenied.ok || !/Solo puedes editar/i.test(String(resLuisEditDenied.error || ''))) {
  throw new Error('Otro residente no debe poder editar recurso ajeno (debe fallar por autoría): ' + JSON.stringify(resLuisEditDenied));
}
const resLuisDelDenied = dispatch('eliminarRecursoHerramienta', { token: luisTokenAct, id_recurso: anaRecId });
if (resLuisDelDenied.ok || !/Solo puedes eliminar/i.test(String(resLuisDelDenied.error || ''))) {
  throw new Error('Otro residente no debe poder eliminar recurso ajeno (debe fallar por autoría): ' + JSON.stringify(resLuisDelDenied));
}
const resAnaDelAdmDenied = dispatch('eliminarRecursoHerramienta', { token: anaToken, id_recurso: nomRecId });
if (resAnaDelAdmDenied.ok || !/Solo puedes eliminar/i.test(String(resAnaDelAdmDenied.error || ''))) {
  throw new Error('Residente no debe poder eliminar recurso de Coordinación: ' + JSON.stringify(resAnaDelAdmDenied));
}
if (dispatch('difundirHerramientaEnAvisos', { token: anaToken, id_recurso: anaRecId }).ok) {
  throw new Error('Residente no debe poder difundir en Avisos');
}
// Ana elimina su propio recurso -> archivo Drive enviado a papelera
const resResDel = dispatch('eliminarRecursoHerramienta', { token: anaToken, id_recurso: anaRecId });
if (!resResDel.ok || !resResDel.data.drive_trashed || !driveFiles[anaFileId].trashed) {
  throw new Error('Al eliminar recurso propio con archivo Drive, debe enviarse a papelera: ' + JSON.stringify(resResDel));
}
console.log('✓ 76. Herramientas: permisos de residentes (CRUD propio, papelera Drive y bloqueos cruzados) verificados');

// 77. Herramientas: permisos de rotante (solo consulta de recursos visibles)
const resRotVis = dispatch('guardarRecursoHerramienta', {
  token: adminToken,
  titulo: 'Guía de Inducción Rotantes',
  carpeta_id: carpAudId,
  tipo: 'guía',
  url: 'https://www.gob.mx/issste/rotantes',
  grado_destino: 'rotante'
});
if (!resRotVis.ok) throw new Error('Falló crear recurso visible para rotante');
const rotRecId = resRotVis.data.recurso.id_recurso;
const tabRotCheck = dispatch('obtenerTablero', { token: rotToken }).data;
if (!tabRotCheck.recursos.some(r => r.id_recurso === rotRecId)) {
  throw new Error('Rotante debe ver recursos con grado_destino=rotante');
}
if (tabRotCheck.recursos.some(r => r.id_recurso === resHerrAdm.data.recurso.id_recurso)) {
  throw new Error('Rotante no debe ver recursos de coordinacion');
}
if (dispatch('guardarRecursoHerramienta', { token: rotToken, titulo: 'Ilegal', carpeta_id: 'enlaces', tipo: 'enlace', url: 'https://ejemplo.com' }).ok) {
  throw new Error('Rotante no debe poder subir recursos');
}
if (dispatch('iniciarSubidaHerramientaDrive', { token: rotToken, carpeta_id: 'enlaces', nombre_archivo: 'x.pdf', archivo_tamano: 1000 }).ok) {
  throw new Error('Rotante no debe poder iniciar subida por bloques');
}
if (dispatch('eliminarRecursoHerramienta', { token: rotToken, id_recurso: rotRecId }).ok) {
  throw new Error('Rotante no debe poder eliminar recursos');
}
console.log('✓ 77. Herramientas: permisos de rotante (solo lectura filtrada) verificados');

// 78. Herramientas: subida resumible por bloques y eliminación a papelera Drive
const totalHerrBig = 262144 + 500;
const resHInit = dispatch('iniciarSubidaHerramientaDrive', {
  token: luisTokenAct,
  carpeta_id: 'residencia',
  nombre_archivo: 'Manual_Residencia_Completo.pdf',
  archivo_mime: 'application/pdf',
  archivo_tamano: totalHerrBig
});
if (!resHInit.ok || !resHInit.data.upload_id || resHInit.data.chunk_size !== 4194304) {
  throw new Error('Falló iniciarSubidaHerramientaDrive: ' + JSON.stringify(resHInit));
}
const hUpId = resHInit.data.upload_id;
const resHBlk1 = dispatch('subirBloqueDrive', {
  token: luisTokenAct,
  upload_id: hUpId,
  inicio: 0,
  fin: 262143,
  total: totalHerrBig,
  chunk_base64: Buffer.alloc(262144, 67).toString('base64')
});
if (!resHBlk1.ok || resHBlk1.data.completado !== false || resHBlk1.data.siguiente_byte !== 262144) {
  throw new Error('Bloque 1 Herramientas inesperado: ' + JSON.stringify(resHBlk1));
}
const resHBlk2 = dispatch('subirBloqueDrive', {
  token: luisTokenAct,
  upload_id: hUpId,
  inicio: 262144,
  fin: totalHerrBig - 1,
  total: totalHerrBig,
  chunk_base64: Buffer.alloc(500, 68).toString('base64')
});
if (!resHBlk2.ok || resHBlk2.data.completado !== true || resHBlk2.data.fileId !== 'DRV_RESUMABLE_2' || !driveFiles['DRV_RESUMABLE_2'].shared) {
  throw new Error('Bloque final Herramientas inesperado: ' + JSON.stringify(resHBlk2));
}
const resHReg = dispatch('guardarRecursoHerramienta', {
  token: luisTokenAct,
  titulo: 'Manual de la Residencia Completo',
  carpeta_id: 'residencia',
  tipo: 'manual',
  origen: 'drive',
  drive_file_id: resHBlk2.data.fileId,
  url: resHBlk2.data.url,
  nombre_archivo: resHBlk2.data.nombre
});
if (!resHReg.ok || resHReg.data.recurso.drive_file_id !== 'DRV_RESUMABLE_2') {
  throw new Error('Falló registrar archivo resumible en Herramientas: ' + JSON.stringify(resHReg));
}
const resHDelBig = dispatch('eliminarRecursoHerramienta', { token: luisTokenAct, id_recurso: resHReg.data.recurso.id_recurso });
if (!resHDelBig.ok || !driveFiles['DRV_RESUMABLE_2'].trashed) {
  throw new Error('Eliminar recurso resumible debe enviar DRV_RESUMABLE_2 a papelera: ' + JSON.stringify(resHDelBig));
}
console.log('✓ 78. Herramientas: subida resumible por bloques (DRV_RESUMABLE_2) y envío a papelera verificados');

// 79. Herramientas: eliminar carpeta bloquea si tiene recursos sin destino y reasigna con mover_a_carpeta_id
if (dispatch('eliminarCarpetaHerramienta', { token: adminToken, id: carpAudId }).ok) {
  throw new Error('No debe eliminarse una carpeta con recursos sin indicar carpeta destino');
}
const resDelCarpOk = dispatch('eliminarCarpetaHerramienta', {
  token: adminToken,
  id: carpAudId,
  mover_a_carpeta_id: 'formatos'
});
if (!resDelCarpOk.ok || resDelCarpOk.data.movidos !== 1 || resDelCarpOk.data.herramientas_carpetas.length !== 6) {
  throw new Error('Falló eliminar carpeta reasignando recursos: ' + JSON.stringify(resDelCarpOk));
}
const movedRec = dispatch('obtenerTablero', { token: adminToken }).data.recursos.find(r => r.id_recurso === rotRecId);
if (!movedRec || movedRec.carpeta_id !== 'formatos') {
  throw new Error('El recurso de la carpeta eliminada debió moverse a formatos: ' + JSON.stringify(movedRec));
}
console.log('✓ 79. Herramientas: eliminación segura de carpeta con reasignación automática verificada');

// 80. Producción: Constancia de Inhabilitación obligatoria en Expediente y CORREO_PRUEBAS desactivado
const tabProdCheck = dispatch('obtenerTablero', { token: adminToken }).data;
const catPers = (tabProdCheck.catalogo_expediente || []).find(c => c.id === 'personales');
if (!catPers || !catPers.obligatorio || !(catPers.documentos || []).some(d => d.clave === 'constancia_inhabilitacion')) {
  throw new Error('Falta Constancia de Inhabilitación obligatoria en catalogo_expediente.personales');
}
if (vm.runInContext('CORREO_PRUEBAS', context) !== '') {
  throw new Error('CORREO_PRUEBAS debe estar vacío en producción');
}
const resExpAdmin = (tabProdCheck.expediente_resumen || {})[tabProdCheck.usuario.id];
if (!resExpAdmin || resExpAdmin.docs_obligatorios_total !== 5) {
  throw new Error('Titular/Adjunto debe evaluar 5 documentos en expediente (4 personales + 1 laboral): ' + JSON.stringify(resExpAdmin));
}
console.log('✓ 80. Producción: Constancia de Inhabilitación, expediente Titular/Adjunto (Personales + Laboral) y modo pruebas desactivado verificados');

console.log('--- TODAS LAS PRUEBAS PASARON EXITOSAMENTE (80/80) ---');
