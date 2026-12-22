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
const driveFiles = {};
let driveSeq = 1;
function makeFolder(name) {
  return {
    name,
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
const mockUrlFetchApp = {
  fetch(url, opts) {
    if (String(url).includes('oauth2.googleapis.com/token')) {
      return {
        getResponseCode() { return 200; },
        getContentText() { return JSON.stringify({ access_token: 'MOCK_OAUTH_TOKEN_FCM' }); }
      };
    }
    if (String(url).includes('fcm.googleapis.com/v1/projects/')) {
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
    return { getResponseCode() { return 404; }, getContentText() { return ''; } };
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
  UrlFetchApp: mockUrlFetchApp,
  console: console,
  Date: Date,
  Math: Math,
  JSON: JSON,
  String: String,
  Number: Number,
  parseInt: parseInt,
  isNaN: isNaN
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

console.log('--- TODAS LAS PRUEBAS PASARON EXITOSAMENTE (26/26) ---');
