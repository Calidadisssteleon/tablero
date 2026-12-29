/**
 * Módulo de acceso y utilidades – Tablero de Especialidad (Google Apps Script)
 * Hospital Regional ISSSTE León · Coordinación de Calidad
 * 
 * Hojas requeridas (fila 1 = encabezados):
 *  Usuarios: id_usuario, nombre, correo, telefono, rol, grado, estado, hash, sal,
 *            fecha_solicitud, fecha_resolucion, id_aprueba, fecha_baja
 *  Sesiones: token, id_usuario, expira
 *  Recuperacion: id_usuario, codigo_hash, expira
 *  Avisos: id_aviso, tipo, destinatario, titulo, mensaje, fecha_inicio, fecha_fin, prioridad, id_autor
 *  Clases: id_clase, tema, grado, fecha, hora, id_expone, id_revisor, estatus, intentos_usados, id_cambio, observaciones
 *  Guardias: id_guardia, fecha, id_usuario, actividades_realizadas, cumplida, observaciones
 *  Solicitudes: id_solicitud, id_usuario, tipo, fecha_inicio, fecha_fin, motivo, estatus, id_aprueba, fecha_resolucion, comentario
 * 
 * Estados: pendiente | activo | baja | rechazado
 */

const ADMIN_ROLES = ['titular', 'adjunto'];
const RESIDENTE_ROLES = ['R1', 'R2', 'R3'];
const SES_HORAS = 8;
const COD_MIN = 15;
const MAX_FALLOS_LOGIN = 5;
const BLOQUEO_MIN = 15;
const CARPETA_DRIVE_RAIZ_ID = '1hWUlnyxB7MHgp_tjJq08pJBJtzJovfMK';
const CARPETA_DRIVE_RAIZ_NOMBRE = 'Tablero de Control Residencia';
const CARPETA_DRIVE_EXPEDIENTES = 'Expedientes Residencia Calidad ISSSTE';
const CARPETA_DRIVE_ROTACIONES = 'Rotaciones y Proyectos Calidad ISSSTE';
const CARPETA_DRIVE_CLASES_PRES = 'Clases y Presentaciones Calidad ISSSTE';
const CARPETA_DRIVE_ACTIVIDADES_CLASE = 'Actividades Clases Calidad ISSSTE';
const CARPETA_DRIVE_TESIS = 'Tesis Calidad ISSSTE';
const CARPETA_DRIVE_ACTIVIDADES_COORD = 'Actividades Coordinación Calidad ISSSTE';
const CARPETA_DRIVE_HERRAMIENTAS = 'Herramientas Calidad ISSSTE';
const DIRECTORIO_SHEET_ID = '10Ff0PWMC7djL6p0KQE-qo_ki7_EQdKZIP4B5y-1JMpc';
// Modo pruebas: mientras tenga un correo, TODOS los correos del sistema se redirigen aquí.
// Al pasar a producción, dejar vacío ('') y configurar los destinatarios definitivos.
const CORREO_PRUEBAS = '';

const CATALOGO_EXPEDIENTE = [
  {
    id: 'acreditacion',
    titulo: 'Acreditación nacional y adscripción',
    obligatorio: true,
    documentos: [
      { clave: 'enarm_constancia', titulo: 'Constancia original de seleccionado del ENARM' },
      { clave: 'cifrhs_registro', titulo: 'Hoja de registro / puntaje (CIFRHS)' },
      { clave: 'carta_adscripcion', titulo: 'Carta de aceptación o adscripción a la sede' }
    ]
  },
  {
    id: 'academicos',
    titulo: 'Antecedentes académicos profesionales',
    obligatorio: true,
    documentos: [
      { clave: 'titulo_cedula', titulo: 'Título y Cédula Profesional de Licenciatura en Medicina (o comprobante de trámite vigente)' },
      { clave: 'certificado_estudios', titulo: 'Certificado oficial de estudios / calificaciones' },
      { clave: 'constancia_internado', titulo: 'Constancia de término de Internado Médico de Pregrado' },
      { clave: 'constancia_servicio_social', titulo: 'Constancia de término de Servicio Social' }
    ]
  },
  {
    id: 'personales',
    titulo: 'Personales',
    obligatorio: true,
    documentos: [
      { clave: 'curp', titulo: 'CURP' },
      { clave: 'rfc_csf', titulo: 'Constancia de Situación Fiscal (RFC)' },
      { clave: 'cv', titulo: 'Currículum Vitae' },
      { clave: 'constancia_inhabilitacion', titulo: 'Constancia de Inhabilitación' }
    ]
  },
  {
    id: 'laboral',
    titulo: 'Formalización laboral y aptitud',
    obligatorio: true,
    documentos: [
      { clave: 'contrato_beca', titulo: 'Contrato o documento de asignación de beca/plaza firmado' }
    ]
  },
  {
    id: 'otras_constancias',
    titulo: 'Otras constancias',
    obligatorio: false,
    tipos: ['Constancia', 'Reconocimiento', 'Diploma / Certificado', 'Evaluación', 'Acta', 'Otro'],
    documentos: []
  }
];

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    ok: true,
    mensaje: 'API Tablero de Control de Residencia activa',
    servidor: 'Google Apps Script V8',
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let r;
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Cuerpo de petición vacío');
    }
    const d = JSON.parse(e.postData.contents);
    const acciones = {
      solicitarAcceso,
      login,
      logout,
      recuperar,
      restablecer,
      cambiarPassword,
      listarUsuarios,
      resolverSolicitud,
      darDeBaja,
      reactivar,
      purgarVencidos,
      obtenerInfoHojas,
      poblarDatosReales,
      obtenerTablero,
      enviarPresentacion,
      registrarRetroalimentacion,
      crearSolicitud,
      resolverIncidencia,
      guardarExpediente,
      crearProfesorAdjunto,
      togglePermisoTitular,
      guardarFotoPerfil,
      notificarFaltantesExpediente,
      crearAviso,
      confirmarEnterado,
      eliminarAviso,
      reasignarGuardia,
      intercambiarGuardia,
      guardarClase,
      eliminarClase,
      eliminarClasesMasivo,
      cargarTemarioMasivo,
      cargarProgramaOperativoOficial,
      sincronizarConcluidasPasadas,
      reordenarClases,
      calificarClase,
      guardarRotacion,
      eliminarRotacion,
      cargarRotacionesOficiales,
      guardarProyectoRotacion,
      crearCarpetaProyectoRotacion,
      subirEvidenciaRotacion,
      eliminarEvidenciaRotacion,
      registrarCierreRotacion,
      subirMembreteOficio,
      guardarEvaluacionResidenteRotacion,
      actualizarGuardia,
      subirPresentacion,
      iniciarSubidaPresentacionDrive,
      subirBloqueDrive,
      guardarActividadClase,
      subirEntregaActividadClase,
      eliminarEntregaActividadClase,
      agregarDocumentoExpediente,
      editarDocumentoExpediente,
      revisarDocumentoExpediente,
      eliminarDocumentoExpediente,
      registrarEvaluacion,
      eliminarEvaluacion,
      guardarConfigCalificaciones,
      guardarBoletaTrimestral,
      guardarCalificacionExtra,
      eliminarCalificacionExtra,
      registrarSancion,
      eliminarSancion,
      guardarTesis,
      crearCarpetaTesis,
      subirDocumentoTesis,
      eliminarDocumentoTesis,
      revisarElementoTesis,
      guardarActividadCoordinacion,
      eliminarActividadCoordinacion,
      subirEvidenciaActividadCoord,
      eliminarEvidenciaActividadCoord,
      calificarParticipanteActividadCoord,
      guardarAccionActividadCoord,
      guardarCarpetaHerramienta,
      eliminarCarpetaHerramienta,
      habilitarCarpetaDriveHerramienta,
      guardarRecursoHerramienta,
      iniciarSubidaHerramientaDrive,
      eliminarRecursoHerramienta,
      difundirHerramientaEnAvisos,
      registrarTokenPush,
      eliminarTokenPush,
      probarPush
    };
    if (!acciones[d.accion]) throw new Error('Acción no válida: ' + d.accion);
    r = { ok: true, data: acciones[d.accion](d) };
  } catch (err) {
    r = { ok: false, error: err.message };
  }
  return ContentService.createTextOutput(JSON.stringify(r))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------- utilidades de hoja y concurrencia ---------- */
function conBloqueo(fn) {
  const lock = LockService.getScriptLock();
  const ok = lock.tryLock(20000);
  if (!ok) throw new Error('El sistema está ocupado procesando otra solicitud. Intenta nuevamente.');
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

const hoja = n => SpreadsheetApp.getActive().getSheetByName(n);

function esEjemplo(id) {
  return String(id || '').trim().toUpperCase().indexOf('EJ') === 0;
}

function normalizarFechaISO(val) {
  if (!val) return '';
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return '';
    if (typeof Utilities !== 'undefined' && typeof Utilities.formatDate === 'function') {
      return Utilities.formatDate(val, 'America/Mexico_City', 'yyyy-MM-dd');
    }
    const y = val.getFullYear();
    const m = ('0' + (val.getMonth() + 1)).slice(-2);
    const d = ('0' + val.getDate()).slice(-2);
    return y + '-' + m + '-' + d;
  }
  const s = String(val).trim();
  const match = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) return normalizarFechaISO(parsed);
  return s;
}

function fechaHoyISO() {
  return normalizarFechaISO(new Date());
}

function fechaHoraActualISO() {
  const ahora = new Date();
  if (typeof Utilities !== 'undefined' && typeof Utilities.formatDate === 'function') {
    return Utilities.formatDate(ahora, 'America/Mexico_City', 'yyyy-MM-dd HH:mm:ss');
  }
  const y = ahora.getFullYear();
  const m = ('0' + (ahora.getMonth() + 1)).slice(-2);
  const d = ('0' + ahora.getDate()).slice(-2);
  const hh = ('0' + ahora.getHours()).slice(-2);
  const mm = ('0' + ahora.getMinutes()).slice(-2);
  const ss = ('0' + ahora.getSeconds()).slice(-2);
  return y + '-' + m + '-' + d + ' ' + hh + ':' + mm + ':' + ss;
}

/* ---------- AVISOS, CHAT INTERNO Y NOTIFICACIONES ---------- */
const MODULOS_AVISO = ['general', 'clases', 'guardias', 'solic', 'rotaciones', 'calificaciones', 'tesis', 'actividades', 'herramientas', 'expediente', 'evaluaciones', 'disciplina'];

function parsearDestinatarios(destStr) {
  if (Array.isArray(destStr)) {
    const vistosArr = {};
    return destStr.map(s => String(s || '').trim()).filter(s => s && !vistosArr[s.toLowerCase()] && (vistosArr[s.toLowerCase()] = true));
  }
  const vistos = {};
  return String(destStr || '')
    .split(',')
    .map(s => s.trim())
    .filter(s => s && !vistos[s.toLowerCase()] && (vistos[s.toLowerCase()] = true));
}

function parsearEnterados(rawJson) {
  if (!rawJson) return [];
  if (Array.isArray(rawJson)) return rawJson;
  try {
    const arr = JSON.parse(String(rawJson));
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function destinatarioCoincideUsuario(tokens, usuario) {
  if (!tokens || !tokens.length || !usuario) return false;
  const rolLower = String(usuario.rol || '').trim().toLowerCase();
  const idLower = String(usuario.id_usuario || usuario.id || '').trim().toLowerCase();
  return tokens.some(tok => {
    const t = String(tok || '').trim().toLowerCase();
    if (!t) return false;
    if (t === 'todos') return true;
    if (t === 'coordinacion') return ADMIN_ROLES.includes(usuario.rol);
    if (t === 'residentes') return RESIDENTE_ROLES.includes(usuario.rol);
    if (t === 'adjuntos') return rolLower === 'adjunto';
    if (t === rolLower) return true;
    if (idLower && t === idLower) return true;
    return false;
  });
}

function usuarioPuedeVerAviso(aviso, usuario) {
  if (!aviso || !usuario) return false;
  const uid = String(usuario.id_usuario || usuario.id || '');
  if (String(aviso.id_autor || '') === uid) return true;
  const tokens = parsearDestinatarios(aviso.destinatario);
  return destinatarioCoincideUsuario(tokens, usuario);
}

function resolverDestinatariosConfirmacion(destStr, usuariosActivos, idAutor) {
  const tokens = parsearDestinatarios(destStr);
  const autorStr = String(idAutor || '').trim();
  return (usuariosActivos || []).filter(usr => {
    const uid = String(usr.id_usuario || usr.id || '').trim();
    if (autorStr && autorStr !== 'SISTEMA' && uid === autorStr) return false;
    return destinatarioCoincideUsuario(tokens, usr);
  });
}

function formatearEtiquetaDestinatario(destStr, mapaUsuarios) {
  const tokens = parsearDestinatarios(destStr);
  if (!tokens.length) return 'General';
  const mapaEtq = {
    todos: 'Todos',
    coordinacion: 'Coordinación (Titular y Adjuntos)',
    titular: 'Profesor Titular',
    adjunto: 'Profesores Adjuntos',
    adjuntos: 'Profesores Adjuntos',
    residentes: 'Residentes (R1–R3)',
    r1: 'R1',
    r2: 'R2',
    r3: 'R3',
    rotante: 'Rotantes'
  };
  return tokens.map(t => {
    const tl = t.toLowerCase();
    if (mapaEtq[tl]) return mapaEtq[tl];
    const u = mapaUsuarios && mapaUsuarios[t];
    return u ? u.nombre : t;
  }).join(', ');
}

function normalizarTimestampAviso(a) {
  const ce = String(a.creado_en || '').trim();
  if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(ce)) return ce;
  if (ce) {
    const d = new Date(ce);
    if (!isNaN(d.getTime())) {
      if (typeof Utilities !== 'undefined' && typeof Utilities.formatDate === 'function') {
        return Utilities.formatDate(d, 'America/Mexico_City', 'yyyy-MM-dd HH:mm:ss');
      }
      return normalizarFechaISO(d) + ' 00:00:00';
    }
  }
  const fi = normalizarFechaISO(a.fecha_inicio);
  return fi ? (fi + ' 00:00:00') : fechaHoraActualISO();
}

const COLS_AVISOS_BASE = ['id_aviso', 'tipo', 'destinatario', 'titulo', 'mensaje', 'fecha_inicio', 'fecha_fin', 'prioridad', 'id_autor', 'enterados_json', 'modulo', 'ref_id', 'creado_en', 'id_padre'];

function registrarAvisoSistema(cfg) {
  try {
    if (!cfg || !cfg.mensaje) return null;
    const hAvisos = hoja('Avisos');
    if (!hAvisos) return null;
    const hoy = fechaHoyISO();
    const ahoraTS = fechaHoraActualISO();
    const idAviso = 'AV' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    const dest = Array.isArray(cfg.destinatario)
      ? parsearDestinatarios(cfg.destinatario).join(',')
      : String(cfg.destinatario || 'todos').trim();
    if (!dest) return null;
    const modulo = MODULOS_AVISO.includes(cfg.modulo) ? cfg.modulo : 'general';
    const prioridad = String(cfg.prioridad || 'normal').trim().toLowerCase() === 'urgente' ? 'urgente' : 'normal';
    const titulo = String(cfg.titulo || '').trim() || String(cfg.mensaje).trim().slice(0, 60);
    const autorId = String(cfg.id_autor || 'SISTEMA').trim() || 'SISTEMA';
    const idPadre = String(cfg.id_padre || '').trim();

    agregarFilaPorEncabezado('Avisos', COLS_AVISOS_BASE, {
      id_aviso: idAviso,
      tipo: String(cfg.tipo || 'sistema'),
      destinatario: dest,
      titulo: titulo,
      mensaje: String(cfg.mensaje).trim(),
      fecha_inicio: hoy,
      fecha_fin: normalizarFechaISO(cfg.fecha_fin || ''),
      prioridad: prioridad,
      id_autor: autorId,
      enterados_json: '[]',
      modulo: modulo,
      ref_id: String(cfg.ref_id || ''),
      creado_en: ahoraTS,
      id_padre: idPadre
    });
    enviarPushAviso(dest, autorId, titulo, String(cfg.mensaje).trim(), idPadre || idAviso, null);
    return { id_aviso: idAviso, creado_en: ahoraTS };
  } catch (err) {
    console.error('Error al registrar aviso de sistema: ' + err.message);
    return null;
  }
}

function crearAviso(d) {
  const u = sesion(d.token);
  const mensaje = String(d.mensaje || '').trim();
  if (!mensaje) throw new Error('El mensaje del aviso no puede estar vacío');

  return conBloqueo(() => {
    const hAvisos = hoja('Avisos');
    if (!hAvisos) throw new Error('Hoja no encontrada: Avisos');
    const hoy = fechaHoyISO();
    const ahoraTS = fechaHoraActualISO();
    const idPadre = String(d.id_padre || '').trim();

    let tipo = 'manual';
    let destFinal = '';
    let titulo = String(d.titulo || '').trim();
    let modulo = MODULOS_AVISO.includes(d.modulo) ? d.modulo : 'general';
    let refId = String(d.ref_id || '').trim();
    let prioridad = String(d.prioridad || 'normal').trim().toLowerCase() === 'urgente' ? 'urgente' : 'normal';
    let fechaFin = normalizarFechaISO(d.fecha_fin || '');
    let padre = null;

    if (idPadre) {
      padre = filas('Avisos').find(x => x.id_aviso === idPadre && !esEjemplo(x.id_aviso));
      if (!padre) throw new Error('El aviso original no fue encontrado');
      if (!usuarioPuedeVerAviso(padre, u)) {
        throw new Error('Sin permiso para responder en este aviso');
      }
      tipo = 'respuesta';
      destFinal = String(padre.destinatario || 'todos').trim();
      modulo = MODULOS_AVISO.includes(padre.modulo) ? padre.modulo : 'general';
      refId = String(padre.ref_id || '');
      prioridad = String(padre.prioridad || 'normal').trim().toLowerCase() === 'urgente' ? 'urgente' : 'normal';
      titulo = 'Re: ' + String(padre.titulo || 'Aviso').trim();
      fechaFin = '';
    } else {
      const tokens = parsearDestinatarios(d.destinatario);
      if (!tokens.length) throw new Error('Selecciona al menos un destinatario');
      destFinal = tokens.join(',');
      if (!titulo) titulo = mensaje.length > 60 ? mensaje.slice(0, 57) + '…' : mensaje;
    }

    const idAviso = 'AV' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    agregarFilaPorEncabezado('Avisos', COLS_AVISOS_BASE, {
      id_aviso: idAviso,
      tipo: tipo,
      destinatario: destFinal,
      titulo: titulo,
      mensaje: mensaje,
      fecha_inicio: hoy,
      fecha_fin: fechaFin,
      prioridad: prioridad,
      id_autor: u.id_usuario,
      enterados_json: '[]',
      modulo: modulo,
      ref_id: refId,
      creado_en: ahoraTS,
      id_padre: idPadre
    });

    if (d.enviar_correo === true) {
      const usuariosActivos = filas('Usuarios').filter(x => !esEjemplo(x.id_usuario) && x.estado === 'activo' && x.correo);
      const tokens = parsearDestinatarios(destFinal);
      const destinatariosMail = usuariosActivos.filter(usr => {
        if (usr.id_usuario === u.id_usuario) return false;
        if (padre && padre.id_autor && padre.id_autor !== 'SISTEMA' && usr.id_usuario === padre.id_autor) return true;
        return destinatarioCoincideUsuario(tokens, usr);
      });
      const vistosMail = {};
      const correos = destinatariosMail
        .map(usr => String(usr.correo || '').trim().toLowerCase())
        .filter(c => c && !vistosMail[c] && (vistosMail[c] = true));

      if (correos.length) {
        const mapaUsr = {};
        usuariosActivos.forEach(usr => { mapaUsr[usr.id_usuario] = usr; });
        const destEtq = formatearEtiquetaDestinatario(destFinal, mapaUsr);
        const modEtqMap = {
          general: 'General', clases: 'Clases', guardias: 'Guardias',
          solic: 'Solicitudes', rotaciones: 'Rotaciones', calificaciones: 'Calificaciones',
          tesis: 'Tesis', expediente: 'Expedientes', evaluaciones: 'Evaluaciones', disciplina: 'Disciplina'
        };
        const asuntoMail = (prioridad === 'urgente' ? '[URGENTE] ' : '') + titulo;
        avisar(
          correos,
          asuntoMail,
          u.nombre + ' (' + u.rol + ') envió un aviso en el Tablero:\n\n' + mensaje,
          {
            htmlCfg: {
              insignia: idPadre ? 'Respuesta en aviso' : (prioridad === 'urgente' ? 'Aviso urgente' : 'Aviso interno'),
              tipoInsignia: prioridad === 'urgente' ? 'bad' : 'navy',
              titulo: titulo,
              cuerpo: mensaje,
              detalles: [
                ['Remitente', u.nombre + ' (' + u.rol + ')'],
                ['Para', destEtq],
                ['Apartado', modEtqMap[modulo] || 'General'],
                ['Fecha y hora', ahoraTS]
              ],
              nota: 'Ingresa al apartado Avisos del Tablero para confirmar de enterado o responder.'
            }
          }
        );
      }
    }

    enviarPushAviso(
      destFinal,
      u.id_usuario,
      (prioridad === 'urgente' ? '[URGENTE] ' : '') + titulo,
      u.nombre + ': ' + mensaje,
      idPadre || idAviso,
      padre
    );

    return {
      id_aviso: idAviso,
      creado_en: ahoraTS,
      mensaje: idPadre ? 'Respuesta enviada.' : 'Aviso enviado correctamente.'
    };
  });
}

function confirmarEnterado(d) {
  const u = sesion(d.token);
  if (!d.id_aviso) throw new Error('ID de aviso requerido');

  return conBloqueo(() => {
    const av = filas('Avisos').find(x => x.id_aviso === d.id_aviso && !esEjemplo(x.id_aviso));
    if (!av) throw new Error('Aviso no encontrado');
    if (!usuarioPuedeVerAviso(av, u)) {
      throw new Error('Sin permiso para confirmar este aviso');
    }

    const enterados = parsearEnterados(av.enterados_json);
    const ya = enterados.find(e => e.id === u.id_usuario);
    if (ya) {
      return {
        id_aviso: av.id_aviso,
        ya_confirmado: true,
        fecha: ya.fecha,
        enterados: enterados,
        mensaje: 'Ya habías confirmado de enterado.'
      };
    }

    const ahoraTS = fechaHoraActualISO();
    enterados.push({
      id: u.id_usuario,
      nombre: u.nombre,
      rol: u.rol,
      fecha: ahoraTS
    });
    actualizar('Avisos', av._fila, { enterados_json: JSON.stringify(enterados) });

    return {
      id_aviso: av.id_aviso,
      ya_confirmado: false,
      fecha: ahoraTS,
      enterados: enterados,
      mensaje: 'Confirmación de enterado registrada.'
    };
  });
}

function eliminarAviso(d) {
  const u = sesion(d.token);
  if (!d.id_aviso) throw new Error('ID de aviso requerido');

  return conBloqueo(() => {
    const todos = filas('Avisos').filter(x => !esEjemplo(x.id_aviso));
    const av = todos.find(x => x.id_aviso === d.id_aviso);
    if (!av) throw new Error('Aviso no encontrado');
    if (av.id_autor !== u.id_usuario && !tienePermisoTitular(u)) {
      throw new Error('Solo el autor o el profesor titular pueden eliminar este aviso');
    }
    const aBorrar = todos
      .filter(x => x.id_aviso === av.id_aviso || String(x.id_padre || '') === av.id_aviso)
      .sort((a, b) => b._fila - a._fila);
    const hAvisos = hoja('Avisos');
    aBorrar.forEach(item => hAvisos.deleteRow(item._fila));
    return { mensaje: 'Aviso eliminado correctamente.', eliminados: aBorrar.length };
  });
}

function restarDiasISO(isoStr, dias) {
  const m = String(isoStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) - dias);
  const y = dt.getFullYear();
  const mo = ('0' + (dt.getMonth() + 1)).slice(-2);
  const d = ('0' + dt.getDate()).slice(-2);
  return y + '-' + mo + '-' + d;
}

let _CACHE_LECTURA_ACTIVO = false;
let _MEM_FILAS = {};

function limpiarCacheLectura() {
  _MEM_FILAS = {};
}

function filas(n) {
  if (_CACHE_LECTURA_ACTIVO && _MEM_FILAS[n]) {
    return _MEM_FILAS[n].map(r => Object.assign({}, r));
  }
  const hSheet = hoja(n);
  if (!hSheet) throw new Error('Hoja no encontrada: ' + n);
  const v = hSheet.getDataRange().getValues();
  if (v.length <= 1) {
    if (_CACHE_LECTURA_ACTIVO) _MEM_FILAS[n] = [];
    return [];
  }
  const h = v.shift();
  const res = v.map((f, i) => Object.assign({ _fila: i + 2 }, ...h.map((c, j) => ({ [c]: f[j] }))));
  if (_CACHE_LECTURA_ACTIVO) _MEM_FILAS[n] = res;
  return _CACHE_LECTURA_ACTIVO ? res.map(r => Object.assign({}, r)) : res;
}

function actualizar(n, fila, campos) {
  delete _MEM_FILAS[n];
  const keys = Object.keys(campos || {});
  if (!keys.length) return;
  const hSheet = hoja(n);
  let lastCol = hSheet.getLastColumn();
  let h = hSheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const nuevasCols = [];
  keys.forEach(k => {
    if (h.indexOf(k) === -1) {
      h.push(k);
      nuevasCols.push(k);
    }
  });
  if (nuevasCols.length) {
    hSheet.getRange(1, lastCol + 1, 1, nuevasCols.length).setValues([nuevasCols]);
    lastCol = h.length;
  }
  const filaVals = hSheet.getRange(fila, 1, 1, lastCol).getValues()[0];
  while (filaVals.length < lastCol) filaVals.push('');
  keys.forEach(k => {
    const idx = h.indexOf(k);
    if (idx !== -1) filaVals[idx] = campos[k];
  });
  hSheet.getRange(fila, 1, 1, lastCol).setValues([filaVals]);
}

function hash(p, sal) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + p)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}

function validarPass(p) {
  if (!p || p.length < 8 || !/\d/.test(p) || !/[A-Za-z]/.test(p)) {
    throw new Error('La contraseña requiere 8 caracteres, letras y números');
  }
}

function porCorreo(c) {
  const busq = String(c || '').trim().toLowerCase();
  return filas('Usuarios').find(u => String(u.correo).trim().toLowerCase() === busq);
}

function invalidarSesiones(id_usuario) {
  const sesiones = filas('Sesiones').filter(s => s.id_usuario === id_usuario);
  sesiones.reverse().forEach(s => hoja('Sesiones').deleteRow(s._fila));
}

function sesion(token) {
  if (!token) throw new Error('Token requerido');
  const ahora = new Date();
  const s = filas('Sesiones').find(x => x.token === token && new Date(x.expira) > ahora);
  const u = s && filas('Usuarios').find(x => x.id_usuario === s.id_usuario);
  if (!u || u.estado !== 'activo') throw new Error('Sesión no válida');
  return u;
}

function admin(token) {
  const u = sesion(token);
  if (!ADMIN_ROLES.includes(u.rol)) throw new Error('Sin permiso');
  return u;
}

function tienePermisoTitular(u) {
  if (!u) return false;
  if (u.rol === 'titular') return true;
  return u.rol === 'adjunto' && String(u.permiso_titular || '').trim().toLowerCase() === 'sí';
}

function exigirPermisoTitular(token) {
  const u = sesion(token);
  if (!tienePermisoTitular(u)) throw new Error('Esta acción requiere permisos de profesor titular');
  return u;
}

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function correosCoordinacion() {
  const vistos = {};
  return filas('Usuarios')
    .filter(u => ADMIN_ROLES.includes(u.rol) && u.estado === 'activo' && u.correo)
    .map(u => String(u.correo).trim().toLowerCase())
    .filter(c => c && !vistos[c] && (vistos[c] = true));
}

function construirCorreoHTML(cfg) {
  const badgeMap = {
    ok: { bg: '#D6F0E8', ink: '#0F7560', bd: '#9CD9C6' },
    bad: { bg: '#FCE4E0', ink: '#C13027', bd: '#F2B5AC' },
    warn: { bg: '#FDF3D6', ink: '#936518', bd: '#E8C060' },
    navy: { bg: '#E8EFF9', ink: '#0B2A63', bd: '#C5D6F0' }
  };
  const bStyle = badgeMap[cfg.tipoInsignia || 'navy'] || badgeMap.navy;

  let bannerPrueba = '';
  if (cfg.pruebaPara) {
    bannerPrueba = '<div style="background:#FDF3D6;border:1px solid #D4A63A;border-radius:10px;padding:10px 14px;margin-bottom:18px;font-size:12px;color:#7A5214;line-height:1.5">'
      + '<strong style="display:block;margin-bottom:2px">MODO PRUEBAS ACTIVO</strong>'
      + '<span><strong>Para (real):</strong> ' + escHtml(cfg.pruebaPara) + '</span>'
      + (cfg.pruebaCc ? '<br><span><strong>Con copia (CC real):</strong> ' + escHtml(cfg.pruebaCc) + '</span>' : '')
      + '</div>';
  }

  let bloqueCodigo = '';
  if (cfg.codigo) {
    bloqueCodigo = '<div style="margin:20px 0;padding:18px;background:#F4F7FC;border:1.5px solid #D4A63A;border-radius:12px;text-align:center">'
      + '<div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#566A87;margin-bottom:6px">Código de verificación</div>'
      + '<div style="font-family:Consolas,Menlo,monospace;font-size:32px;font-weight:800;letter-spacing:8px;color:#0B2A63">' + escHtml(cfg.codigo) + '</div>'
      + '<div style="font-size:12px;color:#566A87;margin-top:6px">Vigente durante ' + COD_MIN + ' minutos · Uso único</div>'
      + '</div>';
  }

  let tablaDetalles = '';
  if (cfg.detalles && cfg.detalles.length) {
    const filasHtml = cfg.detalles.map(d =>
      '<tr>'
      + '<td style="padding:9px 12px;font-size:12px;font-weight:700;color:#566A87;border-bottom:1px solid #E5ECF6;width:36%;vertical-align:top">' + escHtml(d[0]) + '</td>'
      + '<td style="padding:9px 12px;font-size:13px;font-weight:600;color:#0C1B3A;border-bottom:1px solid #E5ECF6;vertical-align:top">' + escHtml(d[1]) + '</td>'
      + '</tr>'
    ).join('');
    tablaDetalles = '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0;border:1px solid #D6E0F0;border-radius:10px;border-collapse:separate;overflow:hidden;background:#F8FAFD">'
      + filasHtml + '</table>';
  }

  const parrafos = String(cfg.cuerpo || '').split('\n').filter(Boolean)
    .map(p => '<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#243554">' + escHtml(p) + '</p>').join('');

  return '<!DOCTYPE html><html lang="es"><body style="margin:0;padding:0;background:#F4F7FC;font-family:\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif">'
    + '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4F7FC;padding:28px 14px">'
    + '<tr><td align="center">'
    + '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #D6E0F0;box-shadow:0 8px 24px rgba(11,42,99,0.08)">'
    + '<tr><td style="height:4px;background:linear-gradient(90deg,#B8892B 0%,#E8C060 50%,#B8892B 100%)"></td></tr>'
    + '<tr><td style="background:linear-gradient(135deg,#0B2A63 0%,#133B82 100%);padding:24px 28px;color:#FFFFFF">'
    + '<div style="display:inline-block;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,0.12);border:1px solid rgba(232,192,96,0.5);font-size:11px;font-weight:700;letter-spacing:0.6px;color:#FFFFFF;margin-bottom:10px">HOSPITAL REGIONAL ISSSTE LEÓN</div>'
    + '<div style="font-size:20px;font-weight:800;line-height:1.25;color:#FFFFFF">Especialidad Médica de <span style="color:#E8C060">Calidad de la Atención Clínica</span></div>'
    + '<div style="font-size:12px;color:rgba(255,255,255,0.78);margin-top:4px">Tablero de control y seguimiento académico, clínico y operativo</div>'
    + '</td></tr>'
    + '<tr><td style="padding:26px 28px 22px">'
    + bannerPrueba
    + (cfg.insignia ? '<div style="display:inline-block;padding:4px 11px;border-radius:99px;background:' + bStyle.bg + ';color:' + bStyle.ink + ';border:1px solid ' + bStyle.bd + ';font-size:11px;font-weight:800;letter-spacing:0.5px;text-transform:uppercase;margin-bottom:12px">' + escHtml(cfg.insignia) + '</div>' : '')
    + '<h1 style="margin:0 0 12px;font-size:19px;line-height:1.3;color:#0B2A63;font-weight:800">' + escHtml(cfg.titulo || 'Notificación del Tablero') + '</h1>'
    + parrafos
    + bloqueCodigo
    + tablaDetalles
    + (cfg.nota ? '<p style="margin:14px 0 0;font-size:12px;line-height:1.5;color:#566A87">' + escHtml(cfg.nota) + '</p>' : '')
    + '</td></tr>'
    + '<tr><td style="padding:16px 28px;background:#F8FAFD;border-top:1px solid #E5ECF6;font-size:11.5px;color:#566A87;line-height:1.5">'
    + '<strong style="color:#0B2A63">Coordinación de Calidad · ISSSTE León, Guanajuato</strong><br>'
    + 'Mensaje automático generado por el Tablero de Control de la Especialidad.'
    + '</td></tr>'
    + '</table></td></tr></table></body></html>';
}

function avisar(correo, asunto, msg, opciones) {
  try {
    const opts = opciones || {};
    const toArr = Array.isArray(correo) ? correo.filter(Boolean) : [correo].filter(Boolean);
    const toReal = toArr.join(', ');
    if (!toReal) return;

    const ccArr = Array.isArray(opts.cc) ? opts.cc.filter(Boolean) : (opts.cc ? [opts.cc] : []);
    const toSet = {};
    toArr.forEach(c => { toSet[String(c).trim().toLowerCase()] = true; });
    const ccRealArr = ccArr.filter(c => !toSet[String(c).trim().toLowerCase()]);
    const ccReal = ccRealArr.join(', ');

    const destino = CORREO_PRUEBAS ? CORREO_PRUEBAS : toReal;
    const asuntoFinal = CORREO_PRUEBAS ? '[PRUEBA] ' + asunto : asunto;
    const cuerpoTexto = CORREO_PRUEBAS
      ? '[MODO PRUEBAS · Para: ' + toReal + (ccReal ? ' · CC: ' + ccReal : '') + ']\n\n' + msg
      : msg;

    const htmlCfg = Object.assign({
      titulo: asunto,
      cuerpo: msg
    }, opts.htmlCfg || {}, CORREO_PRUEBAS ? { pruebaPara: toReal, pruebaCc: ccReal } : {});
    const htmlBody = construirCorreoHTML(htmlCfg);

    const payload = {
      to: destino,
      subject: asuntoFinal,
      body: cuerpoTexto,
      htmlBody: htmlBody,
      name: 'Tablero · Calidad ISSSTE León'
    };
    if (!CORREO_PRUEBAS && ccReal) payload.cc = ccReal;

    MailApp.sendEmail(payload);
  } catch (err) {
    console.error('Error al enviar correo a ' + correo + ': ' + err.message);
  }
}

/* Control de fuerza bruta mediante CacheService */
function registrarFallo(prefijo, clave) {
  try {
    const cache = CacheService.getScriptCache();
    const k = prefijo + '_' + String(clave).trim().toLowerCase();
    const fallos = parseInt(cache.get(k) || '0', 10) + 1;
    cache.put(k, String(fallos), BLOQUEO_MIN * 60);
    return fallos;
  } catch (e) {
    return 1;
  }
}

function verificarBloqueo(prefijo, clave, maxFallos, mensajeError) {
  try {
    const cache = CacheService.getScriptCache();
    const k = prefijo + '_' + String(clave).trim().toLowerCase();
    const fallos = parseInt(cache.get(k) || '0', 10);
    if (fallos >= maxFallos) throw new Error(mensajeError);
  } catch (e) {
    if (e.message === mensajeError) throw e;
  }
}

function limpiarFallos(prefijo, clave) {
  try {
    const cache = CacheService.getScriptCache();
    cache.remove(prefijo + '_' + String(clave).trim().toLowerCase());
  } catch (e) {}
}

/* ---------- acceso ---------- */
function solicitarAcceso(d) {
  if (!d.nombre || !d.correo || !d.rol) throw new Error('Faltan datos');
  const rol = String(d.rol).trim();
  if (!['R1', 'R2', 'R3', 'rotante'].includes(rol)) throw new Error('Rol no permitido en solicitud');
  validarPass(d.password);

  return conBloqueo(() => {
    if (porCorreo(d.correo)) throw new Error('Este correo ya tiene una solicitud o cuenta');
    const sal = Utilities.getUuid();
    const idNuevo = 'U' + Date.now() + '-' + sal.slice(0, 4);
    hoja('Usuarios').appendRow([
      idNuevo,
      String(d.nombre).trim(),
      String(d.correo).trim().toLowerCase(),
      String(d.telefono || '').trim(),
      rol,
      String(d.grado || rol).trim(),
      'pendiente',
      hash(d.password, sal),
      sal,
      new Date(),
      '',
      '',
      ''
    ]);

    const correoSolic = String(d.correo).trim().toLowerCase();
    const admins = correosCoordinacion();
    const asuntoAcc = 'Nueva solicitud de acceso · ' + String(d.nombre).trim();
    const msgAcc = String(d.nombre).trim() + ' (' + rol + ') solicita acceso al Tablero de Control. Ingresa al apartado de Solicitudes para aprobar o rechazar el registro.';
    avisar(admins.length ? admins : [correoSolic], asuntoAcc, msgAcc, {
      htmlCfg: {
        insignia: 'Acceso pendiente',
        tipoInsignia: 'warn',
        titulo: 'Nueva solicitud de acceso al tablero',
        cuerpo: 'Un integrante ha solicitado registro en el Tablero de Control. Cualquier integrante de la coordinación (Titular o Adjuntos) puede autorizar o rechazar la solicitud desde el módulo de Solicitudes.',
        detalles: [
          ['Solicitante', String(d.nombre).trim()],
          ['Correo', correoSolic],
          ['Rol solicitado', rol],
          ['Fecha de solicitud', fechaHoyISO()]
        ],
        nota: 'Al resolver la solicitud, el solicitante recibirá confirmación automática con copia al resto de la coordinación.'
      }
    });

    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'solic',
      ref_id: idNuevo,
      destinatario: 'coordinacion',
      titulo: 'Nueva solicitud de acceso: ' + String(d.nombre).trim(),
      mensaje: String(d.nombre).trim() + ' (' + rol + ') solicitó acceso al tablero. Revisa el apartado de Solicitudes para aprobar o rechazar.',
      prioridad: 'urgente',
      id_autor: 'SISTEMA'
    });

    return 'Solicitud enviada. Recibirás un aviso al ser aprobada.';
  });
}

function login(d) {
  if (!d.correo || !d.password) throw new Error('Faltan credenciales');
  const correoLimpio = String(d.correo).trim().toLowerCase();

  verificarBloqueo(
    'login',
    correoLimpio,
    MAX_FALLOS_LOGIN,
    'Demasiados intentos fallidos. Tu cuenta está temporalmente bloqueada por ' + BLOQUEO_MIN + ' minutos.'
  );

  const u = porCorreo(correoLimpio);
  if (!u || !u.sal || !u.hash || hash(d.password, u.sal) !== u.hash) {
    registrarFallo('login', correoLimpio);
    throw new Error('Correo o contraseña incorrectos');
  }

  if (u.estado === 'pendiente') throw new Error('Tu solicitud aún está en revisión');
  if (u.estado !== 'activo') throw new Error('Cuenta sin acceso. Contacta a la coordinación');

  limpiarFallos('login', correoLimpio);

  return conBloqueo(() => {
    const token = Utilities.getUuid() + Utilities.getUuid();
    const expira = new Date(Date.now() + SES_HORAS * 3600000);
    hoja('Sesiones').appendRow([token, u.id_usuario, expira]);
    return { token, nombre: u.nombre, rol: u.rol, id_usuario: u.id_usuario };
  });
}

function logout(d) {
  if (!d.token) return 'Sesión cerrada';
  return conBloqueo(() => {
    const s = filas('Sesiones').find(x => x.token === d.token);
    if (s) hoja('Sesiones').deleteRow(s._fila);
    return 'Sesión cerrada';
  });
}

function recuperar(d) {
  const correoLimpio = String(d.correo || '').trim().toLowerCase();
  if (!correoLimpio) return 'Si el correo está registrado, enviamos un código.';

  const u = porCorreo(correoLimpio);
  if (u && u.estado === 'activo') {
    conBloqueo(() => {
      const cod = String(Math.floor(100000 + Math.random() * 900000));
      const expira = new Date(Date.now() + COD_MIN * 60000);
      hoja('Recuperacion').appendRow([u.id_usuario, hash(cod, u.sal), expira]);
      avisar(
        u.correo,
        'Código para restablecer contraseña',
        'Hola ' + u.nombre + ',\n\nTu código de recuperación es: ' + cod + '\nVence en ' + COD_MIN + ' minutos.',
        {
          htmlCfg: {
            insignia: 'Recuperación de acceso',
            tipoInsignia: 'navy',
            titulo: 'Restablece tu contraseña',
            cuerpo: 'Hola ' + u.nombre + ',\nRecibimos una solicitud para restablecer la contraseña de tu cuenta en el Tablero de Control. Ingresa el siguiente código en la pantalla de acceso:',
            codigo: cod,
            nota: 'Si no solicitaste este cambio, puedes ignorar este correo de forma segura; tu contraseña actual no será modificada.'
          }
        }
      );
    });
  }
  return 'Si el correo está registrado, enviamos un código.';
}

function restablecer(d) {
  if (!d.correo || !d.codigo || !d.nueva) throw new Error('Faltan datos');
  const correoLimpio = String(d.correo).trim().toLowerCase();
  validarPass(d.nueva);

  verificarBloqueo(
    'restablecer',
    correoLimpio,
    5,
    'Demasiados intentos fallidos con el código. Solicita uno nuevo.'
  );

  return conBloqueo(() => {
    const u = porCorreo(correoLimpio);
    const ahora = new Date();
    const recs = filas('Recuperacion').filter(x => x.id_usuario === (u && u.id_usuario) && new Date(x.expira) > ahora);
    const r = recs.length ? recs[recs.length - 1] : null;

    if (!u || !r || r.codigo_hash !== hash(String(d.codigo).trim(), u.sal)) {
      registrarFallo('restablecer', correoLimpio);
      throw new Error('Código inválido o vencido');
    }

    limpiarFallos('restablecer', correoLimpio);

    const nuevaSal = Utilities.getUuid();
    actualizar('Usuarios', u._fila, { hash: hash(d.nueva, nuevaSal), sal: nuevaSal });

    hoja('Recuperacion').deleteRow(r._fila);
    invalidarSesiones(u.id_usuario);

    return 'Contraseña actualizada. Inicia sesión nuevamente.';
  });
}

function cambiarPassword(d) {
  const u = sesion(d.token);
  if (!d.actual || !d.nueva) throw new Error('Faltan datos');
  if (hash(d.actual, u.sal) !== u.hash) throw new Error('La contraseña actual no coincide');
  validarPass(d.nueva);

  return conBloqueo(() => {
    const nuevaSal = Utilities.getUuid();
    actualizar('Usuarios', u._fila, { hash: hash(d.nueva, nuevaSal), sal: nuevaSal });
    invalidarSesiones(u.id_usuario);
    const nuevoToken = Utilities.getUuid() + Utilities.getUuid();
    const expira = new Date(Date.now() + SES_HORAS * 3600000);
    hoja('Sesiones').appendRow([nuevoToken, u.id_usuario, expira]);

    return { mensaje: 'Contraseña actualizada con éxito', nuevoToken };
  });
}

/* ---------- administración (titular y adjuntos) ---------- */
function listarUsuarios(d) {
  admin(d.token);
  return filas('Usuarios').map(u => ({
    id: u.id_usuario,
    nombre: u.nombre,
    correo: u.correo,
    telefono: u.telefono,
    rol: u.rol,
    grado: u.grado,
    estado: u.estado,
    fecha_solicitud: u.fecha_solicitud
  }));
}

function resolverSolicitud(d) {
  const a = admin(d.token);
  return conBloqueo(() => {
    const u = filas('Usuarios').find(x => x.id_usuario === d.id && x.estado === 'pendiente');
    if (!u) throw new Error('Solicitud no encontrada');
    const ok = d.aprobar === true;
    actualizar('Usuarios', u._fila, {
      estado: ok ? 'activo' : 'rechazado',
      fecha_resolucion: new Date(),
      id_aprueba: a.id_usuario
    });

    const ccCoord = correosCoordinacion();
    avisar(
      u.correo,
      ok ? 'Acceso aprobado · Tablero de Especialidad' : 'Solicitud no aprobada · Tablero de Especialidad',
      ok
        ? 'Hola ' + u.nombre + ',\n\nTu solicitud de acceso al Tablero de Calidad ha sido aprobada con el rol de ' + u.rol + ' por ' + a.nombre + '.\nYa puedes iniciar sesión con tu correo y contraseña.'
        : 'Hola ' + u.nombre + ',\n\nTu solicitud de acceso no fue aprobada por la coordinación (' + a.nombre + '). Para mayores informes comunícate con la coordinación de la especialidad.',
      {
        cc: ccCoord,
        htmlCfg: {
          insignia: ok ? 'Acceso aprobado' : 'Solicitud rechazada',
          tipoInsignia: ok ? 'ok' : 'bad',
          titulo: ok ? 'Bienvenido al Tablero de Control' : 'Solicitud de acceso no aprobada',
          cuerpo: ok
            ? 'Hola ' + u.nombre + ',\nTu solicitud de acceso al Tablero de Control de la Especialidad ha sido autorizada. Ya puedes iniciar sesión con tu correo y la contraseña que registraste.'
            : 'Hola ' + u.nombre + ',\nTu solicitud de registro en el Tablero de Control no fue aprobada en esta ocasión. Si consideras que se trata de un error, acércate a la Coordinación de Calidad.',
          detalles: [
            ['Nombre', u.nombre],
            ['Correo', u.correo],
            ['Rol', u.rol],
            ['Resolución', ok ? 'Aprobada' : 'No aprobada'],
            ['Resuelto por', a.nombre]
          ]
        }
      }
    );

    return ok ? 'Usuario aprobado con éxito' : 'Solicitud rechazada';
  });
}

function darDeBaja(d) {
  const a = admin(d.token);
  return conBloqueo(() => {
    const u = filas('Usuarios').find(x => x.id_usuario === d.id);
    if (!u) throw new Error('Usuario no encontrado');
    if (u.id_usuario === a.id_usuario) throw new Error('No puedes darte de baja a ti mismo');
    if (u.rol === 'titular') throw new Error('No se puede dar de baja al profesor titular');
    if (u.rol === 'adjunto' && !tienePermisoTitular(a)) throw new Error('Solo el titular (o un adjunto con permisos de titular) puede dar de baja a un profesor adjunto');

    actualizar('Usuarios', u._fila, { estado: 'baja', fecha_baja: fechaHoyISO(), permiso_titular: '' });
    invalidarSesiones(u.id_usuario);

    return 'Usuario dado de baja y acceso revocado. Su historial y documentos se conservaron intactos.';
  });
}

function reactivar(d) {
  const a = admin(d.token);
  return conBloqueo(() => {
    const u = filas('Usuarios').find(x => x.id_usuario === d.id && x.estado === 'baja');
    if (!u) throw new Error('Usuario no encontrado o no está en baja');
    if (u.rol === 'adjunto' && !tienePermisoTitular(a)) throw new Error('Solo el titular (o un adjunto con permisos de titular) puede reactivar a un profesor adjunto');
    actualizar('Usuarios', u._fila, { estado: 'activo', fecha_baja: '' });
    return 'Acceso reactivado correctamente';
  });
}

function crearProfesorAdjunto(d) {
  const actor = exigirPermisoTitular(d.token);
  const nombre = String(d.nombre || '').trim();
  const correo = String(d.correo || '').trim().toLowerCase();
  const telefono = String(d.telefono || '').trim();
  const permisoTit = (d.permiso_titular === true || String(d.permiso_titular || '').toLowerCase() === 'sí') ? 'sí' : '';
  if (!nombre || !correo) throw new Error('Nombre y correo son obligatorios');
  validarPass(d.password);

  return conBloqueo(() => {
    if (porCorreo(correo)) throw new Error('Ya existe una cuenta registrada con ese correo');
    const sal = Utilities.getUuid();
    const idNuevo = 'U' + Date.now() + '-' + sal.slice(0, 4);
    const hSheet = hoja('Usuarios');
    hSheet.appendRow([
      idNuevo,
      nombre,
      correo,
      telefono,
      'adjunto',
      'Adjunto',
      'activo',
      hash(d.password, sal),
      sal,
      new Date(),
      new Date(),
      actor.id_usuario,
      ''
    ]);
    const nuevaFila = hSheet.getDataRange().getValues().length;
    if (permisoTit) {
      actualizar('Usuarios', nuevaFila, { permiso_titular: 'sí' });
    }
    const msg = 'Hola ' + nombre + ',\n\n'
      + 'Has sido dado de alta como Profesor Adjunto en el Tablero de Control de la Especialidad en Calidad de la Atención Clínica.'
      + (permisoTit ? '\nAdemás, se te han otorgado permisos de Profesor Titular para suplencia y coordinación.' : '');
    avisar(correo, 'Alta como Profesor Adjunto · Tablero de Residencia', msg, {
      cc: correosCoordinacion(),
      htmlCfg: {
        insignia: permisoTit ? 'Adjunto · Permisos de Titular' : 'Profesor Adjunto',
        colorInsignia: 'green',
        titulo: 'Bienvenido a la Coordinación del Tablero',
        cuerpo: msg,
        detalles: [
          ['Nombre', nombre],
          ['Correo de acceso', correo],
          ['Rol asignado', permisoTit ? 'Profesor Adjunto (con permisos de Titular)' : 'Profesor Adjunto'],
          ['Dado de alta por', actor.nombre]
        ],
        nota: 'Inicia sesión con tu correo y la contraseña temporal proporcionada por el titular.'
      }
    });
    return { mensaje: 'Profesor adjunto dado de alta correctamente.', id: idNuevo };
  });
}

function togglePermisoTitular(d) {
  const actor = exigirPermisoTitular(d.token);
  if (!d.id_usuario) throw new Error('ID de usuario requerido');
  return conBloqueo(() => {
    const u = filas('Usuarios').find(x => x.id_usuario === d.id_usuario);
    if (!u) throw new Error('Usuario no encontrado');
    if (u.rol !== 'adjunto') throw new Error('Los permisos de suplencia de titular solo se asignan a profesores adjuntos');
    if (u.id_usuario === actor.id_usuario) throw new Error('No puedes modificar tus propios permisos de titular');
    const otorgar = d.otorgar === true || String(d.otorgar || '').toLowerCase() === 'sí';
    actualizar('Usuarios', u._fila, { permiso_titular: otorgar ? 'sí' : '' });
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'expediente',
      ref_id: u.id_usuario,
      destinatario: u.id_usuario,
      titulo: otorgar ? 'Permisos de Profesor Titular asignados' : 'Permisos de Profesor Titular revocados',
      mensaje: otorgar
        ? actor.nombre + ' te otorgó permisos de Profesor Titular para suplencia y gestión completa de coordinación.'
        : actor.nombre + ' revocó tus permisos de suplencia de Profesor Titular.',
      prioridad: 'normal',
      id_autor: actor.id_usuario
    });
    return {
      mensaje: otorgar ? 'Permisos de Titular otorgados a ' + u.nombre + '.' : 'Permisos de Titular revocados a ' + u.nombre + '.',
      permiso_titular: otorgar ? 'sí' : ''
    };
  });
}

/* Purga periódica de sesiones y códigos expirados (ejecutable vía trigger) */
function purgarVencidos() {
  return conBloqueo(() => {
    const ahora = new Date();
    let purgadosSes = 0, purgadosRec = 0;

    const sVencidas = filas('Sesiones').filter(s => new Date(s.expira) <= ahora);
    sVencidas.reverse().forEach(s => {
      hoja('Sesiones').deleteRow(s._fila);
      purgadosSes++;
    });

    const rVencidos = filas('Recuperacion').filter(r => new Date(r.expira) <= ahora);
    rVencidos.reverse().forEach(r => {
      hoja('Recuperacion').deleteRow(r._fila);
      purgadosRec++;
    });

    return { purgadosSes, purgadosRec };
  });
}

/* Alta inicial del primer titular */
function crearTitular(datos) {
  return conBloqueo(() => {
    const existente = filas('Usuarios').find(u => u.rol === 'titular' && u.estado === 'activo');
    if (existente) throw new Error('Ya existe un titular activo en el sistema: ' + existente.nombre);

    const d = datos || {};
    const nombre = d.nombre || 'Profesor Titular';
    const correo = (d.correo || 'titular.calidad@gmail.com').trim().toLowerCase();
    const pass = d.password || 'Cambiar123!';
    validarPass(pass);

    const sal = Utilities.getUuid();
    hoja('Usuarios').appendRow([
      'U' + Date.now() + '-' + sal.slice(0, 4),
      nombre,
      correo,
      d.telefono || '',
      'titular',
      'titular',
      'activo',
      hash(pass, sal),
      sal,
      new Date(),
      new Date(),
      'SISTEMA',
      ''
    ]);

    return {
      mensaje: 'Titular creado con éxito',
      correo: correo,
      instruccion: 'Inicia sesión inmediatamente y cambia tu contraseña.'
    };
  });
}

function obtenerInfoHojas(d) {
  admin(d.token);
  const ss = SpreadsheetApp.getActive();
  return ss.getSheets().map(s => {
    const name = s.getName();
    const lastRow = s.getLastRow();
    const lastCol = s.getLastColumn();
    let encabezados = [];
    if (lastRow >= 1 && lastCol >= 1) {
      encabezados = s.getRange(1, 1, 1, lastCol).getValues()[0];
    }
    return {
      nombre: name,
      filas: lastRow,
      columnas: lastCol,
      encabezados: encabezados
    };
  });
}

/* ---------- TABLERO PRINCIPAL Y LÓGICA DE NEGOCIO ---------- */
function obtenerTablero(d) {
  _MEM_FILAS = {};
  _CACHE_LECTURA_ACTIVO = true;
  try {
  const u = sesion(d.token);
  const ahora = new Date();
  const hoyISO = fechaHoyISO();
  const esAdmin = ADMIN_ROLES.includes(u.rol);

  // Mapa de usuarios para resolver nombres y expedientes (datos sensibles protegidos)
  const todosUsuarios = filas('Usuarios')
    .filter(x => !esEjemplo(x.id_usuario))
    .map(x => {
      const esPropio = x.id_usuario === u.id_usuario;
      const base = {
        id: x.id_usuario,
        nombre: x.nombre,
        rol: x.rol,
        grado: x.grado,
        correo: x.correo,
        estado: x.estado,
        fecha_baja: normalizarFechaISO(x.fecha_baja),
        permiso_titular: String(x.permiso_titular || '').trim().toLowerCase() === 'sí' ? 'sí' : '',
        foto_perfil: x.foto_perfil || ''
      };
      if (esAdmin || esPropio) {
        base.telefono = x.telefono || '';
        base.domicilio = x.domicilio || '';
        base.contacto_emergencia = x.contacto_emergencia || '';
        base.tel_emergencia = x.tel_emergencia || '';
        base.parentesco_emergencia = x.parentesco_emergencia || '';
      }
      return base;
    });
  const mapaUsuarios = {};
  todosUsuarios.forEach(x => { mapaUsuarios[x.id] = x; });

  // 1. Avisos, chat interno, notificaciones automáticas e historial de acuses
  const usuariosActivos = todosUsuarios.filter(x => x.estado === 'activo');
  const todosAvisosRaw = filas('Avisos').filter(a => !esEjemplo(a.id_aviso));
  const respuestasPorPadre = {};
  todosAvisosRaw.forEach(a => {
    const pid = String(a.id_padre || '').trim();
    if (!pid) return;
    if (!respuestasPorPadre[pid]) respuestasPorPadre[pid] = [];
    const autorInfo = mapaUsuarios[a.id_autor];
    respuestasPorPadre[pid].push({
      id_aviso: a.id_aviso,
      id_padre: pid,
      mensaje: a.mensaje,
      id_autor: a.id_autor || 'SISTEMA',
      nombre_autor: a.id_autor === 'SISTEMA' ? 'Sistema del Tablero' : (autorInfo ? autorInfo.nombre : (a.id_autor || 'Sistema')),
      rol_autor: a.id_autor === 'SISTEMA' ? 'sistema' : (autorInfo ? autorInfo.rol : ''),
      foto_autor: autorInfo ? (autorInfo.foto_perfil || '') : '',
      creado_en: normalizarTimestampAviso(a),
      es_autor: String(a.id_autor || '') === u.id_usuario
    });
  });
  Object.keys(respuestasPorPadre).forEach(pid => {
    respuestasPorPadre[pid].sort((x, y) => (x.creado_en < y.creado_en ? -1 : x.creado_en > y.creado_en ? 1 : 0));
  });

  const avisos = todosAvisosRaw
    .filter(a => !String(a.id_padre || '').trim() && usuarioPuedeVerAviso(a, u))
    .map(a => {
      const ini = normalizarFechaISO(a.fecha_inicio);
      const fin = normalizarFechaISO(a.fecha_fin);
      const vig = (!ini || ini <= hoyISO) && (!fin || fin >= hoyISO);
      const enterados = parsearEnterados(a.enterados_json);
      const esperados = resolverDestinatariosConfirmacion(a.destinatario, usuariosActivos, a.id_autor);
      const respuestas = respuestasPorPadre[a.id_aviso] || [];
      const creadoEn = normalizarTimestampAviso(a);
      const ultimaAct = respuestas.length ? respuestas[respuestas.length - 1].creado_en : creadoEn;
      const autorInfo = mapaUsuarios[a.id_autor];
      const esAutor = String(a.id_autor || '') === u.id_usuario;
      const tokensDest = parsearDestinatarios(a.destinatario);
      const soyDest = destinatarioCoincideUsuario(tokensDest, u);
      const reqMiEnterado = soyDest && !esAutor;
      const miEnt = enterados.find(e => e.id === u.id_usuario) || null;
      return {
        id_aviso: a.id_aviso,
        tipo: a.tipo || 'general',
        modulo: MODULOS_AVISO.includes(a.modulo) ? a.modulo : 'general',
        ref_id: String(a.ref_id || ''),
        destinatario: a.destinatario,
        destinatario_label: formatearEtiquetaDestinatario(a.destinatario, mapaUsuarios),
        titulo: a.titulo,
        mensaje: a.mensaje,
        fecha_inicio: ini,
        fecha_fin: fin,
        vigente: vig,
        prioridad: String(a.prioridad || 'normal').trim().toLowerCase() === 'urgente' ? 'urgente' : 'normal',
        id_autor: a.id_autor || 'SISTEMA',
        nombre_autor: (!a.id_autor || a.id_autor === 'SISTEMA') ? 'Sistema del Tablero' : (autorInfo ? autorInfo.nombre : a.id_autor),
        rol_autor: (!a.id_autor || a.id_autor === 'SISTEMA') ? 'sistema' : (autorInfo ? autorInfo.rol : ''),
        foto_autor: autorInfo ? (autorInfo.foto_perfil || '') : '',
        creado_en: creadoEn,
        ultima_actividad: ultimaAct,
        es_autor: esAutor,
        requiere_mi_enterado: reqMiEnterado,
        mi_enterado: miEnt,
        enterados: enterados,
        destinatarios_esperados: esperados.map(x => ({ id: x.id, nombre: x.nombre, rol: x.rol })),
        respuestas: respuestas
      };
    })
    .sort((a, b) => (a.ultima_actividad > b.ultima_actividad ? -1 : a.ultima_actividad < b.ultima_actividad ? 1 : 0));

  const avisosSinEnterado = avisos.filter(a => a.requiere_mi_enterado && !a.mi_enterado).length;

  // 2. Clases con cálculo de plazos, ciclo de residencia (mar–feb), unidades didácticas y disponibilidad
  const cicloActual = calcularCicloResidencia(hoyISO);
  const rawUsuariosSheet = filas('Usuarios');
  const rotacionesEfectivas = obtenerRotacionesEfectivas(rawUsuariosSheet);
  const vacacionesEfectivas = obtenerVacacionesOficialesEfectivas(rawUsuariosSheet);

  const todasClases = filas('Clases').filter(c => !esEjemplo(c.id_clase));
  // Pre-calcular mes límite proyectado por Unidad Didáctica (cuando no esté fijado en la fila)
  const limitesUnidadMap = {};
  todasClases.forEach(c => {
    const rawF = String(c.fecha || '').trim();
    const fCand = normalizarFechaISO(c.fecha);
    const fExact = /^\d{4}-\d{2}-\d{2}$/.test(fCand) ? fCand : '';
    const mProy = normalizarMesProyectado(c.mes_proyectado || (!fExact ? rawF : ''), c.ciclo || cicloActual) || (fExact ? fExact.slice(0, 7) : '');
    const cic = fExact ? calcularCicloResidencia(fExact) : (mProy ? calcularCicloResidencia(mProy + '-01') : (String(c.ciclo || '').trim() || cicloActual));
    const blq = String(c.bloque || '').trim();
    if (!blq) return;
    const key = cic + '|' + String(c.grado || '').trim() + '|' + blq;
    const limFila = normalizarMesProyectado(c.mes_limite_unidad, cic) || mProy;
    if (limFila && (!limitesUnidadMap[key] || limFila > limitesUnidadMap[key])) {
      limitesUnidadMap[key] = limFila;
    }
  });

  const clases = todasClases.map(c => {
    const rawFechaStr = String(c.fecha || '').trim();
    const fechaNormCandidate = normalizarFechaISO(c.fecha);
    const tieneFechaExacta = /^\d{4}-\d{2}-\d{2}$/.test(fechaNormCandidate);
    const fechaISO = tieneFechaExacta ? fechaNormCandidate : '';
    const modalidad = String(c.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina';
    const esMatutina = modalidad === 'matutina';
    const mesProy = normalizarMesProyectado(c.mes_proyectado || (!tieneFechaExacta ? rawFechaStr : ''), c.ciclo || cicloActual) || (fechaISO ? fechaISO.slice(0, 7) : '');
    const ciclo = fechaISO ? calcularCicloResidencia(fechaISO) : (mesProy ? calcularCicloResidencia(mesProy + '-01') : (String(c.ciclo || '').trim() || cicloActual));
    const bloque = String(c.bloque || '').trim();
    const trimestre = String(c.trimestre || '').trim() || calcularTrimestreResidencia(fechaISO || mesProy);
    const unitKey = ciclo + '|' + String(c.grado || '').trim() + '|' + bloque;
    const mesLimiteUnidad = normalizarMesProyectado(c.mes_limite_unidad, ciclo) || (bloque ? limitesUnidadMap[unitKey] : '') || mesProy || '';
    const limDiaUnidad = mesLimiteUnidad ? ultimoDiaMesISO(mesLimiteUnidad) : '';
    const esFinalEst = ESTATUS_FINALES_CLASE.includes(String(c.estatus || '').trim().toLowerCase());
    const excedeProyeccion = Boolean(limDiaUnidad && ((fechaISO && fechaISO > limDiaUnidad) || (!esFinalEst && !fechaISO && hoyISO > limDiaUnidad)));
    const limiteEnvio = (!esMatutina && fechaISO) ? restarDiasISO(fechaISO, 7) : '';
    const limiteRetro = (!esMatutina && fechaISO) ? restarDiasISO(fechaISO, 5) : '';
    const ordenRaw = (c.orden !== undefined && c.orden !== '') ? Number(c.orden) : null;
    const orden = (ordenRaw !== null && !isNaN(ordenRaw)) ? ordenRaw : null;
    const impartida = String(c.impartida || '').trim().toLowerCase();
    const coordinador = String(c.coordinador || '').trim();
    const duracionEstimada = String(c.duracion_estimada || '').trim() || '1 semana';
    const expInfo = mapaUsuarios[c.id_expone];
    const revInfo = mapaUsuarios[c.id_revisor];
    const evalInfo = c.evaluado_por ? mapaUsuarios[c.evaluado_por] : null;
    let evaluacion = null;
    if (c.evaluacion_json) {
      try { evaluacion = JSON.parse(String(c.evaluacion_json)); } catch (_) { evaluacion = null; }
    }
    let actividad = null;
    if (c.actividad_json) {
      try { actividad = JSON.parse(String(c.actividad_json)); } catch (_) { actividad = null; }
    }
    const actividadRequerida = String(c.actividad_requerida || '').trim().toLowerCase();
    const calFinRaw = c.calificacion_final !== undefined && c.calificacion_final !== '' ? Number(c.calificacion_final) : null;
    const eq10Raw = c.equivalente_10 !== undefined && c.equivalente_10 !== '' ? Number(c.equivalente_10) : null;
    return {
      id: c.id_clase,
      tema: c.tema,
      grado: c.grado,
      modalidad: modalidad,
      ciclo: ciclo,
      bloque: bloque,
      orden: orden,
      impartida: impartida,
      fecha: fechaISO,
      mes_proyectado: mesProy,
      mes_limite_unidad: mesLimiteUnidad,
      trimestre: trimestre,
      excede_proyeccion: excedeProyeccion,
      coordinador: coordinador,
      duracion_estimada: duracionEstimada,
      hora: c.hora,
      id_expone: c.id_expone,
      id_revisor: esMatutina ? '' : c.id_revisor,
      rol_expone: expInfo ? expInfo.rol : '',
      nombre_expone: expInfo ? expInfo.nombre : (c.id_expone || ''),
      nombre_revisor: esMatutina ? '' : (revInfo ? revInfo.nombre : (coordinador || c.id_revisor || '')),
      estatus: c.estatus,
      intentos: parseInt(c.intentos_usados || '0', 10),
      limite_envio: limiteEnvio,
      limite_retro: limiteRetro,
      observaciones: c.observaciones || '',
      url_presentacion: c.url_presentacion || '',
      nombre_archivo_pres: c.nombre_archivo_pres || '',
      pres_subida_en: c.pres_subida_en || '',
      pres_subida_por: c.pres_subida_por || '',
      calificacion_final: (calFinRaw !== null && !isNaN(calFinRaw)) ? calFinRaw : null,
      equivalente_10: (eq10Raw !== null && !isNaN(eq10Raw)) ? eq10Raw : null,
      nivel_evaluacion: c.nivel_evaluacion || '',
      evaluado_por: c.evaluado_por || '',
      nombre_evaluador: evalInfo ? evalInfo.nombre : (evaluacion && evaluacion.nombre_evaluador ? evaluacion.nombre_evaluador : ''),
      evaluado_en: c.evaluado_en || '',
      evaluacion: evaluacion,
      actividad_requerida: actividadRequerida === 'sí' || actividadRequerida === 'si' ? 'sí' : (actividadRequerida === 'no' ? 'no' : ''),
      actividad: actividad
    };
  }).sort((a, b) => {
    const skA = a.fecha || (a.mes_proyectado ? a.mes_proyectado + '-99' : '9999-99-99');
    const skB = b.fecha || (b.mes_proyectado ? b.mes_proyectado + '-99' : '9999-99-99');
    if (skA !== skB) return skA < skB ? -1 : 1;
    const hA = String(a.hora || ''), hB = String(b.hora || '');
    if (hA !== hB) return hA < hB ? -1 : 1;
    return ((a.orden !== null ? a.orden : 999999) - (b.orden !== null ? b.orden : 999999));
  });

  // 3. Guardias (siempre con fecha YYYY-MM-DD y estatus real de cumplida)
  const todasGuardias = filas('Guardias').filter(g => !esEjemplo(g.id_guardia));
  const guardias = todasGuardias.map(g => ({
    id: g.id_guardia,
    fecha: normalizarFechaISO(g.fecha),
    id_usuario: g.id_usuario,
    nombre: mapaUsuarios[g.id_usuario] ? mapaUsuarios[g.id_usuario].nombre : g.id_usuario,
    rol_servicio: g.actividades_realizadas,
    cumplida: String(g.cumplida || 'pendiente').trim().toLowerCase(),
    observaciones: g.observaciones || ''
  })).sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));

  const guardiasPorCalificar = guardias.filter(g => g.fecha && g.fecha <= hoyISO && g.cumplida === 'pendiente');

  // 4. Solicitudes
  const todasSolicitudes = filas('Solicitudes').filter(s => !esEjemplo(s.id_solicitud));
  const solicitudes = todasSolicitudes.filter(s => esAdmin || s.id_usuario === u.id_usuario).map(s => ({
    id: s.id_solicitud,
    id_usuario: s.id_usuario,
    nombre: mapaUsuarios[s.id_usuario] ? mapaUsuarios[s.id_usuario].nombre : s.id_usuario,
    tipo: s.tipo,
    fecha_inicio: normalizarFechaISO(s.fecha_inicio),
    fecha_fin: normalizarFechaISO(s.fecha_fin),
    motivo: s.motivo,
    estatus: s.estatus,
    comentario: s.comentario
  }));
  const ausenciasProgramadas = todasSolicitudes
    .filter(s => ['aprobada', 'pendiente'].includes(String(s.estatus || '').trim().toLowerCase()))
    .map(s => ({
      id: s.id_solicitud,
      id_usuario: s.id_usuario,
      nombre: mapaUsuarios[s.id_usuario] ? mapaUsuarios[s.id_usuario].nombre : s.id_usuario,
      tipo: s.tipo,
      fecha_inicio: normalizarFechaISO(s.fecha_inicio),
      fecha_fin: normalizarFechaISO(s.fecha_fin),
      estatus: String(s.estatus || '').trim().toLowerCase()
    }));

  // 5. Expediente: Documentos, Evaluaciones trimestrales, Historial disciplinario, Categorías y Recursos
  const puedeVerExpediente = esAdmin || ['R1', 'R2', 'R3'].includes(u.rol);
  const expedienteDocumentos = puedeVerExpediente
    ? filas('Expediente_documentos')
        .filter(r => !esEjemplo(r.id_doc) && (esAdmin || r.id_usuario === u.id_usuario))
        .map(r => ({
          id: r.id_doc,
          id_usuario: r.id_usuario,
          categoria: r.categoria || '',
          clave_doc: r.clave_doc || '',
          tipo: r.tipo,
          titulo: r.titulo,
          url: r.url,
          drive_file_id: r.drive_file_id || '',
          estatus_rev: r.estatus_rev || 'aprobado',
          comentario_rev: r.comentario_rev || '',
          revisado_por: r.revisado_por || '',
          fecha: normalizarFechaISO(r.fecha)
        }))
    : [];

  // Resumen de completitud del expediente (documentos obligatorios + datos de contacto/emergencia)
  const expedienteResumen = {};
  if (puedeVerExpediente) {
    const rolesExp = RESIDENTE_ROLES.concat(ADMIN_ROLES);
    const usuariosEval = esAdmin
      ? todosUsuarios.filter(x => x.estado === 'activo' && rolesExp.includes(x.rol))
      : (RESIDENTE_ROLES.includes(u.rol) ? todosUsuarios.filter(x => x.id === u.id_usuario) : []);
    usuariosEval.forEach(usr => {
      const docsUsr = expedienteDocumentos.filter(d => d.id_usuario === usr.id);
      expedienteResumen[usr.id] = evaluarFaltantesExpediente(usr, docsUsr);
    });
  }

  const evaluacionesTrimestrales = filas('Evaluaciones_trimestrales')
    .filter(r => !esEjemplo(r.id_eval) && (esAdmin || r.id_usuario === u.id_usuario))
    .map(r => {
      const fAp = normalizarFechaISO(r.fecha_aplicacion);
      return {
        id: r.id_eval,
        periodo: r.periodo,
        grado: r.grado,
        temas: r.temas || '',
        fecha_aplicacion: fAp,
        ciclo: String(r.ciclo || '').trim() || calcularCicloResidencia(fAp || hoyISO),
        id_usuario: r.id_usuario,
        resultado: r.resultado,
        es_rotacion: String(r.id_eval || '').indexOf('EVROT-') === 0
      };
    });

  const calificacionesLista = hoja('Calificaciones')
    ? filas('Calificaciones')
        .filter(r => !esEjemplo(r.id_calif) && (esAdmin || r.id_usuario === u.id_usuario))
        .map(r => {
          let det = null;
          if (r.detalle_json) {
            try { det = JSON.parse(String(r.detalle_json)); } catch (_) { det = null; }
          }
          const ptRaw = r.puntaje;
          const psRaw = r.peso;
          return {
            id: r.id_calif,
            id_usuario: r.id_usuario,
            periodo: String(r.periodo || '').trim(),
            trimestre: String(r.trimestre || '').trim().toLowerCase(),
            actividad: String(r.actividad || '').trim(),
            id_referencia: String(r.id_referencia || '').trim(),
            puntaje: (ptRaw !== '' && ptRaw !== null && ptRaw !== undefined && !isNaN(Number(ptRaw))) ? Number(ptRaw) : null,
            peso: (psRaw !== '' && psRaw !== null && psRaw !== undefined && !isNaN(Number(psRaw))) ? Number(psRaw) : 1,
            observaciones: String(r.observaciones || '').trim(),
            detalle: det,
            actualizado_por: r.actualizado_por || '',
            actualizado_en: r.actualizado_en || ''
          };
        })
    : [];

  const historialDisciplinario = puedeVerExpediente
    ? filas('Historial_disciplinario')
        .filter(r => !esEjemplo(r.id_registro) && (esAdmin || r.id_usuario === u.id_usuario))
        .map(r => ({
          id: r.id_registro,
          id_usuario: r.id_usuario,
          fecha: normalizarFechaISO(r.fecha),
          id_revision: r.id_revision || '',
          id_categoria: r.id_categoria || '',
          sancion: r.sancion,
          numero_en_nivel: r.numero_en_nivel || 1,
          observacion: r.observacion || '',
          id_registra: r.id_registra || '',
          nombre_registra: mapaUsuarios[r.id_registra] ? mapaUsuarios[r.id_registra].nombre : (r.id_registra || '')
        }))
    : [];

  const categoriasRetro = filas('Categorias_retro')
    .filter(r => String(r.id_categoria || '').trim().indexOf('C') === 0)
    .map(r => ({
      id: r.id_categoria,
      categoria: r.categoria,
      descripcion: r.descripcion,
      cuenta_para_sancion: r.cuenta_para_sancion,
      gravedad: r.gravedad
    }));

  const herramientasCarpetas = obtenerCarpetasHerramientas_();
  const recursos = filas('Recursos')
    .filter(r => !esEjemplo(r.id_recurso))
    .filter(r => recursoVisibleParaUsuario_(r, u))
    .map(r => formatearRecursoHerramienta_(r, herramientasCarpetas))
    .sort((a, b) => {
      const da = a.destacado === 'Sí' ? 1 : 0;
      const db = b.destacado === 'Sí' ? 1 : 0;
      if (da !== db) return db - da;
      const fa = String(a.actualizado_en || '');
      const fb = String(b.actualizado_en || '');
      if (fa !== fb) return fb.localeCompare(fa);
      return String(a.titulo || '').localeCompare(String(b.titulo || ''), 'es');
    });

  const faltasUsuario = historialDisciplinario.filter(h => h.id_usuario === u.id_usuario && h.sancion === 'llamada de atención').length;

  // 6. Pendientes dinámicos ("Por hacer")
  const pendientes = [];
  if (esAdmin && guardiasPorCalificar.length > 0) {
    pendientes.push({
      titulo: 'Guardias por calificar: ' + guardiasPorCalificar.length,
      detalle: 'Guardias pasadas o de hoy pendientes de evaluación (Titular / Adjuntos)',
      urgente: true,
      nav_to: 'guardias',
      guard_filter: 'por_calificar'
    });
  }

  clases.forEach(c => {
    const expEsDocente = ADMIN_ROLES.includes(c.rol_expone);
    const esFinal = ESTATUS_FINALES_CLASE.includes(String(c.estatus || '').trim().toLowerCase());
    if (c.modalidad === 'matutina') {
      if (!esAdmin && !expEsDocente && c.id_expone === u.id_usuario && !esFinal && !c.url_presentacion) {
        pendientes.push({
          titulo: 'Subir presentación (Matutina): ' + c.tema,
          detalle: 'Sesión del ' + c.fecha + ' · Sin revisión previa',
          urgente: Boolean(c.fecha && c.fecha <= hoyISO),
          id_clase: c.id
        });
      }
      if (!expEsDocente && !esFinal && c.fecha && c.fecha <= hoyISO && puedeEvaluarClase(u, c, c.rol_expone)) {
        pendientes.push({
          titulo: 'Calificar clase matutina: ' + c.tema,
          detalle: 'Ponente: ' + c.nombre_expone + ' · Registrar si se impartió o no',
          urgente: true,
          id_clase: c.id
        });
      }
      return;
    }
    if (!esAdmin && !expEsDocente && c.id_expone === u.id_usuario && (c.estatus === 'corrección' || (c.estatus === 'programada' && Boolean(c.fecha)))) {
      pendientes.push({
        titulo: 'Enviar presentación: ' + c.tema,
        detalle: 'Entrega límite: ' + (c.estatus === 'programada' ? c.limite_envio : c.limite_retro),
        urgente: c.estatus === 'corrección' || Boolean(c.limite_envio && c.limite_envio <= hoyISO),
        id_clase: c.id
      });
    }
    if (!expEsDocente && c.id_revisor === u.id_usuario && c.estatus === 'en revisión') {
      pendientes.push({
        titulo: 'Dar retroalimentación: ' + c.tema,
        detalle: 'Fecha límite: ' + c.limite_retro,
        urgente: true,
        id_clase: c.id
      });
    }
    if (!expEsDocente && c.estatus === 'por calificar' && puedeEvaluarClase(u, c, c.rol_expone)) {
      pendientes.push({
        titulo: 'Calificar clase (Rúbrica): ' + c.tema,
        detalle: 'Ponente: ' + c.nombre_expone + ' · Revisión previa aprobada',
        urgente: c.fecha && c.fecha <= hoyISO,
        id_clase: c.id
      });
    }
  });

  if (esAdmin) {
    const solicPend = solicitudes.filter(s => s.estatus === 'pendiente').length;
    if (solicPend > 0) {
      pendientes.push({
        titulo: 'Solicitudes por resolver: ' + solicPend,
        detalle: 'Vacaciones e incidencias pendientes de resolución',
        urgente: false,
        nav_to: 'solic'
      });
    }
    const usuariosPend = filas('Usuarios').filter(x => x.estado === 'pendiente').length;
    if (usuariosPend > 0) {
      pendientes.push({
        titulo: 'Accesos por autorizar: ' + usuariosPend,
        detalle: 'Nuevos registros en revisión',
        urgente: true,
        nav_to: 'solic'
      });
    }
    const expIncompletos = Object.keys(expedienteResumen).filter(id => !expedienteResumen[id].completo).length;
    if (expIncompletos > 0) {
      pendientes.push({
        titulo: 'Expedientes incompletos: ' + expIncompletos,
        detalle: 'Residentes con documentos o datos obligatorios faltantes',
        urgente: false,
        nav_to: 'expediente'
      });
    }
    const docsPorAutorizar = expedienteDocumentos.filter(d => d.estatus_rev === 'pendiente').length;
    if (docsPorAutorizar > 0) {
      pendientes.push({
        titulo: 'Documentos por autorizar: ' + docsPorAutorizar,
        detalle: 'Archivos subidos por residentes esperando revisión',
        urgente: true,
        nav_to: 'expediente'
      });
    }
  } else if (RESIDENTE_ROLES.includes(u.rol) && expedienteResumen[u.id_usuario] && !expedienteResumen[u.id_usuario].completo) {
    const resExp = expedienteResumen[u.id_usuario];
    const partes = [];
    if (resExp.docs_faltantes.length) partes.push(resExp.docs_faltantes.length + ' documento(s) obligatorio(s)');
    if (resExp.datos_faltantes.length) partes.push(resExp.datos_faltantes.length + ' dato(s) de contacto/emergencia');
    pendientes.push({
      titulo: 'Completar tu expediente',
      detalle: 'Faltan ' + partes.join(' y '),
      urgente: true,
      nav_to: 'expediente'
    });
  }

  // 5b. Tesis de Titulación (excluye rotantes)
  const tesisLista = obtenerTesisTablero_(u, todosUsuarios, hoyISO);
  if (esAdmin) {
    const tesisPorRevisar = tesisLista.filter(t => t.resumen.docs_en_revision > 0 || t.resumen.secciones_en_revision > 0).length;
    if (tesisPorRevisar > 0) {
      pendientes.push({
        titulo: 'Tesis por revisar: ' + tesisPorRevisar,
        detalle: 'Residentes con documentos o secciones esperando revisión',
        urgente: true,
        nav_to: 'tesis'
      });
    }
    const tesisVencidas = tesisLista.filter(t => t.resumen.entrega_vencida).length;
    if (tesisVencidas > 0) {
      pendientes.push({
        titulo: 'Entregas de tesis vencidas: ' + tesisVencidas,
        detalle: 'Proyectos con fecha de siguiente entrega vencida',
        urgente: true,
        nav_to: 'tesis'
      });
    }
  } else if (RESIDENTE_ROLES.includes(u.rol)) {
    const miTesis = tesisLista.find(t => t.id_usuario === u.id_usuario);
    if (miTesis) {
      if (miTesis.resumen.items_en_correccion > 0) {
        pendientes.push({
          titulo: 'Correcciones solicitadas en tu Tesis',
          detalle: miTesis.resumen.items_en_correccion + ' elemento(s) requieren ajuste según revisión',
          urgente: true,
          nav_to: 'tesis'
        });
      } else if (miTesis.resumen.entrega_vencida) {
        pendientes.push({
          titulo: 'Entrega de Tesis vencida',
          detalle: 'Fecha programada: ' + miTesis.fecha_siguiente_entrega,
          urgente: true,
          nav_to: 'tesis'
        });
      } else if (miTesis.fecha_siguiente_entrega && miTesis.estatus_titulacion !== 'titulada') {
        const msDiff = (new Date(miTesis.fecha_siguiente_entrega + 'T12:00:00Z') - new Date(hoyISO + 'T12:00:00Z')) / 86400000;
        if (!isNaN(msDiff) && msDiff >= 0 && msDiff <= 14) {
          pendientes.push({
            titulo: 'Próxima entrega de Tesis',
            detalle: 'Vence el ' + miTesis.fecha_siguiente_entrega + ' (' + Math.round(msDiff) + ' día(s))',
            urgente: false,
            nav_to: 'tesis'
          });
        }
      }
    }
    const asesoradasPend = tesisLista.filter(t => t.id_usuario !== u.id_usuario && t.es_asesor && (t.resumen.docs_en_revision > 0 || t.resumen.secciones_en_revision > 0)).length;
    if (asesoradasPend > 0) {
      pendientes.push({
        titulo: 'Tesis asesoradas por revisar: ' + asesoradasPend,
        detalle: 'Documentos o secciones pendientes de tu visto bueno',
        urgente: false,
        nav_to: 'tesis'
      });
    }
  }

  // 5c. Actividades de la Coordinación (todos los usuarios vigentes)
  const actividadesCoord = obtenerActividadesCoordTablero_(u, mapaUsuarios, hoyISO);
  actividadesCoord.forEach(a => {
    if (a.estatus === 'realizado') return;
    const misAccPend = (a.acciones || []).filter(acc => acc.es_mia && acc.estatus !== 'cumplida');
    const partPend = a.mi_participacion && a.mi_participacion.estatus === 'pendiente';
    if (partPend || misAccPend.length > 0) {
      const partesDet = [];
      if (misAccPend.length > 0) partesDet.push(misAccPend.length + ' acción(es) asignada(s) pendiente(s)');
      if (a.fecha_limite) partesDet.push(a.vencida ? 'Vencida el ' + a.fecha_limite : 'Límite: ' + a.fecha_limite);
      else if (!partesDet.length) partesDet.push(a.categoria || 'Actividad de la coordinación');
      pendientes.push({
        titulo: 'Actividad pendiente: ' + a.nombre,
        detalle: partesDet.join(' · '),
        urgente: Boolean(a.vencida || a.por_vencer),
        nav_to: 'actividades',
        ref_id: a.id_evento
      });
    }
  });
  if (esAdmin) {
    const actsConEntregas = actividadesCoord.filter(a => a.resumen && a.resumen.por_revisar > 0);
    if (actsConEntregas.length > 0) {
      const totalPorRevisar = actsConEntregas.reduce((sum, a) => sum + a.resumen.por_revisar, 0);
      pendientes.push({
        titulo: 'Entregas por revisar en Actividades: ' + totalPorRevisar,
        detalle: actsConEntregas.length + ' actividad(es) con evidencias pendientes de revisión/calificación',
        urgente: true,
        nav_to: 'actividades',
        ref_id: actsConEntregas.length === 1 ? actsConEntregas[0].id_evento : ''
      });
    }
  }

  // 7. Tarjetas de resumen
  const proxGuardia = guardias.find(g => g.id_usuario === u.id_usuario && g.fecha >= hoyISO);
  let tarjetas = [];
  if (esAdmin) {
    tarjetas = [
      { valor: clases.filter(c => c.estatus === 'en revisión').length, etiqueta: 'Presentaciones en revisión', nav_to: 'clases' },
      { valor: guardiasPorCalificar.length, etiqueta: 'Guardias por calificar', nav_to: 'guardias', guard_filter: 'por_calificar' },
      { valor: solicitudes.filter(s => s.estatus === 'pendiente').length, etiqueta: 'Solicitudes por aprobar', nav_to: 'solic' },
      { valor: filas('Usuarios').filter(x => x.estado === 'pendiente').length, etiqueta: 'Accesos por autorizar', nav_to: 'solic' }
    ];
  } else {
    const misClasesProx = clases.filter(c => c.id_expone === u.id_usuario && !ESTATUS_FINALES_CLASE.includes(String(c.estatus || '').trim().toLowerCase()) && c.fecha >= hoyISO).length;
    tarjetas = [
      { valor: pendientes.length, etiqueta: 'Mis pendientes' },
      { valor: proxGuardia ? proxGuardia.fecha : '—', etiqueta: 'Próxima guardia', nav_to: 'guardias' },
      { valor: u.rol === 'rotante' ? '60 días' : misClasesProx, etiqueta: u.rol === 'rotante' ? 'Duración rotación' : 'Mis próximas clases', nav_to: 'clases' }
    ];
  }

  const solicitudesAcceso = esAdmin
    ? filas('Usuarios')
        .filter(x => x.estado === 'pendiente')
        .map(x => ({
          id: x.id_usuario,
          nombre: x.nombre,
          correo: x.correo,
          rol: x.rol,
          grado: x.grado,
          fecha_solicitud: normalizarFechaISO(x.fecha_solicitud)
        }))
    : [];

  return {
    hoy: hoyISO,
    ciclo_actual: cicloActual,
    usuario: {
      id: u.id_usuario,
      nombre: u.nombre,
      rol: u.rol,
      grado: u.grado,
      correo: u.correo,
      permiso_titular: tienePermisoTitular(u) ? 'sí' : '',
      foto_perfil: u.foto_perfil || ''
    },
    avisos: avisos,
    avisos_sin_enterado: avisosSinEnterado,
    clases: clases,
    guardias: guardias,
    solicitudes: solicitudes,
    solicitudes_acceso: solicitudesAcceso,
    rotaciones: rotacionesEfectivas,
    rotaciones_catalogo: obtenerCatalogoRotacionesEfectivo(),
    proyectos_rotacion: obtenerProyectosRotacionEfectivos(mapaUsuarios),
    evidencias_rotacion: obtenerEvidenciasRotacionEfectivas(mapaUsuarios),
    directorio_hospital: obtenerDirectorioHospital(),
    membrete_oficio: obtenerMembreteOficio(),
    vacaciones_oficiales: vacacionesEfectivas,
    ausencias_programadas: ausenciasProgramadas,
    pendientes: pendientes,
    tarjetas: tarjetas,
    usuarios: todosUsuarios,
    expediente_documentos: expedienteDocumentos,
    expediente_resumen: expedienteResumen,
    catalogo_expediente: CATALOGO_EXPEDIENTE,
    evaluaciones_trimestrales: evaluacionesTrimestrales,
    calificaciones: calificacionesLista,
    config_calificaciones: obtenerConfigCalificaciones(),
    escalera_sanciones: obtenerEscaleraSanciones(),
    historial_disciplinario: historialDisciplinario,
    categorias_retro: categoriasRetro,
    recursos: recursos,
    herramientas_carpetas: herramientasCarpetas,
    tesis: tesisLista,
    catalogo_tesis: u.rol === 'rotante' ? null : obtenerCatalogoTesis_(),
    actividades_coordinacion: actividadesCoord,
    categorias_actividades: CATEGORIAS_ACTIVIDAD_COORD
  };
  } finally {
    _CACHE_LECTURA_ACTIVO = false;
    _MEM_FILAS = {};
  }
}

function enviarPresentacion(d) {
  const u = sesion(d.token);
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    if (String(c.modalidad || '').trim().toLowerCase() === 'matutina') {
      throw new Error('Las clases matutinas no requieren envío a revisión previa; solo sube tu presentación en el detalle de la clase.');
    }
    if (c.id_expone !== u.id_usuario && !ADMIN_ROLES.includes(u.rol)) {
      throw new Error('Solo el ponente asignado puede enviar la presentación');
    }
    const intentos = parseInt(c.intentos_usados || '0', 10) + 1;
    actualizar('Clases', c._fila, {
      estatus: 'en revisión',
      intentos_usados: intentos
    });

    const revisor = filas('Usuarios').find(x => x.id_usuario === c.id_revisor);
    if (revisor && revisor.correo) {
      avisar(
        revisor.correo,
        'Presentación para revisión: ' + c.tema,
        'Hola ' + revisor.nombre + ',\n\n' + u.nombre + ' ha enviado la presentación del tema "' + c.tema + '" (Intento ' + intentos + '/2).\nPor favor ingresa al tablero para emitir tu retroalimentación antes de la fecha límite.'
      );
    }
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'clases',
      ref_id: c.id_clase,
      destinatario: c.id_revisor || 'coordinacion',
      titulo: 'Presentación lista para revisión: ' + c.tema,
      mensaje: u.nombre + ' envió la presentación de "' + c.tema + '" (Intento ' + intentos + '/2). Requiere revisión y retroalimentación.',
      prioridad: 'urgente',
      id_autor: u.id_usuario
    });
    return 'Presentación enviada a revisión con éxito.';
  });
}

function registrarRetroalimentacion(d) {
  const u = sesion(d.token);
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    if (String(c.modalidad || '').trim().toLowerCase() === 'matutina') {
      throw new Error('Las clases matutinas no llevan revisión previa ni retroalimentación.');
    }
    if (c.id_revisor !== u.id_usuario && !ADMIN_ROLES.includes(u.rol)) {
      throw new Error('Solo el asesor/revisor asignado o la coordinación puede emitir retroalimentación');
    }

    const intentos = parseInt(c.intentos_usados || '1', 10);
    let nuevoEstatus = 'corrección';
    if (d.resultado === 'por calificar' || d.resultado === 'aprobada' || d.resultado === 'lista_evaluar') {
      nuevoEstatus = 'por calificar';
    } else if (d.resultado === 'concluida' && ADMIN_ROLES.includes(u.rol)) {
      nuevoEstatus = 'concluida';
    } else if (intentos >= 2) {
      nuevoEstatus = 'reasignada';
    }

    actualizar('Clases', c._fila, {
      estatus: nuevoEstatus,
      observaciones: (c.observaciones ? c.observaciones + ' | ' : '') + (d.observaciones || '')
    });

    hoja('Revisiones').appendRow([
      'R' + Date.now(),
      c.id_clase,
      intentos,
      u.id_usuario,
      new Date(),
      new Date(),
      new Date(),
      d.id_categoria || 'C01',
      d.observaciones || '',
      d.calificacion || '',
      (nuevoEstatus === 'por calificar' || nuevoEstatus === 'concluida') ? 'aprobada' : (nuevoEstatus === 'reasignada' ? 'reasignar' : 'corrección')
    ]);

    const ponente = filas('Usuarios').find(x => x.id_usuario === c.id_expone);
    if (ponente && ponente.correo) {
      avisar(
        ponente.correo,
        'Retroalimentación registrada: ' + c.tema,
        'Hola ' + ponente.nombre + ',\n\n' + u.nombre + ' ha registrado la retroalimentación para tu clase "' + c.tema + '".\nEstatus: ' + nuevoEstatus.toUpperCase() + '.\nObservaciones: ' + (d.observaciones || 'Sin observaciones adicionales.')
      );
    }
    const destRetro = [c.id_expone];
    if (nuevoEstatus === 'reasignada' || nuevoEstatus === 'por calificar') destRetro.push('coordinacion');
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'clases',
      ref_id: c.id_clase,
      destinatario: destRetro.filter(Boolean),
      titulo: 'Retroalimentación en clase: ' + c.tema + ' (' + nuevoEstatus.toUpperCase() + ')',
      mensaje: u.nombre + ' registró retroalimentación en "' + c.tema + '" · Estatus: ' + nuevoEstatus.toUpperCase() + (d.observaciones ? ' · ' + d.observaciones : ''),
      prioridad: (nuevoEstatus === 'concluida' || nuevoEstatus === 'por calificar') ? 'normal' : 'urgente',
      id_autor: u.id_usuario
    });

    return {
      mensaje: 'Retroalimentación registrada correctamente.',
      estatus: nuevoEstatus
    };
  });
}

function crearSolicitud(d) {
  const u = sesion(d.token);
  if (!d.tipo || !d.fecha_inicio || !d.fecha_fin) throw new Error('Faltan campos obligatorios');
  return conBloqueo(() => {
    const idSol = 'S' + Date.now();
    hoja('Solicitudes').appendRow([
      idSol,
      u.id_usuario,
      d.tipo,
      d.fecha_inicio,
      d.fecha_fin,
      d.motivo || '',
      'pendiente',
      '',
      '',
      ''
    ]);

    const admins = correosCoordinacion();
    avisar(
      admins.length ? admins : [u.correo],
      'Nueva solicitud de ' + d.tipo + ' · ' + u.nombre,
      u.nombre + ' (' + u.rol + ') ha solicitado ' + d.tipo + ' del ' + d.fecha_inicio + ' al ' + d.fecha_fin + '.\nMotivo: ' + (d.motivo || 'No especificado'),
      {
        htmlCfg: {
          insignia: 'Nueva solicitud',
          tipoInsignia: 'warn',
          titulo: 'Solicitud de ' + d.tipo,
          cuerpo: u.nombre + ' ha registrado una solicitud en el tablero. Cualquier integrante de la coordinación (Titular o Adjuntos) puede revisarla y emitir resolución desde el apartado de Solicitudes.',
          detalles: [
            ['Solicitante', u.nombre + ' (' + u.rol + ')'],
            ['Tipo', d.tipo],
            ['Periodo', d.fecha_inicio + ' al ' + d.fecha_fin],
            ['Motivo', d.motivo || 'No especificado']
          ]
        }
      }
    );

    const confCls = filas('Clases').filter(c => {
      if (esEjemplo(c.id_clase)) return false;
      const est = String(c.estatus || '').trim().toLowerCase();
      if (ESTATUS_FINALES_CLASE.includes(est)) return false;
      if (c.id_expone !== u.id_usuario && c.id_revisor !== u.id_usuario) return false;
      const fc = normalizarFechaISO(c.fecha);
      return /^\d{4}-\d{2}-\d{2}$/.test(fc) && fc >= d.fecha_inicio && fc <= d.fecha_fin;
    });
    const txtConf = confCls.length
      ? (' · ⚠️ Conflicto con ' + confCls.length + ' clase(s) programada(s): ' + confCls.slice(0, 3).map(c => normalizarFechaISO(c.fecha) + ' "' + c.tema + '"').join(', '))
      : '';

    const rotsUsr = obtenerRotacionesEfectivas(filas('Usuarios'));
    const rotExt = rotsUsr.find(r =>
      r.id_usuario === u.id_usuario &&
      esRotacionFueraSede(r.tipo) &&
      r.estatus !== 'cancelada' &&
      r.estatus_gestion !== 'rechazada' &&
      r.fecha_inicio <= d.fecha_fin &&
      r.fecha_fin >= d.fecha_inicio
    );
    const tipoRotTxt = rotExt ? (rotExt.tipo === 'internacional' ? 'rotación internacional' : 'rotación externa') : '';
    const txtRot = rotExt
      ? (' · ⚠️ Coincide con ' + tipoRotTxt + ' en ' + rotExt.hospital + ' (' + rotExt.servicio + ')')
      : '';

    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'solic',
      ref_id: idSol,
      destinatario: 'coordinacion',
      titulo: 'Nueva solicitud de ' + d.tipo + ' · ' + u.nombre,
      mensaje: u.nombre + ' (' + u.rol + ') solicitó ' + d.tipo + ' del ' + d.fecha_inicio + ' al ' + d.fecha_fin + (d.motivo ? ' · Motivo: ' + d.motivo : '') + txtConf + txtRot,
      prioridad: 'urgente',
      id_autor: u.id_usuario
    });

    return 'Solicitud enviada a la coordinación.' +
      (confCls.length ? ' Se notificó conflicto con ' + confCls.length + ' clase(s) programada(s).' : '') +
      (rotExt ? ' Aviso: coincide con tu ' + tipoRotTxt + ' en ' + rotExt.hospital + '.' : '');
  });
}

function resolverIncidencia(d) {
  const a = admin(d.token);
  return conBloqueo(() => {
    const s = filas('Solicitudes').find(x => x.id_solicitud === d.id_solicitud);
    if (!s) throw new Error('Solicitud no encontrada');
    const nuevoEstatus = d.aprobar === true ? 'aprobada' : 'rechazada';
    const solUser = filas('Usuarios').find(x => x.id_usuario === s.id_usuario);
    const fiSol = normalizarFechaISO(s.fecha_inicio);
    const ffSol = normalizarFechaISO(s.fecha_fin);

    const confPonente = (d.aprobar === true)
      ? filas('Clases').filter(c => {
          if (esEjemplo(c.id_clase)) return false;
          const est = String(c.estatus || '').trim().toLowerCase();
          if (ESTATUS_FINALES_CLASE.includes(est)) return false;
          if (c.id_expone !== s.id_usuario) return false;
          const fc = normalizarFechaISO(c.fecha);
          return /^\d{4}-\d{2}-\d{2}$/.test(fc) && fc >= fiSol && fc <= ffSol;
        })
      : [];

    if (confPonente.length > 0 && !d.confirmar_conflicto_clase) {
      const resumen = confPonente.map(c => normalizarFechaISO(c.fecha) + ' "' + c.tema + '"').join(', ');
      throw new Error('CANDADO DE CLASE: ' + (solUser ? solUser.nombre : s.id_usuario) + ' tiene ' + confPonente.length + ' clase(s) programada(s) como ponente en esas fechas (' + resumen + '). Reprograma la clase primero o confirma aprobar con aviso urgente de reprogramación.');
    }

    const rotActivaSol = (d.aprobar === true)
      ? obtenerRotacionesEfectivas(filas('Usuarios')).find(r =>
          r.id_usuario === s.id_usuario &&
          r.estatus !== 'cancelada' &&
          r.fecha_inicio <= ffSol &&
          r.fecha_fin >= fiSol
        )
      : null;

    actualizar('Solicitudes', s._fila, {
      estatus: nuevoEstatus,
      id_aprueba: a.id_usuario,
      fecha_resolucion: new Date(),
      comentario: d.comentario || ''
    });

    if (confPonente.length > 0 && d.confirmar_conflicto_clase) {
      const resumen = confPonente.map(c => '• ' + normalizarFechaISO(c.fecha) + ': ' + c.tema).join('\n');
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'clases',
        ref_id: confPonente.length === 1 ? confPonente[0].id_clase : '',
        destinatario: [s.id_usuario, 'coordinacion'],
        titulo: 'Reprogramar clase por ' + s.tipo + ' aprobada',
        mensaje: a.nombre + ' aprobó ' + s.tipo + ' de ' + (solUser ? solUser.nombre : s.id_usuario) + ' (' + fiSol + ' al ' + ffSol + '). Se requiere reprogramar:\n' + resumen,
        prioridad: 'urgente',
        id_autor: a.id_usuario
      });
    }

    if (solUser && solUser.correo) {
      const okSol = nuevoEstatus === 'aprobada';
      const ccCoord = correosCoordinacion();
      avisar(
        solUser.correo,
        'Resolución de solicitud (' + s.tipo + ') · ' + (okSol ? 'Aprobada' : 'Rechazada'),
        'Hola ' + solUser.nombre + ',\n\nTu solicitud de ' + s.tipo + ' (' + fiSol + ' al ' + ffSol + ') ha sido ' + nuevoEstatus.toUpperCase() + ' por ' + a.nombre + '.' +
          (rotActivaSol ? '\nRotación activa en esas fechas: ' + rotActivaSol.servicio + ' (' + rotActivaSol.hospital + (rotActivaSol.tipo === 'internacional' ? ' · Internacional' : rotActivaSol.tipo === 'externa' ? ' · Externa' : ' · En sede') + ').' : '') +
          (d.comentario ? '\nComentarios: ' + d.comentario : ''),
        {
          cc: ccCoord,
          htmlCfg: {
            insignia: okSol ? 'Solicitud aprobada' : 'Solicitud rechazada',
            tipoInsignia: okSol ? 'ok' : 'bad',
            titulo: 'Resolución de tu solicitud de ' + s.tipo,
            cuerpo: 'Hola ' + solUser.nombre + ',\nLa Coordinación de Calidad ha emitido resolución respecto a tu solicitud registrada en el tablero.',
            detalles: [
              ['Solicitante', solUser.nombre + ' (' + solUser.rol + ')'],
              ['Tipo', s.tipo],
              ['Periodo', fiSol + ' al ' + ffSol],
              ['Resolución', okSol ? 'Aprobada' : 'Rechazada'],
              ['Resuelto por', a.nombre]
            ].concat(rotActivaSol ? [['Rotación en esas fechas', rotActivaSol.servicio + ' · ' + rotActivaSol.hospital + (rotActivaSol.tipo === 'internacional' ? ' (Internacional)' : rotActivaSol.tipo === 'externa' ? ' (Externa)' : ' (En sede)')]] : [])
             .concat(d.comentario ? [['Comentarios', d.comentario]] : [])
          }
        }
      );
    }

    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'solic',
      ref_id: s.id_solicitud,
      destinatario: s.id_usuario,
      titulo: 'Solicitud de ' + s.tipo + ' ' + nuevoEstatus,
      mensaje: a.nombre + ' marcó tu solicitud de ' + s.tipo + ' (' + fiSol + ' al ' + ffSol + ') como ' + nuevoEstatus.toUpperCase() +
        (rotActivaSol && rotActivaSol.tipo === 'externa' ? ' · Nota: coincide con tu rotación externa en ' + rotActivaSol.hospital + ' (' + rotActivaSol.servicio + ')' : '') +
        (d.comentario ? ' · ' + d.comentario : ''),
      prioridad: nuevoEstatus === 'rechazada' ? 'urgente' : 'normal',
      id_autor: a.id_usuario
    });

    return 'Solicitud ' + nuevoEstatus + ' con éxito.';
  });
}

function guardarExpediente(d) {
  const actor = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(actor.rol);
  const targetId = d.id_usuario || actor.id_usuario;
  if (!esAdmin && targetId !== actor.id_usuario) {
    throw new Error('Sin permiso para editar este expediente');
  }
  return conBloqueo(() => {
    const u = filas('Usuarios').find(x => x.id_usuario === targetId);
    if (!u) throw new Error('Usuario no encontrado');
    const campos = {
      telefono: String(d.telefono !== undefined ? d.telefono : (u.telefono || '')).trim(),
      domicilio: String(d.domicilio !== undefined ? d.domicilio : (u.domicilio || '')).trim(),
      contacto_emergencia: String(d.contacto_emergencia !== undefined ? d.contacto_emergencia : (u.contacto_emergencia || '')).trim(),
      tel_emergencia: String(d.tel_emergencia !== undefined ? d.tel_emergencia : (u.tel_emergencia || '')).trim(),
      parentesco_emergencia: String(d.parentesco_emergencia !== undefined ? d.parentesco_emergencia : (u.parentesco_emergencia || '')).trim()
    };
    if (RESIDENTE_ROLES.includes(u.rol)) {
      const faltan = [];
      if (!campos.telefono) faltan.push('Teléfono de contacto');
      if (!campos.domicilio) faltan.push('Domicilio');
      if (!campos.contacto_emergencia) faltan.push('Nombre de contacto de emergencia');
      if (!campos.tel_emergencia) faltan.push('Teléfono de emergencia');
      if (!campos.parentesco_emergencia) faltan.push('Parentesco de emergencia');
      if (faltan.length) {
        throw new Error('Campos obligatorios pendientes: ' + faltan.join(', '));
      }
    }
    if (esAdmin) {
      if ((u.rol === 'titular' || u.rol === 'adjunto') && !tienePermisoTitular(actor) && u.id_usuario !== actor.id_usuario) {
        throw new Error('Solo el titular (o un adjunto con permisos de titular) puede editar los datos de coordinación');
      }
      campos.nombre = String(d.nombre || u.nombre).trim();
      campos.correo = String(d.correo || u.correo).trim();
      if (d.rol && d.rol !== u.rol) {
        const rolesValidos = ['titular', 'adjunto', 'R1', 'R2', 'R3', 'rotante'];
        if (!rolesValidos.includes(d.rol)) throw new Error('Rol no válido');
        if ((d.rol === 'titular' || d.rol === 'adjunto' || u.rol === 'adjunto' || u.rol === 'titular') && !tienePermisoTitular(actor)) {
          throw new Error('Solo el titular (o un adjunto con permisos de titular) puede modificar roles de coordinación');
        }
        campos.rol = d.rol;
      }
      if (d.grado !== undefined) campos.grado = String(d.grado || '').trim();
    }
    actualizar('Usuarios', u._fila, campos);
    return 'Expediente actualizado con éxito.';
  });
}

function guardarFotoPerfil(d) {
  const actor = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(actor.rol);
  const targetId = d.id_usuario || actor.id_usuario;
  if (!esAdmin && targetId !== actor.id_usuario) {
    throw new Error('Sin permiso para cambiar la foto de este perfil');
  }
  return conBloqueo(() => {
    const u = filas('Usuarios').find(x => x.id_usuario === targetId);
    if (!u) throw new Error('Usuario no encontrado');
    let fotoUrl = String(d.foto_perfil || '').trim();
    if (fotoUrl && fotoUrl.length > 45000 && fotoUrl.indexOf('data:') === 0) {
      const partes = fotoUrl.split(',');
      const mimeMatch = partes[0].match(/data:([^;]+);base64/);
      const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      const subido = guardarArchivoEnDrive(u, 'foto_perfil', 'foto_perfil_' + u.id_usuario + '.jpg', mime, partes[1]);
      fotoUrl = 'https://lh3.googleusercontent.com/d/' + subido.fileId;
    }
    actualizar('Usuarios', u._fila, { foto_perfil: fotoUrl });
    return { mensaje: fotoUrl ? 'Foto de perfil actualizada.' : 'Foto de perfil eliminada.', foto_perfil: fotoUrl };
  });
}

function reasignarGuardia(d) {
  const a = admin(d.token);
  if (!d.id_guardia || !d.nuevo_id_usuario) throw new Error('Datos incompletos para reasignar guardia');
  return conBloqueo(() => {
    const g = filas('Guardias').find(x => x.id_guardia === d.id_guardia);
    if (!g) throw new Error('Guardia no encontrada');
    const nuevoUser = filas('Usuarios').find(x => x.id_usuario === d.nuevo_id_usuario);
    if (!nuevoUser) throw new Error('Nuevo médico no encontrado');
    const fechaG = normalizarFechaISO(d.nueva_fecha || g.fecha);
    const campos = {
      id_usuario: d.nuevo_id_usuario,
      observaciones: (g.observaciones ? g.observaciones + ' | ' : '') + 'Reasignado a ' + nuevoUser.nombre + (d.motivo ? ' (' + d.motivo + ')' : '')
    };
    if (d.nueva_fecha) campos.fecha = d.nueva_fecha;
    actualizar('Guardias', g._fila, campos);
    const destG = [d.nuevo_id_usuario, g.id_usuario].filter((v, i, arr) => v && arr.indexOf(v) === i);
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'guardias',
      ref_id: fechaG,
      destinatario: destG,
      titulo: 'Guardia reasignada (' + fechaG + ')',
      mensaje: a.nombre + ' reasignó la guardia del ' + fechaG + ' a ' + nuevoUser.nombre + (d.motivo ? ' · Motivo: ' + d.motivo : ''),
      prioridad: 'urgente',
      id_autor: a.id_usuario
    });
    return 'Guardia reasignada a ' + nuevoUser.nombre + ' con éxito.';
  });
}

function intercambiarGuardia(d) {
  const a = admin(d.token);
  if (!d.id_guardia_1 || !d.id_guardia_2) throw new Error('Faltan guardias para intercambiar');
  return conBloqueo(() => {
    const g1 = filas('Guardias').find(x => x.id_guardia === d.id_guardia_1);
    const g2 = filas('Guardias').find(x => x.id_guardia === d.id_guardia_2);
    if (!g1 || !g2) throw new Error('Una o ambas guardias no fueron encontradas');
    const user1 = g1.id_usuario;
    const user2 = g2.id_usuario;
    const f1 = normalizarFechaISO(g1.fecha);
    const f2 = normalizarFechaISO(g2.fecha);
    actualizar('Guardias', g1._fila, {
      id_usuario: user2,
      observaciones: (g1.observaciones ? g1.observaciones + ' | ' : '') + 'Intercambio con guardia ' + f2 + (d.motivo ? ' (' + d.motivo + ')' : '')
    });
    actualizar('Guardias', g2._fila, {
      id_usuario: user1,
      observaciones: (g2.observaciones ? g2.observaciones + ' | ' : '') + 'Intercambio con guardia ' + f1 + (d.motivo ? ' (' + d.motivo + ')' : '')
    });
    const destInter = [user1, user2].filter((v, i, arr) => v && arr.indexOf(v) === i);
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'guardias',
      ref_id: f1,
      destinatario: destInter,
      titulo: 'Intercambio de guardias (' + f1 + ' ↔ ' + f2 + ')',
      mensaje: a.nombre + ' registró el intercambio entre las guardias del ' + f1 + ' y ' + f2 + (d.motivo ? ' · Motivo: ' + d.motivo : ''),
      prioridad: 'urgente',
      id_autor: a.id_usuario
    });
    return 'Guardias intercambiadas correctamente.';
  });
}

const JERARQUIA_ROL = { rotante: 0, R1: 1, R2: 2, R3: 3, adjunto: 4, titular: 5 };
const ESTATUS_CLASE_VALIDOS = ['programada', 'en revisión', 'corrección', 'por calificar', 'concluida', 'dada por vista', 'anulada', 'reasignada', 'no impartida'];
const ESTATUS_FINALES_CLASE = ['concluida', 'dada por vista', 'anulada', 'no impartida'];

const COLUMNAS_EXTRA_CLASES = ['modalidad', 'ciclo', 'bloque', 'orden', 'impartida', 'mes_proyectado', 'mes_limite_unidad', 'trimestre', 'duracion_estimada', 'coordinador'];

function calcularCicloResidencia(fechaISO) {
  const norm = normalizarFechaISO(fechaISO);
  const m = norm.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) {
    const hoy = fechaHoyISO();
    const mh = hoy.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!mh) return '2026-2027';
    const yh = Number(mh[1]);
    const moh = Number(mh[2]);
    return moh >= 3 ? (yh + '-' + (yh + 1)) : ((yh - 1) + '-' + yh);
  }
  const y = Number(m[1]);
  const mo = Number(m[2]);
  return mo >= 3 ? (y + '-' + (y + 1)) : ((y - 1) + '-' + y);
}

function normalizarMesProyectado(val, cicloFallback) {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    const iso = normalizarFechaISO(val);
    return /^\d{4}-\d{2}/.test(iso) ? iso.slice(0, 7) : '';
  }
  const s = String(val).trim();
  if (!s) return '';
  if (/^(por definir|pendiente|sin fecha|anual|s\/f)$/i.test(s)) return '';
  if (/marzo.*febrero/i.test(s) || /mar\s*[-–].*feb/i.test(s)) return '';
  let m = s.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (m) {
    const mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return m[1] + '-' + m[2];
    return '';
  }
  let low = s.toLowerCase();
  if (typeof low.normalize === 'function') low = low.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const mapM = {
    enero: '01', ene: '01', febrero: '02', feb: '02', marzo: '03', mar: '03',
    abril: '04', abr: '04', mayo: '05', may: '05', junio: '06', jun: '06',
    julio: '07', jul: '07', agosto: '08', ago: '08',
    septiembre: '09', setiembre: '09', sept: '09', sep: '09',
    octubre: '10', oct: '10', noviembre: '11', nov: '11', diciembre: '12', dic: '12'
  };
  const mNom = low.match(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sept|sep|oct|nov|dic)\b/);
  if (!mNom) return '';
  const mm = mapM[mNom[1]];
  const yMatch = low.match(/\b(20\d{2})\b/);
  if (yMatch) return yMatch[1] + '-' + mm;
  const cic = String(cicloFallback || calcularCicloResidencia(fechaHoyISO())).trim();
  const cp = cic.split('-');
  const y1 = Number(cp[0]) || 2026;
  const y2 = Number(cp[1]) || (y1 + 1);
  return (Number(mm) >= 3 ? y1 : y2) + '-' + mm;
}

function calcularTrimestreResidencia(fechaOMes) {
  const m = String(fechaOMes || '').match(/^(\d{4})-(\d{2})/);
  if (!m) return '';
  const mo = Number(m[2]);
  if (mo >= 3 && mo <= 5) return 'T1';
  if (mo >= 6 && mo <= 8) return 'T2';
  if (mo >= 9 && mo <= 11) return 'T3';
  if (mo === 12 || mo === 1 || mo === 2) return 'T4';
  return '';
}

function ultimoDiaMesISO(ym) {
  const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return '';
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = new Date(y, mo, 0).getDate();
  return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
}

function asegurarColumnasHoja(nombreHoja, columnas) {
  const hSheet = hoja(nombreHoja);
  if (!hSheet) throw new Error('Hoja no encontrada: ' + nombreHoja);
  const lastCol = hSheet.getLastColumn();
  let h = lastCol > 0 ? hSheet.getRange(1, 1, 1, lastCol).getValues()[0] : [];
  (columnas || []).forEach(col => {
    if (h.indexOf(col) === -1) {
      const newCol = h.length + 1;
      hSheet.getRange(1, newCol).setValue(col);
      h.push(col);
    }
  });
  return h;
}

function normalizarTextoBusqueda(s) {
  let t = String(s || '').toLowerCase().trim();
  if (typeof t.normalize === 'function') {
    t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  t = t.replace(/\b(dr|dra|ing|lic|mgces|mtro|mtra)\.\s*/g, '');
  t = t.replace(/\b(dr|dra|ing|lic|mgces|mtro|mtra)\s+/g, '');
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

function resolverUsuarioTexto(texto, usuarios) {
  const raw = String(texto || '').trim();
  if (!raw || !usuarios || !usuarios.length) return '';
  const low = raw.toLowerCase();
  const activos = usuarios.filter(u => String(u.estado || '').trim().toLowerCase() === 'activo');
  const pool = activos.concat(usuarios.filter(u => String(u.estado || '').trim().toLowerCase() !== 'activo'));

  let found = pool.find(u => String(u.id_usuario || '').trim().toLowerCase() === low);
  if (found) return found.id_usuario;
  found = pool.find(u => String(u.correo || '').trim().toLowerCase() === low);
  if (found) return found.id_usuario;
  const norm = normalizarTextoBusqueda(raw);
  if (!norm) return '';
  found = pool.find(u => normalizarTextoBusqueda(u.nombre) === norm);
  if (found) return found.id_usuario;
  const toks = norm.split(' ').filter(Boolean);
  if (toks.length) {
    found = pool.find(u => {
      const nu = normalizarTextoBusqueda(u.nombre);
      return toks.every(tk => nu.indexOf(tk) !== -1);
    });
    if (found) return found.id_usuario;
  }
  return '';
}

const COLUMNAS_EXTRA_ROTACIONES = [
  'id_rotacion', 'ciclo', 'id_usuario', 'residente', 'grado', 'id_servicio',
  'tipo', 'hospital', 'servicio', 'adscrito', 'fecha_inicio', 'fecha_fin',
  'meses', 'estatus', 'calificacion_final', 'observaciones',
  'pais_ciudad', 'estatus_gestion', 'fecha_solicitud_sede', 'folio_oficio',
  'requisitos_sede', 'drive_folder_id', 'drive_folder_url',
  'conformidad_responsable', 'nota_conformidad', 'rubrica_url', 'rubrica_drive_id', 'fecha_cierre',
  'adscrito_puesto', 'evaluacion_json', 'calif_cedula1', 'calif_cedula2', 'fecha_oficio',
  'eval_residente_json', 'eval_residente_calif', 'eval_residente_recomienda'
];
const COLUMNAS_EXTRA_ROTACIONES_CAT = ['id_servicio', 'servicio', 'tipo', 'sede', 'duracion_meses', 'adscrito', 'formato_url', 'requisitos'];
const COLUMNAS_EXTRA_PROYECTOS = [
  'id_proyecto', 'id_usuario', 'id_rotacion', 'tipo', 'titulo', 'avance_pct',
  'pendientes', 'entregables', 'observaciones', 'servicio', 'hospital',
  'estatus_proyecto', 'proyecto_padre_id', 'drive_folder_id', 'drive_folder_url',
  'fecha_definicion', 'actualizado_en'
];
const COLUMNAS_EXTRA_ROT_EVID = [
  'id_evidencia', 'id_rotacion', 'id_proyecto', 'id_usuario', 'rubro', 'categoria',
  'titulo', 'descripcion', 'url', 'drive_file_id', 'subido_por', 'fecha', 'estatus_rev', 'comentario_rev'
];

function obtenerDirectorioHospital() {
  const cacheKey = 'dir_hosp_v1';
  try {
    const cached = CacheService.getScriptCache().get(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (e) {}
  try {
    if (typeof SpreadsheetApp === 'undefined' || typeof SpreadsheetApp.openById !== 'function') return [];
    const ssDir = SpreadsheetApp.openById(DIRECTORIO_SHEET_ID);
    if (!ssDir) return [];
    const hHosp = ssDir.getSheetByName('Hospital');
    if (!hHosp) return [];
    const vals = hHosp.getDataRange().getValues();
    if (!vals || vals.length < 2) return [];
    const out = [];
    for (let i = 1; i < vals.length; i++) {
      const r = vals[i];
      const nombre = String(r[5] || '').trim();
      const puesto = String(r[3] || '').trim();
      if (!nombre && !puesto) continue;
      const titulo = String(r[4] || '').trim();
      const nombreCompleto = (titulo ? titulo + ' ' : '') + nombre;
      out.push({
        area: String(r[0] || '').trim(),
        sgc: String(r[1] || '').trim(),
        cargo: String(r[2] || '').trim(),
        puesto: puesto,
        titulo: titulo,
        nombre: nombre,
        nombre_completo: nombreCompleto.trim(),
        ext: String(r[6] || '').trim(),
        correo: String(r[7] || '').trim(),
        correo_alterno: String(r[8] || '').trim(),
        telefono: String(r[9] || '').trim(),
        iniciales: String(r[10] || '').trim()
      });
    }
    try {
      CacheService.getScriptCache().put(cacheKey, JSON.stringify(out), 900);
    } catch (e) {}
    return out;
  } catch (e) {
    return [];
  }
}

function calcularPromediosEvaluacionRotacion(evObj) {
  if (!evObj || typeof evObj !== 'object') return { c1: '', c2: '', final: '' };
  const mapC1 = { A: 10, B: 9, C: 8, D: 7, E: 6 };
  const mapC2 = { Excl: 10, Bien: 8, Reg: 6, Mal: 5, Susp: 5 };
  const c1Obj = evObj.cedula1 && typeof evObj.cedula1 === 'object' ? evObj.cedula1 : {};
  const c2Obj = evObj.cedula2 && typeof evObj.cedula2 === 'object' ? evObj.cedula2 : {};
  const v1 = Object.keys(c1Obj).map(k => mapC1[c1Obj[k]]).filter(v => typeof v === 'number');
  const v2 = Object.keys(c2Obj).map(k => mapC2[c2Obj[k]]).filter(v => typeof v === 'number');
  const avg = arr => arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : '';
  const p1 = avg(v1);
  const p2 = avg(v2);
  let fin = '';
  if (p1 !== '' && p2 !== '') fin = Math.round(((p1 + p2) / 2) * 10) / 10;
  else if (p1 !== '') fin = p1;
  else if (p2 !== '') fin = p2;
  return { c1: p1, c2: p2, final: fin };
}

function asegurarHojaConEncabezados(nombreHoja, columnas) {
  let hSheet = hoja(nombreHoja);
  if (!hSheet) {
    hSheet = SpreadsheetApp.getActive().insertSheet(nombreHoja);
    hSheet.getRange(1, 1, 1, columnas.length).setValues([columnas]);
    return columnas.slice();
  }
  return asegurarColumnasHoja(nombreHoja, columnas);
}

function agregarFilaPorEncabezado(nombreHoja, columnasExtra, obj) {
  let cols = columnasExtra;
  let data = obj;
  if (data === undefined && columnasExtra && !Array.isArray(columnasExtra)) {
    data = columnasExtra;
    cols = Object.keys(data);
  }
  const h = asegurarHojaConEncabezados(nombreHoja, Array.isArray(cols) ? cols : []);
  const hSheet = hoja(nombreHoja);
  const filaValores = h.map(col => (data[col] !== undefined && data[col] !== null) ? data[col] : '');
  hSheet.getRange(hSheet.getLastRow() + 1, 1, 1, h.length).setValues([filaValores]);
  return h;
}

function normalizarTipoRotacion(val) {
  const t = String(val || 'intrahospitalaria').trim().toLowerCase();
  if (t === 'internacional') return 'internacional';
  if (t === 'externa') return 'externa';
  return 'intrahospitalaria';
}

function esRotacionFueraSede(tipo) {
  const t = normalizarTipoRotacion(tipo);
  return t === 'externa' || t === 'internacional';
}

function normalizarEstatusGestion(val, tipo) {
  const t = normalizarTipoRotacion(tipo);
  if (!esRotacionFueraSede(t)) return 'no_aplica';
  const s = String(val || '').trim().toLowerCase();
  if (['solicitada', 'aceptada', 'rechazada', 'reprogramada'].includes(s)) return s;
  return 'aceptada';
}

function rotacionActivaCandado(r) {
  if (!r || !esRotacionFueraSede(r.tipo)) return false;
  if (String(r.estatus || '').trim().toLowerCase() === 'cancelada') return false;
  const eg = String(r.estatus_gestion || '').trim().toLowerCase();
  if (eg === 'rechazada' || eg === 'solicitada' || eg === 'reprogramada') return false;
  return true;
}

function rotacionEnTramite(r) {
  if (!r || !esRotacionFueraSede(r.tipo)) return false;
  if (String(r.estatus || '').trim().toLowerCase() === 'cancelada') return false;
  const eg = String(r.estatus_gestion || '').trim().toLowerCase();
  return eg === 'solicitada' || eg === 'reprogramada';
}

function calcularMesesRangoISO(fi, ff) {
  const m1 = String(fi || '').match(/^(\d{4})-(\d{2})/);
  const m2 = String(ff || '').match(/^(\d{4})-(\d{2})/);
  if (!m1 || !m2) return [];
  let y = Number(m1[1]);
  let mo = Number(m1[2]);
  const endY = Number(m2[1]);
  const endMo = Number(m2[2]);
  if (y > endY || (y === endY && mo > endMo)) return [];
  const out = [];
  let guard = 0;
  while ((y < endY || (y === endY && mo <= endMo)) && guard < 24) {
    out.push(y + '-' + ('0' + mo).slice(-2));
    mo++;
    if (mo > 12) { mo = 1; y++; }
    guard++;
  }
  return out;
}

function calcularEstatusRotacion(fi, ff, estActual, hoyISO) {
  const estLow = String(estActual || '').trim().toLowerCase();
  if (estLow === 'cancelada') return 'cancelada';
  const hoy = hoyISO || fechaHoyISO();
  if (ff && ff < hoy) return 'concluida';
  if (fi && ff && fi <= hoy && ff >= hoy) return 'en curso';
  return 'programada';
}

function obtenerCatalogoRotacionesEfectivo() {
  let filasReales = [];
  try {
    const hCat = hoja('Rotaciones_catalogo');
    if (hCat) {
      filasReales = filas('Rotaciones_catalogo').filter(r => r.id_servicio && !esEjemplo(r.id_servicio));
    }
  } catch (_) {}
  const fuente = filasReales.length > 0
    ? filasReales
    : ((typeof ROTACIONES_CATALOGO_DATA !== 'undefined' && Array.isArray(ROTACIONES_CATALOGO_DATA)) ? ROTACIONES_CATALOGO_DATA : []);
  return fuente.map(c => ({
    id_servicio: String(c.id_servicio || '').trim(),
    servicio: String(c.servicio || '').trim(),
    tipo: normalizarTipoRotacion(c.tipo),
    sede: String(c.sede || c.hospital || 'HR/HAE León').trim(),
    duracion_meses: Number(c.duracion_meses || 0) || 2,
    adscrito: String(c.adscrito || '').trim(),
    formato_url: String(c.formato_url || '').trim(),
    requisitos: String(c.requisitos || '').trim()
  }));
}

function obtenerRotacionesEfectivas(usuarios) {
  const catalogo = obtenerCatalogoRotacionesEfectivo();
  const catalogoMap = {};
  catalogo.forEach(c => { if (c.id_servicio) catalogoMap[c.id_servicio] = c; });

  let filasReales = [];
  try {
    const hRot = hoja('Rotaciones');
    if (hRot) {
      filasReales = filas('Rotaciones').filter(r => r.id_rotacion && !esEjemplo(r.id_rotacion));
    }
  } catch (_) {}

  const fuente = filasReales.length > 0
    ? filasReales
    : ((typeof ROTACIONES_OFICIALES_DATA !== 'undefined' && Array.isArray(ROTACIONES_OFICIALES_DATA)) ? ROTACIONES_OFICIALES_DATA : []);

  const hoy = fechaHoyISO();
  return fuente.map((r, idx) => {
    const idServ = String(r.id_servicio || '').trim();
    const cat = idServ ? catalogoMap[idServ] : null;
    let uid = '';
    let uObj = null;
    if (usuarios && usuarios.length) {
      uObj = usuarios.find(u => u.id_usuario === r.id_usuario) || null;
      if (!uObj && r.residente) {
        const resId = resolverUsuarioTexto(r.residente, usuarios);
        uObj = resId ? (usuarios.find(u => u.id_usuario === resId) || null) : null;
      }
      uid = uObj ? uObj.id_usuario : String(r.id_usuario || '').trim();
    } else {
      uid = String(r.id_usuario || '').trim();
    }
    const fi = normalizarFechaISO(r.fecha_inicio);
    const ff = normalizarFechaISO(r.fecha_fin);
    const tipo = normalizarTipoRotacion(r.tipo || (cat && cat.tipo));
    const hospital = String(r.hospital || (cat && cat.sede) || (tipo === 'intrahospitalaria' ? 'HR/HAE León' : '')).trim();
    const servicio = String(r.servicio || (cat && cat.servicio) || '').trim();
    const adscrito = String(r.adscrito || (cat && cat.adscrito) || '').trim();
    const mesesCalc = (fi && ff)
      ? calcularMesesRangoISO(fi, ff)
      : (Array.isArray(r.meses) ? r.meses : String(r.meses || '').split(',').map(s => s.trim()).filter(Boolean));
    const estatus = calcularEstatusRotacion(fi, ff, r.estatus, hoy);
    const estGest = normalizarEstatusGestion(r.estatus_gestion, tipo);
    const folioDef = String(r.folio_oficio || '').trim() || ('OF-ROT-' + (fi ? fi.slice(0, 4) : '2026') + '-' + String(idx + 1).padStart(3, '0'));
    return {
      id_rotacion: String(r.id_rotacion || '').trim(),
      ciclo: String(r.ciclo || '').trim() || calcularCicloResidencia(fi),
      id_usuario: uid,
      residente: String(r.residente || (uObj && uObj.nombre) || '').trim(),
      grado: String(r.grado || (uObj && (uObj.grado || uObj.rol)) || '').trim(),
      id_servicio: idServ,
      tipo: tipo,
      hospital: hospital,
      servicio: servicio,
      adscrito: adscrito,
      fecha_inicio: fi,
      fecha_fin: ff,
      meses: mesesCalc,
      estatus: estatus,
      calificacion_final: (r.calificacion_final !== undefined && r.calificacion_final !== '') ? r.calificacion_final : '',
      observaciones: String(r.observaciones || '').trim(),
      pais_ciudad: String(r.pais_ciudad || (tipo === 'intrahospitalaria' ? 'León, Guanajuato' : '')).trim(),
      estatus_gestion: estGest,
      fecha_solicitud_sede: normalizarFechaISO(r.fecha_solicitud_sede),
      folio_oficio: folioDef,
      requisitos_sede: String(r.requisitos_sede || '').trim(),
      drive_folder_id: String(r.drive_folder_id || '').trim(),
      drive_folder_url: String(r.drive_folder_url || '').trim(),
      conformidad_responsable: String(r.conformidad_responsable || 'pendiente').trim().toLowerCase(),
      nota_conformidad: String(r.nota_conformidad || '').trim(),
      rubrica_url: String(r.rubrica_url || '').trim(),
      rubrica_drive_id: String(r.rubrica_drive_id || '').trim(),
      fecha_cierre: normalizarFechaISO(r.fecha_cierre),
      adscrito_puesto: String(r.adscrito_puesto || '').trim(),
      evaluacion_json: String(r.evaluacion_json || '').trim(),
      calif_cedula1: (r.calif_cedula1 !== undefined && r.calif_cedula1 !== '') ? r.calif_cedula1 : '',
      calif_cedula2: (r.calif_cedula2 !== undefined && r.calif_cedula2 !== '') ? r.calif_cedula2 : '',
      fecha_oficio: normalizarFechaISO(r.fecha_oficio),
      eval_residente_json: String(r.eval_residente_json || '').trim(),
      eval_residente_calif: (r.eval_residente_calif !== undefined && r.eval_residente_calif !== '') ? r.eval_residente_calif : '',
      eval_residente_recomienda: String(r.eval_residente_recomienda || '').trim().toLowerCase()
    };
  }).filter(r => r.estatus !== 'cancelada')
    .sort((a, b) => {
      if (a.fecha_inicio !== b.fecha_inicio) return a.fecha_inicio < b.fecha_inicio ? -1 : 1;
      return String(a.id_rotacion).localeCompare(String(b.id_rotacion));
    });
}

function obtenerProyectosRotacionEfectivos(mapaUsuarios) {
  try {
    const hP = hoja('Proyectos');
    if (!hP) return [];
    return filas('Proyectos')
      .filter(p => p.id_proyecto && !esEjemplo(p.id_proyecto))
      .map(p => ({
        id_proyecto: String(p.id_proyecto || '').trim(),
        id_usuario: String(p.id_usuario || '').trim(),
        nombre_usuario: (mapaUsuarios && mapaUsuarios[p.id_usuario]) ? mapaUsuarios[p.id_usuario].nombre : String(p.id_usuario || ''),
        id_rotacion: String(p.id_rotacion || '').trim(),
        tipo: String(p.tipo || 'nuevo').trim(),
        titulo: String(p.titulo || '').trim(),
        avance_pct: Math.max(0, Math.min(100, Number(p.avance_pct || 0) || 0)),
        pendientes: String(p.pendientes || '').trim(),
        entregables: String(p.entregables || '').trim(),
        observaciones: String(p.observaciones || '').trim(),
        servicio: String(p.servicio || '').trim(),
        hospital: String(p.hospital || '').trim(),
        estatus_proyecto: String(p.estatus_proyecto || 'en desarrollo').trim().toLowerCase(),
        proyecto_padre_id: String(p.proyecto_padre_id || '').trim(),
        drive_folder_id: String(p.drive_folder_id || '').trim(),
        drive_folder_url: String(p.drive_folder_url || '').trim(),
        fecha_definicion: normalizarFechaISO(p.fecha_definicion),
        actualizado_en: String(p.actualizado_en || '').trim()
      }));
  } catch (_) {
    return [];
  }
}

function obtenerEvidenciasRotacionEfectivas(mapaUsuarios) {
  try {
    const hE = hoja('Rotaciones_evidencias');
    if (!hE) return [];
    return filas('Rotaciones_evidencias')
      .filter(ev => ev.id_evidencia && !esEjemplo(ev.id_evidencia))
      .map(ev => ({
        id_evidencia: String(ev.id_evidencia || '').trim(),
        id_rotacion: String(ev.id_rotacion || '').trim(),
        id_proyecto: String(ev.id_proyecto || '').trim(),
        id_usuario: String(ev.id_usuario || '').trim(),
        rubro: String(ev.rubro || 'Evidencia').trim(),
        categoria: String(ev.categoria || 'evidencia').trim().toLowerCase(),
        titulo: String(ev.titulo || '').trim(),
        descripcion: String(ev.descripcion || '').trim(),
        url: String(ev.url || '').trim(),
        drive_file_id: String(ev.drive_file_id || '').trim(),
        subido_por: String(ev.subido_por || '').trim(),
        nombre_subido_por: (mapaUsuarios && mapaUsuarios[ev.subido_por]) ? mapaUsuarios[ev.subido_por].nombre : String(ev.subido_por || ''),
        fecha: normalizarFechaISO(ev.fecha),
        estatus_rev: String(ev.estatus_rev || 'registrado').trim().toLowerCase(),
        comentario_rev: String(ev.comentario_rev || '').trim()
      }))
      .sort((a, b) => (a.fecha > b.fecha ? -1 : a.fecha < b.fecha ? 1 : 0));
  } catch (_) {
    return [];
  }
}

function obtenerVacacionesOficialesEfectivas(usuarios) {
  const base = [];
  if (typeof VACACIONES_OFICIALES_DATA !== 'undefined' && Array.isArray(VACACIONES_OFICIALES_DATA)) {
    VACACIONES_OFICIALES_DATA.forEach(v => base.push(Object.assign({}, v)));
  }
  return base.map(v => {
    let uid = '';
    if (usuarios && usuarios.length) {
      const exact = usuarios.find(u => u.id_usuario === v.id_usuario);
      uid = exact ? exact.id_usuario : (resolverUsuarioTexto(v.residente, usuarios) || v.id_usuario || '');
    } else {
      uid = v.id_usuario || '';
    }
    return Object.assign({}, v, { id_usuario: uid });
  });
}

function materializarRotacionesOficialesSiVacio(hRot) {
  const existentes = filas('Rotaciones').filter(r => r.id_rotacion && !esEjemplo(r.id_rotacion));
  if (existentes.length > 0) return;
  if (typeof ROTACIONES_OFICIALES_DATA === 'undefined' || !Array.isArray(ROTACIONES_OFICIALES_DATA) || !ROTACIONES_OFICIALES_DATA.length) return;
  const cols = asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
  const hoy = fechaHoyISO();
  const rows = ROTACIONES_OFICIALES_DATA.map((r, idx) => {
    const fi = normalizarFechaISO(r.fecha_inicio);
    const ff = normalizarFechaISO(r.fecha_fin);
    const tipo = normalizarTipoRotacion(r.tipo);
    const obj = {
      id_rotacion: r.id_rotacion,
      ciclo: r.ciclo || calcularCicloResidencia(fi),
      id_usuario: r.id_usuario,
      residente: r.residente || '',
      grado: r.grado || '',
      id_servicio: r.id_servicio || '',
      tipo: tipo,
      hospital: r.hospital || 'HR/HAE León',
      servicio: r.servicio || '',
      adscrito: r.adscrito || '',
      fecha_inicio: fi,
      fecha_fin: ff,
      meses: Array.isArray(r.meses) ? r.meses.join(',') : String(r.meses || ''),
      estatus: calcularEstatusRotacion(fi, ff, '', hoy),
      calificacion_final: '',
      observaciones: 'Programa Operativo Oficial 2026-2027',
      pais_ciudad: tipo === 'intrahospitalaria' ? 'León, Guanajuato' : '',
      estatus_gestion: normalizarEstatusGestion('', tipo),
      fecha_solicitud_sede: '',
      folio_oficio: 'OF-ROT-2026-' + String(idx + 1).padStart(3, '0'),
      requisitos_sede: '',
      drive_folder_id: '',
      drive_folder_url: '',
      conformidad_responsable: 'pendiente',
      nota_conformidad: '',
      rubrica_url: '',
      rubrica_drive_id: '',
      fecha_cierre: ''
    };
    return cols.map(col => (obj[col] !== undefined && obj[col] !== null) ? obj[col] : '');
  });
  hRot.getRange(hRot.getLastRow() + 1, 1, rows.length, cols.length).setValues(rows);
}

function evaluarConflictosRotacion(cfg) {
  const erroresDuros = [];
  const bloqueos = [];
  const advertencias = [];
  const uid = String(cfg.id_usuario || '').trim();
  const fi = normalizarFechaISO(cfg.fecha_inicio);
  const ff = normalizarFechaISO(cfg.fecha_fin);
  const tipo = normalizarTipoRotacion(cfg.tipo);
  const estGest = normalizarEstatusGestion(cfg.estatus_gestion, tipo);
  const ignorar = String(cfg.id_rotacion_ignorar || '').trim();
  const rotaciones = cfg.rotaciones || [];
  const clases = cfg.clases || [];
  const guardias = cfg.guardias || [];
  const vacaciones = cfg.vacacionesOficiales || [];
  const solicitudes = cfg.solicitudes || [];

  const solapa = (a1, a2, b1, b2) => Boolean(a1 && a2 && b1 && b2 && a1 <= b2 && a2 >= b1);

  if (estGest !== 'rechazada') {
    rotaciones.forEach(r => {
      if (!r || r.id_rotacion === ignorar || r.estatus === 'cancelada' || r.estatus_gestion === 'rechazada') return;
      if (r.id_usuario !== uid) return;
      const rfi = normalizarFechaISO(r.fecha_inicio);
      const rff = normalizarFechaISO(r.fecha_fin);
      if (solapa(fi, ff, rfi, rff)) {
        erroresDuros.push('Traslape con otra rotación del mismo residente: ' + r.servicio + ' (' + r.hospital + ', ' + rfi + ' al ' + rff + ')');
      }
    });
  }

  if (esRotacionFueraSede(tipo) && estGest !== 'rechazada') {
    const esCandadoEstricto = estGest === 'aceptada';
    const destinoArr = esCandadoEstricto ? bloqueos : advertencias;
    const prefijoTramite = esCandadoEstricto ? '' : '[En trámite · ' + estGest + '] ';

    clases.forEach(c => {
      if (!c || esEjemplo(c.id_clase)) return;
      const est = String(c.estatus || '').trim().toLowerCase();
      if (ESTATUS_FINALES_CLASE.includes(est)) return;
      const fcRaw = normalizarFechaISO(c.fecha);
      const fc = /^\d{4}-\d{2}-\d{2}$/.test(fcRaw) ? fcRaw : '';
      if (c.id_expone === uid) {
        if (fc && fc >= fi && fc <= ff) {
          destinoArr.push(prefijoTramite + 'Clase programada como ponente el ' + fc + ' ("' + c.tema + '")');
        } else if (!fc && c.mes_proyectado) {
          const mp = normalizarMesProyectado(c.mes_proyectado, c.ciclo);
          if (mp) {
            const mIni = mp + '-01';
            const mFin = ultimoDiaMesISO(mp);
            if (fi <= mIni && ff >= mFin) {
              destinoArr.push(prefijoTramite + 'Clase proyectada como ponente en ' + mp + ' ("' + c.tema + '")');
            }
          }
        }
      }
      if (c.id_revisor === uid && fc && fc >= fi && fc <= ff) {
        advertencias.push('Asignado como asesor de clase el ' + fc + ' ("' + c.tema + '")');
      }
    });

    const guardiasPend = guardias.filter(g => {
      if (!g || esEjemplo(g.id_guardia)) return false;
      if (g.id_usuario !== uid) return false;
      const fg = normalizarFechaISO(g.fecha);
      if (!fg || fg < fi || fg > ff) return false;
      const cump = String(g.cumplida || 'pendiente').trim().toLowerCase();
      return cump !== 'sí' && cump !== 'si' && cump !== 'no';
    });
    if (guardiasPend.length > 0) {
      const muestra = guardiasPend.slice(0, 4).map(g => normalizarFechaISO(g.fecha)).join(', ') + (guardiasPend.length > 4 ? '…' : '');
      destinoArr.push(prefijoTramite + guardiasPend.length + ' guardia(s) programada(s) en sede (' + muestra + ')');
    }
  }

  vacaciones.forEach(v => {
    if (v.id_usuario !== uid) return;
    if (solapa(fi, ff, normalizarFechaISO(v.fecha_inicio), normalizarFechaISO(v.fecha_fin))) {
      advertencias.push('Periodo vacacional oficial incluido (' + normalizarFechaISO(v.fecha_inicio) + ' al ' + normalizarFechaISO(v.fecha_fin) + ')');
    }
  });

  solicitudes.forEach(s => {
    if (!s || esEjemplo(s.id_solicitud) || s.id_usuario !== uid) return;
    if (String(s.estatus || '').trim().toLowerCase() !== 'aprobada') return;
    const sfi = normalizarFechaISO(s.fecha_inicio);
    const sff = normalizarFechaISO(s.fecha_fin);
    if (solapa(fi, ff, sfi, sff)) {
      advertencias.push('Permiso/solicitud aprobada (' + s.tipo + ', ' + sfi + ' al ' + sff + ')');
    }
  });

  return { erroresDuros: erroresDuros, bloqueos: bloqueos, advertencias: advertencias };
}

function guardarRotacion(d) {
  const a = admin(d.token);
  const idUsuario = String(d.id_usuario || '').trim();
  const servicio = String(d.servicio || '').trim();
  const tipo = normalizarTipoRotacion(d.tipo);
  let hospital = String(d.hospital || '').trim();
  const fi = normalizarFechaISO(d.fecha_inicio);
  const ff = normalizarFechaISO(d.fecha_fin);

  if (!idUsuario) throw new Error('Selecciona el residente para la rotación');
  if (!servicio) throw new Error('El servicio o área de rotación es obligatorio');
  if (tipo === 'intrahospitalaria' && !hospital) hospital = 'HR/HAE León';
  if (esRotacionFueraSede(tipo) && !hospital) {
    throw new Error('Indica el hospital o institución sede de la rotación ' + (tipo === 'internacional' ? 'internacional' : 'externa'));
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fi) || !/^\d{4}-\d{2}-\d{2}$/.test(ff)) {
    throw new Error('Las fechas de inicio y fin son obligatorias (formato YYYY-MM-DD)');
  }
  if (ff < fi) {
    throw new Error('La fecha de fin no puede ser anterior a la fecha de inicio');
  }

  return conBloqueo(() => {
    const hRot = hoja('Rotaciones');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');
    asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
    materializarRotacionesOficialesSiVacio(hRot);

    const usuarios = filas('Usuarios');
    const uRes = usuarios.find(u => u.id_usuario === idUsuario);
    if (!uRes) throw new Error('Residente no encontrado');

    const todasRotRows = filas('Rotaciones').filter(r => r.id_rotacion && !esEjemplo(r.id_rotacion));
    const existing = d.id_rotacion ? todasRotRows.find(r => r.id_rotacion === d.id_rotacion) : null;
    if (d.id_rotacion && !existing) throw new Error('Rotación no encontrada: ' + d.id_rotacion);

    const estGestDefault = esRotacionFueraSede(tipo)
      ? (existing ? (existing.estatus_gestion || 'aceptada') : (d.estatus_gestion || 'aceptada'))
      : 'no_aplica';
    const estGest = normalizarEstatusGestion(d.estatus_gestion !== undefined ? d.estatus_gestion : estGestDefault, tipo);

    const rotacionesEfectivas = obtenerRotacionesEfectivas(usuarios);
    const vacaciones = obtenerVacacionesOficialesEfectivas(usuarios);
    const clases = filas('Clases').filter(c => !esEjemplo(c.id_clase));
    const guardias = filas('Guardias').filter(g => !esEjemplo(g.id_guardia));
    const solicitudes = filas('Solicitudes').filter(s => !esEjemplo(s.id_solicitud));

    const conf = evaluarConflictosRotacion({
      id_rotacion_ignorar: existing ? existing.id_rotacion : '',
      id_usuario: idUsuario,
      tipo: tipo,
      estatus_gestion: estGest,
      hospital: hospital,
      servicio: servicio,
      fecha_inicio: fi,
      fecha_fin: ff,
      usuarios: usuarios,
      rotaciones: rotacionesEfectivas,
      clases: clases,
      guardias: guardias,
      vacacionesOficiales: vacaciones,
      solicitudes: solicitudes
    });

    if (conf.erroresDuros.length > 0) {
      throw new Error(conf.erroresDuros.join(' | '));
    }
    if (conf.bloqueos.length > 0 && !d.forzar_conflicto) {
      throw new Error('CANDADO DE ROTACIÓN EXTERNA: ' + conf.bloqueos.join(' | ') + ' — Reprograma primero las clases/guardias o marca la autorización de excepción de coordinación.');
    }

    const catalogo = obtenerCatalogoRotacionesEfectivo();
    let idServicio = String(d.id_servicio || '').trim();
    if (!idServicio) {
      const catMatch = catalogo.find(c =>
        c.tipo === tipo &&
        c.sede.toLowerCase() === hospital.toLowerCase() &&
        c.servicio.toLowerCase() === servicio.toLowerCase()
      );
      if (catMatch) idServicio = catMatch.id_servicio;
    }

    const cicloVal = calcularCicloResidencia(fi);
    const mesesArr = calcularMesesRangoISO(fi, ff);
    const estatusVal = calcularEstatusRotacion(fi, ff, d.estatus || (existing ? existing.estatus : ''), fechaHoyISO());
    const gradoVal = String(d.grado || uRes.grado || uRes.rol || '').trim();
    const adscritoVal = String(d.adscrito !== undefined ? d.adscrito : (existing ? existing.adscrito : '')).trim();
    const obsVal = String(d.observaciones !== undefined ? d.observaciones : (existing ? existing.observaciones : '')).trim();
    const calFinVal = d.calificacion_final !== undefined ? d.calificacion_final : (existing ? (existing.calificacion_final || '') : '');
    const paisCiudadVal = String(d.pais_ciudad !== undefined ? d.pais_ciudad : (existing ? (existing.pais_ciudad || '') : (tipo === 'intrahospitalaria' ? 'León, Guanajuato' : ''))).trim();
    const fechaSolSedeVal = d.fecha_solicitud_sede !== undefined ? normalizarFechaISO(d.fecha_solicitud_sede) : (existing ? normalizarFechaISO(existing.fecha_solicitud_sede) : (esRotacionFueraSede(tipo) ? fechaHoyISO() : ''));
    const reqSedeVal = String(d.requisitos_sede !== undefined ? d.requisitos_sede : (existing ? (existing.requisitos_sede || '') : '')).trim();
    const folioVal = String(d.folio_oficio !== undefined && String(d.folio_oficio).trim() ? d.folio_oficio : (existing && existing.folio_oficio ? existing.folio_oficio : ('OF-ROT-' + fi.slice(0, 4) + '-' + String(todasRotRows.length + 1).padStart(3, '0')))).trim();
    const confRespVal = String(d.conformidad_responsable !== undefined ? d.conformidad_responsable : (existing ? (existing.conformidad_responsable || 'pendiente') : 'pendiente')).trim().toLowerCase();
    const notaConfVal = String(d.nota_conformidad !== undefined ? d.nota_conformidad : (existing ? (existing.nota_conformidad || '') : '')).trim();
    const adscritoPuestoVal = String(d.adscrito_puesto !== undefined ? d.adscrito_puesto : (existing ? (existing.adscrito_puesto || '') : '')).trim();
    const fechaOficioVal = normalizarFechaISO(d.fecha_oficio !== undefined ? d.fecha_oficio : (existing ? existing.fecha_oficio : ''));
    const estGestAnterior = existing ? normalizarEstatusGestion(existing.estatus_gestion, existing.tipo) : '';

    let idRot;
    if (existing) {
      idRot = existing.id_rotacion;
      actualizar('Rotaciones', existing._fila, {
        ciclo: cicloVal,
        id_usuario: idUsuario,
        residente: uRes.nombre,
        grado: gradoVal,
        id_servicio: idServicio,
        tipo: tipo,
        hospital: hospital,
        servicio: servicio,
        adscrito: adscritoVal,
        adscrito_puesto: adscritoPuestoVal,
        fecha_inicio: fi,
        fecha_fin: ff,
        meses: mesesArr.join(','),
        estatus: estatusVal,
        calificacion_final: calFinVal,
        observaciones: obsVal,
        pais_ciudad: paisCiudadVal,
        estatus_gestion: estGest,
        fecha_solicitud_sede: fechaSolSedeVal,
        folio_oficio: folioVal,
        fecha_oficio: fechaOficioVal,
        requisitos_sede: reqSedeVal,
        conformidad_responsable: confRespVal,
        nota_conformidad: notaConfVal
      });
    } else {
      idRot = 'ROT' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
      agregarFilaPorEncabezado('Rotaciones', COLUMNAS_EXTRA_ROTACIONES, {
        id_rotacion: idRot,
        ciclo: cicloVal,
        id_usuario: idUsuario,
        residente: uRes.nombre,
        grado: gradoVal,
        id_servicio: idServicio,
        tipo: tipo,
        hospital: hospital,
        servicio: servicio,
        adscrito: adscritoVal,
        adscrito_puesto: adscritoPuestoVal,
        fecha_inicio: fi,
        fecha_fin: ff,
        meses: mesesArr.join(','),
        estatus: estatusVal,
        calificacion_final: calFinVal,
        observaciones: obsVal,
        pais_ciudad: paisCiudadVal,
        estatus_gestion: estGest,
        fecha_solicitud_sede: fechaSolSedeVal,
        folio_oficio: folioVal,
        fecha_oficio: fechaOficioVal,
        requisitos_sede: reqSedeVal,
        drive_folder_id: '',
        drive_folder_url: '',
        conformidad_responsable: confRespVal,
        nota_conformidad: notaConfVal,
        rubrica_url: '',
        rubrica_drive_id: '',
        fecha_cierre: ''
      });
    }

    const tipoEtq = tipo === 'internacional'
      ? 'Rotación internacional'
      : (tipo === 'externa' ? 'Rotación externa' : 'Rotación intrahospitalaria (en sede)');
    const accionTxt = existing ? 'actualizó' : 'asignó';
    const extraGest = (esRotacionFueraSede(tipo) && (!existing || estGest !== estGestAnterior))
      ? (' · Gestión de sede: ' + estGest.toUpperCase())
      : '';
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'rotaciones',
      ref_id: idRot,
      destinatario: idUsuario,
      titulo: (existing ? 'Rotación actualizada: ' : 'Nueva rotación asignada: ') + servicio,
      mensaje: a.nombre + ' ' + accionTxt + ' tu ' + tipoEtq.toLowerCase() + ' en ' + hospital + ' · Servicio: ' + servicio + ' (' + fi + ' al ' + ff + ')' + extraGest + (adscritoVal ? ' · Adscrito: ' + adscritoVal : '') + (obsVal ? ' · ' + obsVal : ''),
      prioridad: esRotacionFueraSede(tipo) ? 'urgente' : 'normal',
      id_autor: a.id_usuario
    });

    if (existing && existing.id_usuario && existing.id_usuario !== idUsuario) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'rotaciones',
        ref_id: idRot,
        destinatario: existing.id_usuario,
        titulo: 'Cambio de asignación de rotación: ' + existing.servicio,
        mensaje: a.nombre + ' reasignó la rotación ' + existing.servicio + ' (' + normalizarFechaISO(existing.fecha_inicio) + ' al ' + normalizarFechaISO(existing.fecha_fin) + ') a ' + uRes.nombre + '.',
        prioridad: 'urgente',
        id_autor: a.id_usuario
      });
    }

    if (conf.bloqueos.length > 0 && d.forzar_conflicto) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'rotaciones',
        ref_id: idRot,
        destinatario: [idUsuario, 'coordinacion'],
        titulo: 'Excepción en ' + tipoEtq.toLowerCase() + ' · Reprogramación requerida',
        mensaje: a.nombre + ' guardó la ' + tipoEtq.toLowerCase() + ' de ' + uRes.nombre + ' en ' + hospital + ' (' + fi + ' al ' + ff + ') con conflictos pendientes por reprogramar:\n• ' + conf.bloqueos.join('\n• '),
        prioridad: 'urgente',
        id_autor: a.id_usuario
      });
    }

    if (d.enviar_correo === true && uRes.correo) {
      avisar(
        uRes.correo,
        (existing ? 'Actualización de rotación: ' : 'Nueva rotación: ') + servicio + ' · ' + hospital,
        'Hola ' + uRes.nombre + ',\n\n' + a.nombre + ' ' + accionTxt + ' una ' + tipoEtq + ' en tu cronograma:\nServicio: ' + servicio + '\nHospital / Sede: ' + hospital + '\nPeriodo: ' + fi + ' al ' + ff + (adscritoVal ? '\nAdscrito: ' + adscritoVal : ''),
        {
          htmlCfg: {
            insignia: tipoEtq,
            tipoInsignia: esRotacionFueraSede(tipo) ? 'warn' : 'ok',
            titulo: (existing ? 'Rotación actualizada: ' : 'Nueva rotación asignada: ') + servicio,
            cuerpo: 'La Coordinación de Calidad registró un cambio en tu calendario de rotaciones.',
            detalles: [
              ['Residente', uRes.nombre + ' (' + gradoVal + ')'],
              ['Tipo', tipoEtq],
              ['Hospital / Sede', hospital],
              ['Servicio', servicio],
              ['Periodo', fi + ' al ' + ff],
              ['Folio oficio', folioVal]
            ].concat(esRotacionFueraSede(tipo) ? [['Gestión con sede', estGest.toUpperCase()]] : [])
             .concat(adscritoVal ? [['Adscrito', adscritoVal]] : [])
             .concat(obsVal ? [['Observaciones', obsVal]] : [])
          }
        }
      );
    }

    return {
      id_rotacion: idRot,
      estatus: estatusVal,
      estatus_gestion: estGest,
      folio_oficio: folioVal,
      ciclo: cicloVal,
      advertencias: conf.advertencias,
      mensaje: (existing ? 'Rotación actualizada correctamente.' : 'Rotación agregada correctamente.') +
        (conf.bloqueos.length && d.forzar_conflicto ? ' Se envió aviso urgente para reprogramar clases/guardias en conflicto.' : '')
    };
  });
}

function eliminarRotacion(d) {
  const a = admin(d.token);
  if (!d.id_rotacion) throw new Error('ID de rotación requerido');
  return conBloqueo(() => {
    const hRot = hoja('Rotaciones');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');
    materializarRotacionesOficialesSiVacio(hRot);
    const existing = filas('Rotaciones').find(r => r.id_rotacion === d.id_rotacion && !esEjemplo(r.id_rotacion));
    if (!existing) throw new Error('Rotación no encontrada');
    const fi = normalizarFechaISO(existing.fecha_inicio);
    const ff = normalizarFechaISO(existing.fecha_fin);
    hRot.deleteRow(existing._fila);

    if (existing.id_usuario) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'rotaciones',
        ref_id: '',
        destinatario: existing.id_usuario,
        titulo: 'Rotación eliminada del cronograma: ' + (existing.servicio || existing.id_rotacion),
        mensaje: a.nombre + ' eliminó tu rotación en ' + (existing.hospital || 'sede') + ' · ' + (existing.servicio || '') + ' (' + fi + ' al ' + ff + ').',
        prioridad: 'normal',
        id_autor: a.id_usuario
      });
    }
    return { mensaje: 'Rotación eliminada correctamente. Los candados de Clases y Solicitudes se actualizaron.', id_rotacion: d.id_rotacion };
  });
}

function cargarRotacionesOficiales(d) {
  const a = admin(d.token);
  return conBloqueo(() => {
    const hCat = hoja('Rotaciones_catalogo');
    const hRot = hoja('Rotaciones');
    if (!hCat) throw new Error('Hoja no encontrada: Rotaciones_catalogo');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');

    const colsCat = asegurarColumnasHoja('Rotaciones_catalogo', COLUMNAS_EXTRA_ROTACIONES_CAT);
    const catData = (typeof ROTACIONES_CATALOGO_DATA !== 'undefined' && Array.isArray(ROTACIONES_CATALOGO_DATA)) ? ROTACIONES_CATALOGO_DATA : [];
    const lastCat = hCat.getLastRow();
    if (lastCat > 1) hCat.getRange(2, 1, lastCat - 1, colsCat.length).clearContent();
    if (catData.length) {
      const catRows = catData.map(c => colsCat.map(col => (c[col] !== undefined && c[col] !== null) ? c[col] : ''));
      hCat.getRange(2, 1, catRows.length, colsCat.length).setValues(catRows);
    }

    const colsRot = asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
    const prevRows = filas('Rotaciones');
    const conservar = d.reemplazar_todo === true
      ? []
      : prevRows.filter(r => {
          if (!r.id_rotacion || esEjemplo(r.id_rotacion)) return false;
          const cic = String(r.ciclo || '').trim() || calcularCicloResidencia(normalizarFechaISO(r.fecha_inicio));
          return cic !== '2026-2027';
        });

    const lastRot = hRot.getLastRow();
    if (lastRot > 1) hRot.getRange(2, 1, lastRot - 1, colsRot.length).clearContent();

    const hoy = fechaHoyISO();
    const oficiales = (typeof ROTACIONES_OFICIALES_DATA !== 'undefined' && Array.isArray(ROTACIONES_OFICIALES_DATA)) ? ROTACIONES_OFICIALES_DATA : [];
    const nuevasObjs = oficiales.map((r, idx) => {
      const fi = normalizarFechaISO(r.fecha_inicio);
      const ff = normalizarFechaISO(r.fecha_fin);
      const tipoNorm = normalizarTipoRotacion(r.tipo);
      return {
        id_rotacion: r.id_rotacion,
        ciclo: r.ciclo || '2026-2027',
        id_usuario: r.id_usuario,
        residente: r.residente || '',
        grado: r.grado || '',
        id_servicio: r.id_servicio || '',
        tipo: tipoNorm,
        hospital: r.hospital || 'HR/HAE León',
        servicio: r.servicio || '',
        adscrito: r.adscrito || '',
        fecha_inicio: fi,
        fecha_fin: ff,
        meses: Array.isArray(r.meses) ? r.meses.join(',') : String(r.meses || ''),
        estatus: calcularEstatusRotacion(fi, ff, '', hoy),
        calificacion_final: '',
        observaciones: 'Programa Operativo Oficial 2026-2027',
        pais_ciudad: r.pais_ciudad || '',
        estatus_gestion: normalizarEstatusGestion(r.estatus_gestion, tipoNorm, true),
        fecha_solicitud_sede: '',
        folio_oficio: r.folio_oficio || ('OF-ROT-2026-' + String(idx + 1).padStart(3, '0')),
        requisitos_sede: '',
        drive_folder_id: '',
        drive_folder_url: '',
        conformidad_responsable: 'pendiente',
        nota_conformidad: '',
        rubrica_url: '',
        rubrica_drive_id: '',
        fecha_cierre: ''
      };
    });

    const conservarObjs = conservar.map(r => {
      const obj = {};
      colsRot.forEach(col => {
        if (col === 'fecha_inicio' || col === 'fecha_fin') obj[col] = normalizarFechaISO(r[col]);
        else obj[col] = r[col] !== undefined && r[col] !== null ? r[col] : '';
      });
      return obj;
    });

    const finalRows = nuevasObjs.concat(conservarObjs).map(obj => colsRot.map(col => (obj[col] !== undefined && obj[col] !== null) ? obj[col] : ''));
    if (finalRows.length) {
      hRot.getRange(2, 1, finalRows.length, colsRot.length).setValues(finalRows);
    }

    if (d.notificar === true) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'rotaciones',
        ref_id: '',
        destinatario: 'residentes',
        titulo: 'Cronograma oficial de rotaciones 2026–2027 sincronizado',
        mensaje: a.nombre + ' sincronizó ' + nuevasObjs.length + ' rotaciones oficiales y ' + catData.length + ' servicios del catálogo (Mar 2026 – Feb 2027).',
        prioridad: 'normal',
        id_autor: a.id_usuario
      });
    }

    return {
      catalogo: catData.length,
      rotaciones: nuevasObjs.length,
      conservadas_otros_ciclos: conservarObjs.length,
      mensaje: 'Sincronizadas ' + nuevasObjs.length + ' rotaciones oficiales y ' + catData.length + ' servicios del catálogo.'
    };
  });
}

function obtenerOCrearCarpetaProyectoDrive(rotObj, tituloProyecto) {
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  const raiz = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_ROTACIONES);
  const ciclo = String((rotObj && rotObj.ciclo) || calcularCicloResidencia(normalizarFechaISO(rotObj && rotObj.fecha_inicio)) || '2026-2027').trim();
  const carpetaCiclo = obtenerOCrearCarpetaDrive(raiz, ciclo);
  const limpiar = s => String(s || '').replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim();
  const serv = limpiar((rotObj && rotObj.servicio) || 'Servicio').slice(0, 40);
  const sufijo = limpiar(tituloProyecto || (rotObj && rotObj.residente) || 'Proyecto').slice(0, 48);
  const idRot = limpiar((rotObj && rotObj.id_rotacion) || '');
  const nombreCarpeta = serv + ' - ' + sufijo + (idRot ? ' (' + idRot + ')' : '');
  const carpeta = obtenerOCrearCarpetaDrive(carpetaCiclo, nombreCarpeta);
  try {
    if (typeof carpeta.setSharing === 'function') {
      carpeta.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    }
  } catch (e) {
    // Conservar permisos del propietario si el dominio restringe ANYONE_WITH_LINK
  }
  return {
    folderId: typeof carpeta.getId === 'function' ? carpeta.getId() : '',
    folderUrl: typeof carpeta.getUrl === 'function' ? carpeta.getUrl() : ''
  };
}

function guardarArchivoEnCarpetaRotacion(rotObj, tituloProyecto, rubro, nombreArchivo, mimeType, base64Data) {
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  let carpeta = null;
  let folderId = String((rotObj && rotObj.drive_folder_id) || '').trim();
  let folderUrl = String((rotObj && rotObj.drive_folder_url) || '').trim();
  if (folderId && typeof DriveApp.getFolderById === 'function') {
    try {
      carpeta = DriveApp.getFolderById(folderId);
    } catch (e) {
      carpeta = null;
    }
  }
  if (!carpeta) {
    const creada = obtenerOCrearCarpetaProyectoDrive(rotObj, tituloProyecto);
    folderId = creada.folderId;
    folderUrl = creada.folderUrl;
    if (folderId && typeof DriveApp.getFolderById === 'function') {
      try {
        carpeta = DriveApp.getFolderById(folderId);
      } catch (e) {
        carpeta = null;
      }
    }
  }
  if (!carpeta) {
    const raiz = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_ROTACIONES);
    carpeta = raiz;
    if (!folderId && typeof carpeta.getId === 'function') folderId = carpeta.getId();
    if (!folderUrl && typeof carpeta.getUrl === 'function') folderUrl = carpeta.getUrl();
  }
  const bytes = Utilities.base64Decode(base64Data);
  const pref = rubro ? '[' + String(rubro).replace(/[\\/:*?"<>|]/g, '_').slice(0, 32) + '] ' : '';
  const nombreLimpio = pref + String(nombreArchivo || 'evidencia.pdf').replace(/[\\/:*?"<>|]/g, '_');
  const blob = Utilities.newBlob(bytes, mimeType || 'application/octet-stream', nombreLimpio);
  const archivo = carpeta.createFile(blob);
  try {
    if (typeof archivo.setSharing === 'function') {
      archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    }
  } catch (e) {
    // Conservar permiso del propietario
  }
  return {
    url: archivo.getUrl(),
    fileId: archivo.getId(),
    folderId: folderId,
    folderUrl: folderUrl
  };
}

function crearCarpetaProyectoRotacion(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  if (!d.id_rotacion) throw new Error('ID de rotación requerido');
  return conBloqueo(() => {
    const hRot = hoja('Rotaciones');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');
    asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
    materializarRotacionesOficialesSiVacio(hRot);
    const rot = filas('Rotaciones').find(r => r.id_rotacion === d.id_rotacion && !esEjemplo(r.id_rotacion));
    if (!rot) throw new Error('Rotación no encontrada');
    if (!esAdmin && rot.id_usuario !== u.id_usuario) {
      throw new Error('Solo el residente asignado o coordinación pueden crear la carpeta del proyecto');
    }
    if (rot.drive_folder_id && rot.drive_folder_url && !d.forzar_nueva) {
      return {
        id_rotacion: rot.id_rotacion,
        drive_folder_id: rot.drive_folder_id,
        drive_folder_url: rot.drive_folder_url,
        mensaje: 'La carpeta de Drive ya existe para esta rotación.'
      };
    }
    const proy = filas('Proyectos').find(p => p.id_rotacion === rot.id_rotacion && !esEjemplo(p.id_proyecto));
    const tituloCarpeta = String(d.titulo_proyecto || (proy && proy.titulo) || '').trim();
    const resDrive = obtenerOCrearCarpetaProyectoDrive(rot, tituloCarpeta);
    actualizar('Rotaciones', rot._fila, {
      drive_folder_id: resDrive.folderId,
      drive_folder_url: resDrive.folderUrl
    });
    if (proy) {
      asegurarColumnasHoja('Proyectos', COLUMNAS_EXTRA_PROYECTOS);
      actualizar('Proyectos', proy._fila, {
        drive_folder_id: resDrive.folderId,
        drive_folder_url: resDrive.folderUrl,
        actualizado_en: fechaHoyISO()
      });
    }
    return {
      id_rotacion: rot.id_rotacion,
      drive_folder_id: resDrive.folderId,
      drive_folder_url: resDrive.folderUrl,
      mensaje: 'Carpeta de Google Drive habilitada para el proyecto de rotación.'
    };
  });
}

function guardarProyectoRotacion(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  if (!d.id_rotacion) throw new Error('ID de rotación requerido');
  const titulo = String(d.titulo || '').trim();
  if (!titulo) throw new Error('El título del proyecto es obligatorio');

  return conBloqueo(() => {
    const hRot = hoja('Rotaciones');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');
    asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
    materializarRotacionesOficialesSiVacio(hRot);
    const rot = filas('Rotaciones').find(r => r.id_rotacion === d.id_rotacion && !esEjemplo(r.id_rotacion));
    if (!rot) throw new Error('Rotación no encontrada');
    if (!esAdmin && rot.id_usuario !== u.id_usuario) {
      throw new Error('Solo el residente asignado o coordinación pueden registrar el proyecto de esta rotación');
    }

    asegurarHojaConEncabezados('Proyectos', [
      'id_proyecto', 'id_usuario', 'id_rotacion', 'tipo', 'titulo',
      'avance_pct', 'pendientes', 'entregables', 'observaciones'
    ].concat(COLUMNAS_EXTRA_PROYECTOS));

    const proyectosAll = filas('Proyectos').filter(p => p.id_proyecto && !esEjemplo(p.id_proyecto));
    const existing = d.id_proyecto
      ? proyectosAll.find(p => p.id_proyecto === d.id_proyecto)
      : proyectosAll.find(p => p.id_rotacion === rot.id_rotacion);

    const padreId = String(d.proyecto_padre_id || (existing && existing.proyecto_padre_id) || '').trim();
    const padre = padreId ? proyectosAll.find(p => p.id_proyecto === padreId) : null;
    const tipoProy = padre ? 'continuidad' : (String(d.tipo || (existing && existing.tipo) || 'nuevo').trim().toLowerCase() === 'continuidad' ? 'continuidad' : 'nuevo');

    let avance = Number(d.avance_pct);
    if (isNaN(avance)) avance = existing ? (Number(existing.avance_pct) || 0) : 0;
    avance = Math.max(0, Math.min(100, Math.round(avance)));

    const estatusValidos = ['por definir', 'en desarrollo', 'entregado', 'continuidad_pendiente'];
    const estRaw = String(d.estatus_proyecto || (existing && existing.estatus_proyecto) || 'en desarrollo').trim().toLowerCase();
    const estatusProy = estatusValidos.includes(estRaw) ? estRaw : 'en desarrollo';

    let folderId = String(d.drive_folder_id || (existing && existing.drive_folder_id) || rot.drive_folder_id || (padre && padre.drive_folder_id) || '').trim();
    let folderUrl = String(d.drive_folder_url || (existing && existing.drive_folder_url) || rot.drive_folder_url || (padre && padre.drive_folder_url) || '').trim();

    if ((!folderId || !folderUrl) && d.crear_carpeta_drive !== false) {
      try {
        const creada = obtenerOCrearCarpetaProyectoDrive(rot, titulo);
        folderId = creada.folderId;
        folderUrl = creada.folderUrl;
      } catch (e) {
        // Si Drive no está disponible en pruebas o entorno sin permisos, continuar sin perder el registro
      }
    }

    const hoy = fechaHoyISO();
    const idProy = existing ? existing.id_proyecto : ('PROY' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase());
    const payload = {
      id_proyecto: idProy,
      id_usuario: rot.id_usuario,
      id_rotacion: rot.id_rotacion,
      tipo: tipoProy,
      titulo: titulo,
      avance_pct: avance,
      pendientes: String(d.pendientes || '').trim(),
      entregables: String(d.entregables || '').trim(),
      observaciones: String(d.observaciones || '').trim(),
      servicio: String(rot.servicio || '').trim(),
      hospital: String(rot.hospital || '').trim(),
      estatus_proyecto: estatusProy,
      proyecto_padre_id: padre ? padre.id_proyecto : padreId,
      drive_folder_id: folderId,
      drive_folder_url: folderUrl,
      fecha_definicion: (existing && normalizarFechaISO(existing.fecha_definicion)) || hoy,
      actualizado_en: hoy
    };

    if (existing) {
      actualizar('Proyectos', existing._fila, payload);
    } else {
      agregarFilaPorEncabezado('Proyectos', payload);
    }

    if (folderId && folderUrl && (rot.drive_folder_id !== folderId || rot.drive_folder_url !== folderUrl)) {
      actualizar('Rotaciones', rot._fila, {
        drive_folder_id: folderId,
        drive_folder_url: folderUrl
      });
    }

    const dest = esAdmin ? rot.id_usuario : 'coordinacion';
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'rotaciones',
      ref_id: rot.id_rotacion,
      destinatario: dest,
      titulo: (existing ? 'Proyecto de rotación actualizado: ' : 'Proyecto de rotación definido: ') + rot.servicio,
      mensaje: u.nombre + (existing ? ' actualizó' : ' definió') + ' el proyecto "' + titulo + '" (' + (tipoProy === 'continuidad' ? 'Continuidad' : 'Nuevo') + ', avance ' + avance + '%) en ' + rot.servicio + '.',
      prioridad: 'normal',
      id_autor: u.id_usuario
    });

    return {
      id_proyecto: idProy,
      id_rotacion: rot.id_rotacion,
      tipo: tipoProy,
      drive_folder_id: folderId,
      drive_folder_url: folderUrl,
      mensaje: existing ? 'Proyecto de rotación actualizado.' : 'Proyecto de rotación registrado correctamente.'
    };
  });
}

function subirEvidenciaRotacion(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  if (!d.id_rotacion) throw new Error('ID de rotación requerido');
  const titulo = String(d.titulo || '').trim();
  const rubro = String(d.rubro || '').trim() || 'Evidencia de seguimiento';
  if (!titulo) throw new Error('El título o descripción breve de la evidencia es obligatorio');

  return conBloqueo(() => {
    const hRot = hoja('Rotaciones');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');
    asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
    materializarRotacionesOficialesSiVacio(hRot);
    const rot = filas('Rotaciones').find(r => r.id_rotacion === d.id_rotacion && !esEjemplo(r.id_rotacion));
    if (!rot) throw new Error('Rotación no encontrada');
    if (!esAdmin && rot.id_usuario !== u.id_usuario) {
      throw new Error('Solo el residente asignado o coordinación pueden subir evidencias de esta rotación');
    }

    asegurarHojaConEncabezados('Rotaciones_evidencias', COLUMNAS_EXTRA_ROT_EVID);
    const proy = filas('Proyectos').find(p => p.id_rotacion === rot.id_rotacion && !esEjemplo(p.id_proyecto));

    let urlFinal = String(d.url || '').trim();
    let driveFileId = '';
    let folderId = String(rot.drive_folder_id || (proy && proy.drive_folder_id) || '').trim();
    let folderUrl = String(rot.drive_folder_url || (proy && proy.drive_folder_url) || '').trim();

    if (d.archivo_base64) {
      const partes = String(d.archivo_base64).split(',');
      const b64 = partes.length > 1 ? partes[1] : partes[0];
      const mimeMatch = partes.length > 1 ? partes[0].match(/data:([^;]+);/) : null;
      const mime = d.archivo_mime || (mimeMatch ? mimeMatch[1] : 'application/octet-stream');
      const sub = guardarArchivoEnCarpetaRotacion(rot, proy ? proy.titulo : '', rubro, d.archivo_nombre || titulo, mime, b64);
      urlFinal = sub.url;
      driveFileId = sub.fileId;
      folderId = sub.folderId || folderId;
      folderUrl = sub.folderUrl || folderUrl;
    } else if (!urlFinal) {
      throw new Error('Adjunta un archivo o proporciona un enlace válido');
    }

    if (folderId && folderUrl && (rot.drive_folder_id !== folderId || rot.drive_folder_url !== folderUrl)) {
      actualizar('Rotaciones', rot._fila, { drive_folder_id: folderId, drive_folder_url: folderUrl });
      if (proy) {
        asegurarColumnasHoja('Proyectos', COLUMNAS_EXTRA_PROYECTOS);
        actualizar('Proyectos', proy._fila, { drive_folder_id: folderId, drive_folder_url: folderUrl, actualizado_en: fechaHoyISO() });
      }
    }

    const catsValidas = ['oficio', 'requisito_sede', 'proyecto', 'rubrica', 'evidencia'];
    const catRaw = String(d.categoria || 'evidencia').trim().toLowerCase();
    const categoria = catsValidas.includes(catRaw) ? catRaw : 'evidencia';

    const idEv = ('REVID' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase());
    agregarFilaPorEncabezado('Rotaciones_evidencias', {
      id_evidencia: idEv,
      id_rotacion: rot.id_rotacion,
      id_proyecto: proy ? proy.id_proyecto : String(d.id_proyecto || ''),
      id_usuario: rot.id_usuario,
      rubro: rubro,
      categoria: categoria,
      titulo: titulo,
      descripcion: String(d.descripcion || '').trim(),
      url: urlFinal,
      drive_file_id: driveFileId,
      subido_por: u.id_usuario,
      fecha: fechaHoyISO(),
      estatus_rev: esAdmin ? 'aprobado' : 'registrado',
      comentario_rev: ''
    });

    if (categoria === 'rubrica') {
      actualizar('Rotaciones', rot._fila, {
        rubrica_url: urlFinal,
        rubrica_drive_id: driveFileId
      });
    }

    const dest = esAdmin ? rot.id_usuario : 'coordinacion';
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'rotaciones',
      ref_id: rot.id_rotacion,
      destinatario: dest,
      titulo: 'Nueva evidencia de rotación (' + rubro + ')',
      mensaje: u.nombre + ' subió "' + titulo + '" en la rotación ' + rot.servicio + ' (' + rot.hospital + ').',
      prioridad: 'normal',
      id_autor: u.id_usuario
    });

    return {
      id_evidencia: idEv,
      url: urlFinal,
      drive_file_id: driveFileId,
      drive_folder_url: folderUrl,
      mensaje: 'Evidencia guardada correctamente.'
    };
  });
}

function eliminarEvidenciaRotacion(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  if (!d.id_evidencia) throw new Error('ID de evidencia requerido');
  return conBloqueo(() => {
    const hEv = hoja('Rotaciones_evidencias');
    if (!hEv) throw new Error('Hoja no encontrada: Rotaciones_evidencias');
    const ev = filas('Rotaciones_evidencias').find(e => e.id_evidencia === d.id_evidencia && !esEjemplo(e.id_evidencia));
    if (!ev) throw new Error('Evidencia no encontrada');
    if (!esAdmin && ev.id_usuario !== u.id_usuario && ev.subido_por !== u.id_usuario) {
      throw new Error('Sin permiso para eliminar esta evidencia');
    }
    if (ev.drive_file_id && typeof DriveApp !== 'undefined' && typeof DriveApp.getFileById === 'function') {
      try {
        DriveApp.getFileById(ev.drive_file_id).setTrashed(true);
      } catch (e) {
        // Ignorar si ya fue movido o eliminado
      }
    }
    hEv.deleteRow(ev._fila);
    return { mensaje: 'Evidencia eliminada correctamente.', id_evidencia: d.id_evidencia };
  });
}

function registrarCierreRotacion(d) {
  const a = admin(d.token);
  if (!d.id_rotacion) throw new Error('ID de rotación requerido');
  return conBloqueo(() => {
    const hRot = hoja('Rotaciones');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');
    asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
    materializarRotacionesOficialesSiVacio(hRot);
    const rot = filas('Rotaciones').find(r => r.id_rotacion === d.id_rotacion && !esEjemplo(r.id_rotacion));
    if (!rot) throw new Error('Rotación no encontrada');

    let evJsonStr = String(rot.evaluacion_json || '').trim();
    let calC1 = (rot.calif_cedula1 !== undefined && rot.calif_cedula1 !== '') ? rot.calif_cedula1 : '';
    let calC2 = (rot.calif_cedula2 !== undefined && rot.calif_cedula2 !== '') ? rot.calif_cedula2 : '';
    let evObj = null;
    if (d.evaluacion_json !== undefined && d.evaluacion_json !== null && d.evaluacion_json !== '') {
      if (typeof d.evaluacion_json === 'string') {
        try { evObj = JSON.parse(d.evaluacion_json); } catch (e) { evObj = null; }
      } else if (typeof d.evaluacion_json === 'object') {
        evObj = d.evaluacion_json;
      }
      if (evObj) {
        const proms = calcularPromediosEvaluacionRotacion(evObj);
        if (proms.c1 !== '') calC1 = proms.c1;
        if (proms.c2 !== '') calC2 = proms.c2;
        evJsonStr = JSON.stringify(evObj);
      }
    }
    if (d.calif_cedula1 !== undefined && d.calif_cedula1 !== '') calC1 = Math.round(Number(d.calif_cedula1) * 10) / 10;
    if (d.calif_cedula2 !== undefined && d.calif_cedula2 !== '') calC2 = Math.round(Number(d.calif_cedula2) * 10) / 10;

    let calVal = '';
    if (d.calificacion_final !== undefined && d.calificacion_final !== null && String(d.calificacion_final).trim() !== '') {
      const n = Number(d.calificacion_final);
      if (isNaN(n) || n < 0 || n > 10) throw new Error('La calificación final debe estar entre 0 y 10');
      calVal = Math.round(n * 10) / 10;
    } else if (evObj) {
      const proms = calcularPromediosEvaluacionRotacion(evObj);
      if (proms.final !== '') calVal = proms.final;
    }

    const confValidas = ['pendiente', 'conforme', 'con_observaciones'];
    const confRaw = String(d.conformidad_responsable || rot.conformidad_responsable || 'conforme').trim().toLowerCase();
    const conformidad = confValidas.includes(confRaw) ? confRaw : 'conforme';
    const notaConf = String(d.nota_conformidad || '').trim();
    const hoy = fechaHoyISO();

    const proy = filas('Proyectos').find(p => p.id_rotacion === rot.id_rotacion && !esEjemplo(p.id_proyecto));

    let rubUrl = String(d.rubrica_url || rot.rubrica_url || '').trim();
    let rubDriveId = String(rot.rubrica_drive_id || '').trim();
    let folderId = String(rot.drive_folder_id || '').trim();
    let folderUrl = String(rot.drive_folder_url || '').trim();

    if (d.rubrica_base64) {
      const partes = String(d.rubrica_base64).split(',');
      const b64 = partes.length > 1 ? partes[1] : partes[0];
      const mimeMatch = partes.length > 1 ? partes[0].match(/data:([^;]+);/) : null;
      const mime = d.rubrica_mime || (mimeMatch ? mimeMatch[1] : 'application/pdf');
      const sub = guardarArchivoEnCarpetaRotacion(rot, proy ? proy.titulo : '', 'Rubrica_Firmada', d.rubrica_nombre || ('Rubrica_' + rot.id_rotacion + '.pdf'), mime, b64);
      rubUrl = sub.url;
      rubDriveId = sub.fileId;
      folderId = sub.folderId || folderId;
      folderUrl = sub.folderUrl || folderUrl;

      asegurarHojaConEncabezados('Rotaciones_evidencias', COLUMNAS_EXTRA_ROT_EVID);
      agregarFilaPorEncabezado('Rotaciones_evidencias', {
        id_evidencia: ('REVID' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase()),
        id_rotacion: rot.id_rotacion,
        id_proyecto: proy ? proy.id_proyecto : '',
        id_usuario: rot.id_usuario,
        rubro: 'Rúbrica / Evaluación firmada',
        categoria: 'rubrica',
        titulo: d.rubrica_nombre || ('Rúbrica de evaluación · ' + rot.servicio),
        descripcion: notaConf,
        url: rubUrl,
        drive_file_id: rubDriveId,
        subido_por: a.id_usuario,
        fecha: hoy,
        estatus_rev: 'aprobado',
        comentario_rev: ''
      });
    }

    const estatusRot = d.marcar_completada === false ? (rot.estatus || 'en curso') : 'concluida';
    actualizar('Rotaciones', rot._fila, {
      calificacion_final: calVal,
      conformidad_responsable: conformidad,
      nota_conformidad: notaConf,
      rubrica_url: rubUrl,
      rubrica_drive_id: rubDriveId,
      drive_folder_id: folderId,
      drive_folder_url: folderUrl,
      fecha_cierre: hoy,
      estatus: estatusRot,
      evaluacion_json: evJsonStr,
      calif_cedula1: calC1,
      calif_cedula2: calC2
    });

    // Sincronización automática con Expediente (Evaluaciones_trimestrales) y Calificaciones Generales
    // Respetando las listas de validación estricta de Google Sheets:
    //  - Evaluaciones_trimestrales.periodo: junio | septiembre | noviembre | febrero
    //  - Evaluaciones_trimestrales.grado: R1 | R2 | R3
    //  - Calificaciones.actividad: clase | tarea | evaluación | rotación | guardia | tesis
    if (calVal !== '' && rot.id_usuario) {
      const refFecha = normalizarFechaISO(rot.fecha_fin) || hoy;
      const mesNum = Number(refFecha.slice(5, 7)) || 11;
      const periodoTrimValido = (mesNum >= 3 && mesNum <= 6) ? 'junio'
        : (mesNum >= 7 && mesNum <= 9) ? 'septiembre'
        : (mesNum >= 10 && mesNum <= 11) ? 'noviembre'
        : 'febrero';
      const uRot = filas('Usuarios').find(x => x.id_usuario === rot.id_usuario);
      const gradoValido = [rot.grado, uRot && uRot.grado, uRot && uRot.rol].find(g => ['R1', 'R2', 'R3'].includes(String(g || '').trim())) || '';

      const idEvalRot = 'EVROT-' + rot.id_rotacion;
      const temasRot = 'Rotación: ' + (rot.servicio || rot.id_rotacion) + ' (' + (rot.hospital || 'Sede') + ')' +
        (calC1 !== '' ? ' · Supervisión: ' + calC1 : '') +
        (calC2 !== '' ? ' · Desempeño: ' + calC2 : '');
      const hEvTrim = hoja('Evaluaciones_trimestrales');
      if (hEvTrim && gradoValido) {
        const evExist = filas('Evaluaciones_trimestrales').find(x => x.id_eval === idEvalRot);
        if (evExist) {
          actualizar('Evaluaciones_trimestrales', evExist._fila, {
            periodo: periodoTrimValido,
            grado: gradoValido,
            temas: temasRot,
            fecha_aplicacion: hoy,
            id_usuario: rot.id_usuario,
            resultado: calVal
          });
        } else {
          agregarFilaPorEncabezado('Evaluaciones_trimestrales', ['id_eval', 'periodo', 'grado', 'temas', 'fecha_aplicacion', 'id_usuario', 'resultado'], {
            id_eval: idEvalRot,
            periodo: periodoTrimValido,
            grado: gradoValido,
            temas: temasRot,
            fecha_aplicacion: hoy,
            id_usuario: rot.id_usuario,
            resultado: calVal
          });
        }
      }

      const hCalif = hoja('Calificaciones');
      if (hCalif) {
        const calExist = filas('Calificaciones').find(x =>
          ['rotación', 'rotacion'].includes(String(x.actividad || '').trim().toLowerCase()) &&
          x.id_referencia === rot.id_rotacion
        );
        if (calExist) {
          actualizar('Calificaciones', calExist._fila, {
            id_usuario: rot.id_usuario,
            periodo: rot.ciclo || calcularCicloResidencia(normalizarFechaISO(rot.fecha_inicio)),
            actividad: 'rotación',
            id_referencia: rot.id_rotacion,
            puntaje: calVal,
            peso: 1
          });
        } else {
          agregarFilaPorEncabezado('Calificaciones', ['id_calif', 'id_usuario', 'periodo', 'actividad', 'id_referencia', 'puntaje', 'peso'], {
            id_calif: 'KROT-' + rot.id_rotacion,
            id_usuario: rot.id_usuario,
            periodo: rot.ciclo || calcularCicloResidencia(normalizarFechaISO(rot.fecha_inicio)),
            actividad: 'rotación',
            id_referencia: rot.id_rotacion,
            puntaje: calVal,
            peso: 1
          });
        }
      }
    }

    const estProyValidos = ['por definir', 'en desarrollo', 'entregado', 'continuidad_pendiente'];
    const estP = estProyValidos.includes(String(d.estatus_proyecto || '').trim().toLowerCase())
      ? String(d.estatus_proyecto).trim().toLowerCase()
      : (proy ? (proy.estatus_proyecto || 'entregado') : 'entregado');
    const pendTxt = d.pendientes_proyecto !== undefined ? String(d.pendientes_proyecto || '').trim() : '';

    if (proy) {
      asegurarColumnasHoja('Proyectos', COLUMNAS_EXTRA_PROYECTOS);
      const updProy = {
        estatus_proyecto: estP,
        actualizado_en: hoy
      };
      if (d.pendientes_proyecto !== undefined) updProy.pendientes = pendTxt;
      if (d.avance_pct !== undefined && d.avance_pct !== '' && !isNaN(Number(d.avance_pct))) {
        updProy.avance_pct = Math.max(0, Math.min(100, Math.round(Number(d.avance_pct))));
      } else if (estP === 'entregado') {
        updProy.avance_pct = 100;
      }
      if (folderId && folderUrl) {
        updProy.drive_folder_id = folderId;
        updProy.drive_folder_url = folderUrl;
      }
      actualizar('Proyectos', proy._fila, updProy);
    } else if (pendTxt !== '' || d.estatus_proyecto) {
      asegurarHojaConEncabezados('Proyectos', [
        'id_proyecto', 'id_usuario', 'id_rotacion', 'tipo', 'titulo',
        'avance_pct', 'pendientes', 'entregables', 'observaciones'
      ].concat(COLUMNAS_EXTRA_PROYECTOS));
      agregarFilaPorEncabezado('Proyectos', {
        id_proyecto: 'PROY' + Date.now() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
        id_usuario: rot.id_usuario,
        id_rotacion: rot.id_rotacion,
        tipo: 'nuevo',
        titulo: 'Proyecto de rotación · ' + (rot.servicio || rot.id_rotacion),
        avance_pct: estP === 'entregado' ? 100 : (estP === 'continuidad_pendiente' ? 75 : 50),
        pendientes: pendTxt,
        entregables: '',
        observaciones: notaConf,
        servicio: String(rot.servicio || '').trim(),
        hospital: String(rot.hospital || '').trim(),
        estatus_proyecto: estP,
        proyecto_padre_id: '',
        drive_folder_id: folderId,
        drive_folder_url: folderUrl,
        fecha_definicion: hoy,
        actualizado_en: hoy
      });
    }

    if (rot.id_usuario) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'rotaciones',
        ref_id: rot.id_rotacion,
        destinatario: rot.id_usuario,
        titulo: 'Cierre y evaluación de rotación registrados: ' + rot.servicio,
        mensaje: a.nombre + ' registró el cierre de tu rotación en ' + rot.servicio + ' (' + rot.hospital + ')' +
          (calVal !== '' ? ' · Calificación: ' + calVal + '/10' : '') +
          ' · Conformidad del responsable: ' + (conformidad === 'conforme' ? 'Conforme' : conformidad === 'con_observaciones' ? 'Con observaciones' : 'Pendiente') + '.',
        prioridad: 'normal',
        id_autor: a.id_usuario
      });
    }

    return {
      id_rotacion: rot.id_rotacion,
      calificacion_final: calVal,
      calif_cedula1: calC1,
      calif_cedula2: calC2,
      conformidad_responsable: conformidad,
      rubrica_url: rubUrl,
      fecha_cierre: hoy,
      mensaje: 'Cierre, evaluación oficial y sincronización con Expediente y Calificaciones guardados correctamente.'
    };
  });
}

function guardarConfigParametro(param, valor, descripcion) {
  const hCfg = hoja('Config');
  if (!hCfg) return;
  const rows = filas('Config');
  const ex = rows.find(r => String(r.parametro || '').trim() === param);
  if (ex) {
    actualizar('Config', ex._fila, {
      valor: valor,
      descripcion: descripcion || ex.descripcion || '',
      estado: 'definido'
    });
  } else {
    agregarFilaPorEncabezado('Config', ['parametro', 'valor', 'descripcion', 'estado'], {
      parametro: param,
      valor: valor,
      descripcion: descripcion || '',
      estado: 'definido'
    });
  }
}

function obtenerMembreteOficio() {
  try {
    const hCfg = hoja('Config');
    if (!hCfg) return { url: '', drive_id: '', anio: '2026' };
    const rows = filas('Config');
    const getP = p => {
      const r = rows.find(x => String(x.parametro || '').trim() === p);
      return r ? String(r.valor || '').trim() : '';
    };
    const driveId = getP('membrete_oficio_drive_id');
    const url = getP('membrete_oficio_url') || (driveId ? 'https://lh3.googleusercontent.com/d/' + driveId + '=w1600' : '');
    const anio = getP('membrete_oficio_anio') || '2026';
    return { url: url, drive_id: driveId, anio: anio };
  } catch (e) {
    return { url: '', drive_id: '', anio: '2026' };
  }
}

function subirMembreteOficio(d) {
  const a = admin(d.token);
  return conBloqueo(() => {
    if (d.restaurar_default === true) {
      guardarConfigParametro('membrete_oficio_drive_id', '', 'ID de Drive de la hoja membretada institucional de oficios');
      guardarConfigParametro('membrete_oficio_url', '', 'URL directa de la hoja membretada institucional de oficios');
      guardarConfigParametro('membrete_oficio_anio', '2026', 'Etiqueta/año de la hoja membretada vigente');
      return {
        url: '',
        drive_id: '',
        anio: '2026',
        mensaje: 'Hoja membretada restaurada al formato oficial ISSSTE 2026 por defecto.'
      };
    }
    if (!d.archivo_base64) throw new Error('Selecciona una imagen (PNG o JPG) de la nueva hoja membretada');
    if (typeof DriveApp === 'undefined') {
      throw new Error('DriveApp no está disponible en este entorno.');
    }
    const partes = String(d.archivo_base64).split(',');
    const b64 = partes.length > 1 ? partes[1] : partes[0];
    const mimeMatch = partes.length > 1 ? partes[0].match(/data:([^;]+);/) : null;
    const mime = d.archivo_mime || (mimeMatch ? mimeMatch[1] : 'image/png');
    if (!/^image\//i.test(mime)) {
      throw new Error('Sube la hoja membretada en formato de imagen (PNG, JPG o WebP) para usarla como fondo de impresión.');
    }
    const raiz = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_ROTACIONES);
    const carpetaTpl = obtenerOCrearCarpetaDrive(raiz, 'Plantillas Institucionales');
    const anioLbl = String(d.anio_etiqueta || new Date().getFullYear()).trim().slice(0, 40);
    const nombreLimpio = ('Hoja_Membretada_' + anioLbl + '_' + String(d.archivo_nombre || 'membrete.png')).replace(/[\\/:*?"<>|]/g, '_');
    const bytes = Utilities.base64Decode(b64);
    const blob = Utilities.newBlob(bytes, mime, nombreLimpio);
    const archivo = carpetaTpl.createFile(blob);
    try {
      if (typeof archivo.setSharing === 'function') {
        archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      }
    } catch (e) {}
    const fileId = archivo.getId();
    const imgUrl = 'https://lh3.googleusercontent.com/d/' + fileId + '=w1600';
    guardarConfigParametro('membrete_oficio_drive_id', fileId, 'ID de Drive de la hoja membretada institucional de oficios');
    guardarConfigParametro('membrete_oficio_url', imgUrl, 'URL directa de la hoja membretada institucional de oficios');
    guardarConfigParametro('membrete_oficio_anio', anioLbl, 'Etiqueta/año de la hoja membretada vigente');
    return {
      url: imgUrl,
      drive_id: fileId,
      anio: anioLbl,
      actualizado_por: a.nombre,
      mensaje: 'Hoja membretada (' + anioLbl + ') actualizada correctamente para todos los oficios.'
    };
  });
}

function guardarEvaluacionResidenteRotacion(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  if (!d.id_rotacion) throw new Error('ID de rotación requerido');

  return conBloqueo(() => {
    const hRot = hoja('Rotaciones');
    if (!hRot) throw new Error('Hoja no encontrada: Rotaciones');
    asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
    materializarRotacionesOficialesSiVacio(hRot);
    const rot = filas('Rotaciones').find(r => r.id_rotacion === d.id_rotacion && !esEjemplo(r.id_rotacion));
    if (!rot) throw new Error('Rotación no encontrada');
    if (!esAdmin && rot.id_usuario !== u.id_usuario) {
      throw new Error('Solo el residente asignado a esta rotación puede evaluarla');
    }

    const tieneEvalServicio = (rot.calificacion_final !== undefined && rot.calificacion_final !== null && String(rot.calificacion_final).trim() !== '') ||
      Boolean(normalizarFechaISO(rot.fecha_cierre)) ||
      ['completada', 'concluida'].includes(String(rot.estatus || '').trim().toLowerCase());
    if (!tieneEvalServicio && !esAdmin) {
      throw new Error('La evaluación de la rotación por el residente se habilita una vez registrada la evaluación del responsable del servicio.');
    }

    const criteriosKeys = ['aprendizaje', 'acompanamiento', 'ambiente', 'proyecto', 'organizacion'];
    const crits = {};
    const vals = [];
    const srcCrits = (d.criterios && typeof d.criterios === 'object') ? d.criterios : {};
    criteriosKeys.forEach(k => {
      const n = Number(srcCrits[k]);
      if (!isNaN(n) && n >= 1 && n <= 5) {
        crits[k] = Math.round(n);
        vals.push(crits[k]);
      }
    });
    if (!vals.length) throw new Error('Califica al menos un criterio objetivo (escala 1 a 5)');
    const prom = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;

    const recsValidas = ['si_mantener', 'mantener_con_mejoras', 'no_recomendar'];
    const recRaw = String(d.recomienda || 'si_mantener').trim().toLowerCase();
    const recomienda = recsValidas.includes(recRaw) ? recRaw : 'si_mantener';

    const hoy = fechaHoyISO();
    const payloadObj = {
      criterios: crits,
      promedio: prom,
      recomienda: recomienda,
      lo_mejor: String(d.lo_mejor || '').trim(),
      por_mejorar: String(d.por_mejorar || '').trim(),
      fecha: hoy,
      evaluador: u.nombre
    };

    actualizar('Rotaciones', rot._fila, {
      eval_residente_json: JSON.stringify(payloadObj),
      eval_residente_calif: prom,
      eval_residente_recomienda: recomienda
    });

    const lblRec = recomienda === 'si_mantener'
      ? 'Sí, mantener rotación'
      : (recomienda === 'mantener_con_mejoras' ? 'Mantener con mejoras' : 'No recomendar / Reevaluar sede');
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'rotaciones',
      ref_id: rot.id_rotacion,
      destinatario: 'coordinacion',
      titulo: (recomienda === 'no_recomendar' ? '⚠️ Alerta de sede: ' : 'Evaluación de rotación enviada: ') + rot.servicio,
      mensaje: u.nombre + ' evaluó su rotación en ' + rot.servicio + ' (' + rot.hospital + ') · Promedio: ' + prom + '/5 · Dictamen: ' + lblRec +
        (payloadObj.por_mejorar ? ' · Áreas de mejora: ' + payloadObj.por_mejorar : ''),
      prioridad: recomienda === 'no_recomendar' ? 'urgente' : 'normal',
      id_autor: u.id_usuario
    });

    return {
      id_rotacion: rot.id_rotacion,
      eval_residente_calif: prom,
      eval_residente_recomienda: recomienda,
      mensaje: 'Gracias. Tu evaluación de la rotación se guardó y fue notificada a la coordinación.'
    };
  });
}

function evaluarConflictosClase(cfg) {
  const bloqueos = [];
  const advertencias = [];
  const usuarios = cfg.usuarios || [];
  const solicitudes = cfg.solicitudes || [];
  const rotaciones = cfg.rotaciones || [];
  const vacaciones = cfg.vacacionesOficiales || [];
  const fecha = cfg.fecha && /^\d{4}-\d{2}-\d{2}$/.test(cfg.fecha) ? cfg.fecha : '';
  const mesProy = cfg.mes_proyectado || (fecha ? fecha.slice(0, 7) : '');
  const mesLim = cfg.mes_limite_unidad || mesProy;
  const esMat = String(cfg.modalidad || 'vespertina').trim().toLowerCase() === 'matutina';
  const idExp = cfg.id_expone || '';
  const idRev = esMat ? '' : (cfg.id_revisor || '');
  const grado = String(cfg.grado || '').trim();
  const findU = id => usuarios.find(u => u.id_usuario === id);
  const expU = idExp ? findU(idExp) : null;
  const revU = idRev ? findU(idRev) : null;
  const nomExp = expU ? expU.nombre : idExp;
  const nomRev = revU ? revU.nombre : idRev;

  const rangoSolapa = (a1, a2, b1, b2) => Boolean(a1 && a2 && b1 && b2 && a1 <= b2 && a2 >= b1);

  if (fecha) {
    if (idExp) {
      solicitudes.forEach(s => {
        if (s.id_usuario !== idExp) return;
        const fi = normalizarFechaISO(s.fecha_inicio), ff = normalizarFechaISO(s.fecha_fin);
        if (!fi || !ff || fecha < fi || fecha > ff) return;
        const est = String(s.estatus || '').trim().toLowerCase();
        if (est === 'aprobada') {
          bloqueos.push('Candado de permiso/vacaciones: ' + nomExp + ' tiene ' + s.tipo + ' aprobada (' + fi + ' al ' + ff + ')');
        } else if (est === 'pendiente') {
          advertencias.push('Aviso: ' + nomExp + ' tiene solicitud pendiente de ' + s.tipo + ' (' + fi + ' al ' + ff + ')');
        }
      });
      vacaciones.forEach(v => {
        if (v.id_usuario !== idExp) return;
        if (fecha >= v.fecha_inicio && fecha <= v.fecha_fin) {
          bloqueos.push('Candado vacacional: ' + nomExp + ' tiene periodo vacacional oficial (' + v.fecha_inicio + ' al ' + v.fecha_fin + ')');
        }
      });
      rotaciones.forEach(r => {
        if (r.id_usuario !== idExp) return;
        if (fecha >= r.fecha_inicio && fecha <= r.fecha_fin) {
          const etqTipo = r.tipo === 'internacional' ? 'rotación internacional' : 'rotación externa';
          if (rotacionActivaCandado(r)) {
            bloqueos.push('Candado de ' + etqTipo + ': ' + nomExp + ' rota fuera de sede en ' + r.hospital + ' (' + r.fecha_inicio + ' al ' + r.fecha_fin + ')');
          } else if (rotacionEnTramite(r)) {
            advertencias.push('Aviso (' + etqTipo + ' en trámite · ' + r.estatus_gestion + '): ' + nomExp + ' solicitó rotar en ' + r.hospital + ' (' + r.fecha_inicio + ' al ' + r.fecha_fin + ')');
          }
        }
      });
    }
    if (idRev) {
      solicitudes.forEach(s => {
        if (s.id_usuario !== idRev || String(s.estatus || '').trim().toLowerCase() !== 'aprobada') return;
        const fi = normalizarFechaISO(s.fecha_inicio), ff = normalizarFechaISO(s.fecha_fin);
        if (fi && ff && fecha >= fi && fecha <= ff) {
          advertencias.push('Aviso asesor: ' + nomRev + ' tiene ' + s.tipo + ' aprobada en la fecha de la clase');
        }
      });
      vacaciones.forEach(v => {
        if (v.id_usuario === idRev && fecha >= v.fecha_inicio && fecha <= v.fecha_fin) {
          advertencias.push('Aviso asesor: ' + nomRev + ' tiene periodo vacacional oficial (' + v.fecha_inicio + ' al ' + v.fecha_fin + ')');
        }
      });
      rotaciones.forEach(r => {
        if (r.id_usuario === idRev && (rotacionActivaCandado(r) || rotacionEnTramite(r)) && fecha >= r.fecha_inicio && fecha <= r.fecha_fin) {
          const etqTipo = r.tipo === 'internacional' ? 'rotación internacional' : 'rotación externa';
          advertencias.push('Aviso asesor: ' + nomRev + ' está en ' + etqTipo + (rotacionEnTramite(r) ? ' (en trámite)' : '') + ' en ' + r.hospital + ' (' + r.fecha_inicio + ' al ' + r.fecha_fin + ')');
        }
      });
    }
    if (['R2', 'R3'].includes(grado)) {
      usuarios.filter(u => String(u.estado || '').trim().toLowerCase() === 'activo' && u.rol === grado && u.id_usuario !== idExp).forEach(peer => {
        const ext = rotaciones.find(r => r.id_usuario === peer.id_usuario && rotacionActivaCandado(r) && fecha >= r.fecha_inicio && fecha <= r.fecha_fin);
        const vac = vacaciones.find(v => v.id_usuario === peer.id_usuario && fecha >= v.fecha_inicio && fecha <= v.fecha_fin);
        const sol = solicitudes.find(s => s.id_usuario === peer.id_usuario && String(s.estatus || '').trim().toLowerCase() === 'aprobada' && fecha >= normalizarFechaISO(s.fecha_inicio) && fecha <= normalizarFechaISO(s.fecha_fin));
        if (ext) advertencias.push('Disponibilidad ' + grado + ': ' + peer.nombre + ' fuera de sede (' + (ext.tipo === 'internacional' ? 'rotación internacional' : 'rotación externa') + ' en ' + ext.hospital + ')');
        else if (vac) advertencias.push('Disponibilidad ' + grado + ': ' + peer.nombre + ' en vacaciones oficiales (' + vac.fecha_inicio + ' al ' + vac.fecha_fin + ')');
        else if (sol) advertencias.push('Disponibilidad ' + grado + ': ' + peer.nombre + ' tiene ' + sol.tipo + ' aprobada');
      });
    }
  } else if (mesProy) {
    const mIni = mesProy + '-01';
    const mFin = ultimoDiaMesISO(mesProy);
    if (idExp) {
      rotaciones.forEach(r => {
        if (r.id_usuario !== idExp) return;
        if (r.fecha_inicio <= mIni && r.fecha_fin >= mFin) {
          const etqTipo = r.tipo === 'internacional' ? 'rotación internacional' : 'rotación externa';
          if (rotacionActivaCandado(r)) {
            bloqueos.push('Candado de ' + etqTipo + ': ' + nomExp + ' rota fuera de sede todo ' + mesProy + ' en ' + r.hospital);
          } else if (rotacionEnTramite(r)) {
            advertencias.push('Aviso (' + etqTipo + ' en trámite): ' + nomExp + ' solicitó rotar todo ' + mesProy + ' en ' + r.hospital);
          }
        }
      });
      vacaciones.forEach(v => {
        if (v.id_usuario === idExp && rangoSolapa(v.fecha_inicio, v.fecha_fin, mIni, mFin)) {
          advertencias.push('Aviso vacacional: ' + nomExp + ' tiene vacaciones en ' + mesProy + ' (' + v.fecha_inicio + ' al ' + v.fecha_fin + ')');
        }
      });
      solicitudes.forEach(s => {
        if (s.id_usuario === idExp && String(s.estatus || '').trim().toLowerCase() === 'aprobada' && rangoSolapa(normalizarFechaISO(s.fecha_inicio), normalizarFechaISO(s.fecha_fin), mIni, mFin)) {
          advertencias.push('Aviso permiso: ' + nomExp + ' tiene ' + s.tipo + ' aprobada en ' + mesProy);
        }
      });
    }
    if (['R2', 'R3'].includes(grado)) {
      usuarios.filter(u => String(u.estado || '').trim().toLowerCase() === 'activo' && u.rol === grado && u.id_usuario !== idExp).forEach(peer => {
        const ext = rotaciones.find(r => r.id_usuario === peer.id_usuario && rotacionActivaCandado(r) && rangoSolapa(r.fecha_inicio, r.fecha_fin, mIni, mFin));
        if (ext) advertencias.push('Disponibilidad ' + grado + ': ' + peer.nombre + ' en ' + (ext.tipo === 'internacional' ? 'rotación internacional' : 'rotación externa') + ' (' + ext.hospital + ') durante ' + mesProy);
      });
    }
  }

  if (mesLim) {
    const limDia = ultimoDiaMesISO(mesLim);
    if ((fecha && limDia && fecha > limDia) || (!fecha && mesProy && cfg.mes_limite_unidad && mesProy > cfg.mes_limite_unidad)) {
      advertencias.push('Desfase de Unidad Didáctica: supera el mes límite proyectado (' + mesLim + ')');
    }
  }

  return { bloqueos: bloqueos, advertencias: advertencias };
}

function siguienteFechaSlot(fechasOrdenadas) {
  const limpias = (fechasOrdenadas || []).map(normalizarFechaISO).filter(f => /^\d{4}-\d{2}-\d{2}$/.test(f));
  if (!limpias.length) {
    return restarDiasISO(fechaHoyISO(), -7);
  }
  const parse = s => {
    const p = s.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  };
  let diff = 7;
  if (limpias.length >= 2) {
    const dPrev = parse(limpias[limpias.length - 2]);
    const dLast = parse(limpias[limpias.length - 1]);
    const rawDiff = Math.round((dLast.getTime() - dPrev.getTime()) / 86400000);
    if (rawDiff >= 1 && rawDiff <= 14) diff = rawDiff;
  }
  const nextDt = parse(limpias[limpias.length - 1]);
  nextDt.setDate(nextDt.getDate() + diff);
  const dow = nextDt.getDay();
  if (dow === 6) nextDt.setDate(nextDt.getDate() + 2);
  else if (dow === 0) nextDt.setDate(nextDt.getDate() + 1);
  return nextDt.getFullYear() + '-' + ('0' + (nextDt.getMonth() + 1)).slice(-2) + '-' + ('0' + nextDt.getDate()).slice(-2);
}

function puedeEvaluarClase(actor, clase, rolExpone) {
  if (!actor || !clase) return false;
  const idActor = actor.id_usuario || actor.id;
  if (idActor && clase.id_expone && idActor === clase.id_expone) return false;
  if (ADMIN_ROLES.includes(actor.rol)) return true;
  if (idActor && clase.id_revisor && idActor === clase.id_revisor) return true;
  const rActor = JERARQUIA_ROL[actor.rol];
  const rExp = JERARQUIA_ROL[rolExpone || clase.rol_expone];
  if (typeof rActor === 'number' && typeof rExp === 'number' && rActor > rExp) return true;
  return false;
}

function guardarClase(d) {
  const a = admin(d.token);
  if (!d.tema || !String(d.tema).trim()) throw new Error('El tema de la clase es obligatorio');
  return conBloqueo(() => {
    const hClases = hoja('Clases');
    const h = asegurarColumnasHoja('Clases', COLUMNAS_EXTRA_CLASES);
    const modalidadVal = String(d.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina';
    const esMatutina = modalidadVal === 'matutina';
    const existing = d.id_clase ? filas('Clases').find(x => x.id_clase === d.id_clase) : null;
    if (d.id_clase && !existing) throw new Error('Clase no encontrada');

    const rawF = d.fecha !== undefined ? d.fecha : '';
    const fCand = normalizarFechaISO(rawF);
    let fechaNorm = '';
    let mesFromFecha = '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(fCand)) {
      fechaNorm = fCand;
    } else if (String(rawF || '').trim()) {
      mesFromFecha = normalizarMesProyectado(rawF, d.ciclo || (existing && existing.ciclo));
      if (!mesFromFecha && !/^(por definir|pendiente|sin fecha|anual|s\/f)$/i.test(String(rawF).trim()) && !/marzo.*febrero/i.test(String(rawF))) {
        throw new Error('Fecha o mes proyectado no válido');
      }
    }

    const mesProy = d.mes_proyectado !== undefined
      ? (normalizarMesProyectado(d.mes_proyectado, d.ciclo || (existing && existing.ciclo)) || (fechaNorm ? fechaNorm.slice(0, 7) : ''))
      : (existing
        ? (normalizarMesProyectado(existing.mes_proyectado, existing.ciclo) || (fechaNorm ? fechaNorm.slice(0, 7) : ''))
        : (mesFromFecha || (fechaNorm ? fechaNorm.slice(0, 7) : '')));

    const cicloVal = fechaNorm
      ? calcularCicloResidencia(fechaNorm)
      : (mesProy ? calcularCicloResidencia(mesProy + '-01') : (String(d.ciclo || (existing && existing.ciclo) || '').trim() || calcularCicloResidencia(fechaHoyISO())));
    const trimVal = String(d.trimestre || '').trim() || calcularTrimestreResidencia(fechaNorm || mesProy);
    const mesLimVal = d.mes_limite_unidad !== undefined
      ? normalizarMesProyectado(d.mes_limite_unidad, cicloVal)
      : (existing ? normalizarMesProyectado(existing.mes_limite_unidad, cicloVal) : mesProy);
    const horaVal = String(d.hora || (esMatutina ? '08:00' : '13:00')).trim();
    const bloqueVal = d.bloque !== undefined ? String(d.bloque || '').trim() : (existing ? String(existing.bloque || '') : '');
    const coordVal = d.coordinador !== undefined ? String(d.coordinador || '').trim() : (existing ? String(existing.coordinador || '') : '');
    const durVal = d.duracion_estimada !== undefined ? String(d.duracion_estimada || '').trim() : (existing ? String(existing.duracion_estimada || '1 semana') : '1 semana');

    const expFinal = d.id_expone !== undefined ? d.id_expone : (existing ? existing.id_expone : '');
    const revFinal = esMatutina ? '' : (d.id_revisor !== undefined ? d.id_revisor : (existing ? existing.id_revisor : ''));
    const gradoFinal = d.grado || (existing ? existing.grado : 'R1');

    const usuarios = filas('Usuarios');
    const solicitudes = filas('Solicitudes').filter(s => !esEjemplo(s.id_solicitud));
    const rotaciones = obtenerRotacionesEfectivas(usuarios);
    const vacaciones = obtenerVacacionesOficialesEfectivas(usuarios);
    const conf = evaluarConflictosClase({
      id_clase_ignorar: existing ? existing.id_clase : '',
      id_expone: expFinal,
      id_revisor: revFinal,
      modalidad: modalidadVal,
      grado: gradoFinal,
      fecha: fechaNorm,
      mes_proyectado: mesProy,
      mes_limite_unidad: mesLimVal,
      usuarios: usuarios,
      solicitudes: solicitudes,
      rotaciones: rotaciones,
      vacacionesOficiales: vacaciones
    });

    if (conf.bloqueos.length > 0 && !d.forzar_conflicto) {
      throw new Error(conf.bloqueos.join(' | ') + ' — Selecciona otra fecha/ponente o marca la autorización de excepción de coordinación.');
    }

    if (existing) {
      const fechaAnt = normalizarFechaISO(existing.fecha);
      const fechaAntExact = /^\d{4}-\d{2}-\d{2}$/.test(fechaAnt) ? fechaAnt : '';
      const campos = {
        tema: d.tema,
        grado: gradoFinal,
        modalidad: modalidadVal,
        ciclo: cicloVal,
        fecha: fechaNorm,
        hora: horaVal || existing.hora,
        id_expone: expFinal,
        id_revisor: revFinal,
        bloque: bloqueVal,
        mes_proyectado: mesProy,
        mes_limite_unidad: mesLimVal,
        trimestre: trimVal,
        coordinador: coordVal,
        duracion_estimada: durVal,
        observaciones: d.observaciones !== undefined ? d.observaciones : existing.observaciones
      };
      if (d.estatus !== undefined && String(d.estatus).trim() !== '') {
        const estNorm = String(d.estatus).trim().toLowerCase();
        if (!ESTATUS_CLASE_VALIDOS.includes(estNorm)) {
          throw new Error('Estatus de clase no válido: ' + d.estatus);
        }
        campos.estatus = estNorm;
      }
      actualizar('Clases', existing._fila, campos);

      const fechaCambio = Boolean(fechaAntExact !== fechaNorm);
      const destCls = [expFinal, revFinal].filter((v, i, arr) => v && v !== a.id_usuario && arr.indexOf(v) === i);
      if (fechaCambio && d.notificar_general) destCls.push('residentes');
      if (conf.bloqueos.length > 0 && d.forzar_conflicto) {
        registrarAvisoSistema({
          tipo: 'sistema',
          modulo: 'clases',
          ref_id: existing.id_clase,
          destinatario: [expFinal, 'coordinacion'].filter(Boolean),
          titulo: 'Excepción autorizada en programación: ' + d.tema,
          mensaje: a.nombre + ' autorizó excepción para "' + d.tema + '" (' + (fechaNorm || mesProy || 'por definir') + '): ' + conf.bloqueos.join(' · '),
          prioridad: 'urgente',
          id_autor: a.id_usuario
        });
      } else if (destCls.length) {
        registrarAvisoSistema({
          tipo: 'sistema',
          modulo: 'clases',
          ref_id: existing.id_clase,
          destinatario: destCls,
          titulo: fechaCambio ? ('Fecha de clase reprogramada: ' + d.tema) : ('Clase actualizada: ' + d.tema),
          mensaje: fechaCambio
            ? (a.nombre + ' actualizó la fecha de "' + d.tema + '" de ' + (fechaAntExact || 'por definir') + ' a ' + (fechaNorm || ('proyectada ' + mesProy)) + ' (' + horaVal + ').')
            : (a.nombre + ' actualizó la programación de "' + d.tema + '" para ' + (fechaNorm || mesProy || 'por definir') + ' (' + horaVal + ')' + (campos.estatus ? ' · Estatus: ' + campos.estatus.toUpperCase() : '') + '.'),
          prioridad: fechaCambio ? 'urgente' : 'normal',
          id_autor: a.id_usuario
        });
      }
      return 'Clase actualizada con éxito.' + (conf.advertencias.length ? ' (Advertencias: ' + conf.advertencias.join(' · ') + ')' : '');
    } else {
      const movidas = [];
      if (d.insertar_y_recorrer && fechaNorm) {
        const existentes = filas('Clases').filter(x => !esEjemplo(x.id_clase));
        const aRecorrer = existentes
          .filter(x => {
            const modX = String(x.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina';
            const fX = normalizarFechaISO(x.fecha);
            const estX = String(x.estatus || '').trim().toLowerCase();
            return !ESTATUS_FINALES_CLASE.includes(estX) &&
              modX === modalidadVal &&
              /^\d{4}-\d{2}-\d{2}$/.test(fX) &&
              calcularCicloResidencia(fX) === cicloVal &&
              fX >= fechaNorm;
          })
          .sort((x, y) => {
            const fx = normalizarFechaISO(x.fecha), fy = normalizarFechaISO(y.fecha);
            if (fx !== fy) return fx < fy ? -1 : 1;
            const hx = String(x.hora || ''), hy = String(y.hora || '');
            if (hx !== hy) return hx < hy ? -1 : 1;
            return ((Number(x.orden) || 999999) - (Number(y.orden) || 999999));
          });

        if (aRecorrer.length) {
          const fechasOrig = aRecorrer.map(x => normalizarFechaISO(x.fecha));
          const nuevaUltima = siguienteFechaSlot(fechasOrig);
          const usuariosMap = {};
          usuarios.forEach(u => { usuariosMap[u.id_usuario] = u; });

          aRecorrer.forEach((cls, i) => {
            const fAnt = normalizarFechaISO(cls.fecha);
            const fNew = (i < aRecorrer.length - 1) ? fechasOrig[i + 1] : nuevaUltima;
            const hNew = (i < aRecorrer.length - 1) ? (aRecorrer[i + 1].hora || cls.hora) : cls.hora;
            const cNew = calcularCicloResidencia(fNew);
            actualizar('Clases', cls._fila, { fecha: fNew, hora: hNew, ciclo: cNew });
            if (fAnt !== fNew) {
              movidas.push({
                id_clase: cls.id_clase,
                tema: cls.tema,
                fecha_anterior: fAnt,
                fecha_nueva: fNew,
                id_expone: cls.id_expone,
                id_revisor: cls.id_revisor,
                nombre_expone: usuariosMap[cls.id_expone] ? usuariosMap[cls.id_expone].nombre : ''
              });
            }
          });
        }
      }

      const newId = 'C' + Date.now();
      const estInicial = (d.estatus && ESTATUS_CLASE_VALIDOS.includes(String(d.estatus).trim().toLowerCase()))
        ? String(d.estatus).trim().toLowerCase()
        : 'programada';
      const objNuevo = {
        id_clase: newId,
        bloque: bloqueVal,
        tema: d.tema,
        grado: gradoFinal,
        ciclo: cicloVal,
        trimestre: trimVal,
        mes_proyectado: mesProy,
        mes_limite_unidad: mesLimVal,
        fecha: fechaNorm,
        hora: horaVal,
        modalidad: modalidadVal,
        id_expone: expFinal,
        id_revisor: revFinal,
        estatus: estInicial,
        impartida: '',
        duracion_estimada: durVal,
        orden: (d.orden !== undefined && d.orden !== '') ? Number(d.orden) : '',
        intentos_usados: 0,
        id_cambio: '',
        observaciones: d.observaciones || '',
        coordinador: coordVal
      };
      hClases.appendRow(h.map(col => objNuevo[col] !== undefined ? objNuevo[col] : ''));

      if (conf.bloqueos.length > 0 && d.forzar_conflicto) {
        registrarAvisoSistema({
          tipo: 'sistema',
          modulo: 'clases',
          ref_id: newId,
          destinatario: [expFinal, 'coordinacion'].filter(Boolean),
          titulo: 'Excepción autorizada en programación: ' + d.tema,
          mensaje: a.nombre + ' programó "' + d.tema + '" con excepción: ' + conf.bloqueos.join(' · '),
          prioridad: 'urgente',
          id_autor: a.id_usuario
        });
      }

      const destCls = [expFinal, revFinal].filter((v, i, arr) => v && v !== a.id_usuario && arr.indexOf(v) === i);
      if (d.notificar_general) destCls.push('residentes');
      if (destCls.length) {
        registrarAvisoSistema({
          tipo: 'sistema',
          modulo: 'clases',
          ref_id: newId,
          destinatario: destCls,
          titulo: 'Nueva clase asignada: ' + d.tema,
          mensaje: a.nombre + ' programó la clase "' + d.tema + '" (' + gradoFinal + ', ' + (esMatutina ? 'Matutina' : 'Vespertina') + ') para ' + (fechaNorm ? (fechaNorm + ' a las ' + horaVal) : ('proyectada ' + (mesProy || 'por definir'))) + (bloqueVal ? ' · Unidad: ' + bloqueVal : '') + '.',
          prioridad: 'normal',
          id_autor: a.id_usuario
        });
      }

      if (movidas.length) {
        const destMov = [];
        movidas.forEach(m => {
          if (m.id_expone) destMov.push(m.id_expone);
          if (m.id_revisor) destMov.push(m.id_revisor);
        });
        destMov.push('residentes');
        const lineas = movidas.slice(0, 25).map(m => '• ' + m.tema + (m.nombre_expone ? ' (' + m.nombre_expone + ')' : '') + ': ' + m.fecha_anterior + ' → ' + m.fecha_nueva).join('\n');
        const extraTxt = movidas.length > 25 ? ('\n… y ' + (movidas.length - 25) + ' clase(s) más.') : '';
        registrarAvisoSistema({
          tipo: 'sistema',
          modulo: 'clases',
          ref_id: '',
          destinatario: destMov,
          titulo: 'Reprogramación de ' + movidas.length + ' clase(s) por nueva sesión',
          mensaje: a.nombre + ' insertó "' + d.tema + '" el ' + fechaNorm + ' y recorrió las fechas siguientes:\n' + lineas + extraTxt,
          prioridad: 'urgente',
          id_autor: a.id_usuario
        });
        return 'Clase programada y se recorrieron ' + movidas.length + ' clase(s) siguiente(s) con sus avisos.';
      }
      return 'Clase programada con éxito.' + (conf.advertencias.length ? ' (Advertencias: ' + conf.advertencias.join(' · ') + ')' : '');
    }
  });
}

function eliminarClase(d) {
  admin(d.token);
  if (!d.id_clase) throw new Error('ID de clase requerido');
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    hoja('Clases').deleteRow(c._fila);
    return 'Clase eliminada con éxito.';
  });
}

function eliminarClasesMasivo(d) {
  admin(d.token);
  const ids = Array.isArray(d.ids_clases) ? d.ids_clases.map(x => String(x || '').trim()).filter(Boolean) : [];
  if (!ids.length) throw new Error('Selecciona al menos una clase para eliminar');
  return conBloqueo(() => {
    const setIds = {};
    ids.forEach(id => { setIds[id] = true; });
    const aBorrar = filas('Clases')
      .filter(x => setIds[x.id_clase])
      .sort((a, b) => b._fila - a._fila);
    const hClases = hoja('Clases');
    aBorrar.forEach(c => hClases.deleteRow(c._fila));
    return { mensaje: aBorrar.length + ' clase(s) eliminada(s) del programa.', eliminadas: aBorrar.length };
  });
}

function cargarTemarioMasivo(d) {
  const a = admin(d.token);
  const lista = Array.isArray(d.clases) ? d.clases : [];
  if (!lista.length) throw new Error('No se recibieron clases para cargar.');
  return conBloqueo(() => {
    const hClases = hoja('Clases');
    const h = asegurarColumnasHoja('Clases', COLUMNAS_EXTRA_CLASES);
    const usuarios = filas('Usuarios');

    if ((d.reemplazar_pendientes_ciclo || d.reemplazar_todas_ciclo) && d.ciclo_objetivo) {
      const cicloObj = String(d.ciclo_objetivo).trim();
      const modObj = d.modalidad_objetivo ? String(d.modalidad_objetivo).trim().toLowerCase() : '';
      const gradosObj = Array.isArray(d.grados_objetivo) && d.grados_objetivo.length
        ? d.grados_objetivo.map(g => String(g).trim().toUpperCase())
        : null;
      const incluirFinales = Boolean(d.reemplazar_todas_ciclo);
      const aBorrar = filas('Clases')
        .filter(x => {
          if (esEjemplo(x.id_clase)) return false;
          const est = String(x.estatus || '').trim().toLowerCase();
          if (!incluirFinales && ESTATUS_FINALES_CLASE.includes(est)) return false;
          const fCand = normalizarFechaISO(x.fecha);
          const fX = /^\d{4}-\d{2}-\d{2}$/.test(fCand) ? fCand : '';
          const mX = normalizarMesProyectado(x.mes_proyectado || (!fX ? x.fecha : ''), x.ciclo || cicloObj);
          const cX = fX ? calcularCicloResidencia(fX) : (mX ? calcularCicloResidencia(mX + '-01') : String(x.ciclo || '').trim());
          const modX = String(x.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina';
          const gX = String(x.grado || '').trim().toUpperCase();
          return cX === cicloObj && (!modObj || modX === modObj) && (!gradosObj || gradosObj.indexOf(gX) !== -1);
        })
        .sort((x, y) => y._fila - x._fila);
      aBorrar.forEach(c => hClases.deleteRow(c._fila));
    }

    const nowBase = Date.now();
    const rowsMatrix = [];
    const creadas = [];
    const ciclosSet = {};
    const destSet = [];
    const porGrado = {};

    lista.forEach((item, idx) => {
      const tema = String(item.tema || '').trim();
      if (!tema) {
        throw new Error('Fila ' + (idx + 1) + ' inválida: se requiere el nombre del tema.');
      }
      const rawF = item.fecha !== undefined && item.fecha !== null ? String(item.fecha).trim() : '';
      const fCand = normalizarFechaISO(item.fecha);
      const fecha = /^\d{4}-\d{2}-\d{2}$/.test(fCand) ? fCand : '';
      const cicloHint = String(item.ciclo || d.ciclo_objetivo || calcularCicloResidencia(fechaHoyISO())).trim();
      const mesProy = normalizarMesProyectado(item.mes_proyectado || (!fecha ? rawF : ''), cicloHint) || (fecha ? fecha.slice(0, 7) : '');
      const modRaw = String(item.modalidad || 'vespertina').trim().toLowerCase();
      const modalidad = modRaw.indexOf('mat') === 0 ? 'matutina' : 'vespertina';
      const hora = String(item.hora || (modalidad === 'matutina' ? '08:00' : '13:00')).trim();

      let ponenteTxt = String(item.ponente || '').trim();
      let gradoFromPon = '';
      if (/^(R1|R2|R3|TODOS)$/i.test(ponenteTxt)) {
        gradoFromPon = ponenteTxt.toUpperCase() === 'TODOS' ? 'Todos' : ponenteTxt.toUpperCase();
        ponenteTxt = '';
      }
      const idExp = resolverUsuarioTexto(item.id_expone || ponenteTxt, usuarios);
      const rawAsesor = String(item.asesor || item.revisor || '').trim();
      const idRev = modalidad === 'matutina' ? '' : resolverUsuarioTexto(item.id_revisor || rawAsesor, usuarios);
      const coordTxt = String(item.coordinador || (!idRev && rawAsesor ? rawAsesor : '')).trim();
      const expUsr = usuarios.find(u => u.id_usuario === idExp);
      const gradoRaw = String(item.grado || gradoFromPon || (expUsr && RESIDENTE_ROLES.includes(expUsr.rol) ? expUsr.rol : 'R1')).trim().toUpperCase();
      const grado = ['R1', 'R2', 'R3'].includes(gradoRaw) ? gradoRaw : (gradoRaw === 'TODOS' ? 'Todos' : 'R1');
      const bloque = String(item.bloque || '').trim();
      const ciclo = fecha ? calcularCicloResidencia(fecha) : (mesProy ? calcularCicloResidencia(mesProy + '-01') : cicloHint);
      const mesLim = normalizarMesProyectado(item.mes_limite_unidad, ciclo) || mesProy;
      const trimestre = String(item.trimestre || '').trim() || calcularTrimestreResidencia(fecha || mesProy);
      const durEst = String(item.duracion_estimada || '1 semana').trim();
      const orden = (item.orden !== undefined && item.orden !== '' && !isNaN(Number(item.orden))) ? Number(item.orden) : (idx + 1);
      const obs = String(item.observaciones || '').trim();
      const estRaw = String(item.estatus || 'programada').trim().toLowerCase();
      const estatus = ESTATUS_CLASE_VALIDOS.includes(estRaw) ? estRaw : 'programada';
      const newId = 'C' + nowBase + '_' + idx;

      const obj = {
        id_clase: newId,
        tema: tema,
        grado: grado,
        fecha: fecha,
        hora: hora,
        id_expone: idExp,
        id_revisor: idRev,
        estatus: estatus,
        intentos_usados: 0,
        id_cambio: '',
        observaciones: obs,
        modalidad: modalidad,
        ciclo: ciclo,
        bloque: bloque,
        orden: orden,
        impartida: '',
        mes_proyectado: mesProy,
        mes_limite_unidad: mesLim,
        trimestre: trimestre,
        duracion_estimada: durEst,
        coordinador: coordTxt
      };
      rowsMatrix.push(h.map(col => obj[col] !== undefined ? obj[col] : ''));
      creadas.push(obj);
      ciclosSet[ciclo] = true;
      porGrado[grado] = (porGrado[grado] || 0) + 1;
      if (idExp) destSet.push(idExp);
      if (idRev) destSet.push(idRev);
    });

    const startRow = hClases.getLastRow() + 1;
    hClases.getRange(startRow, 1, rowsMatrix.length, h.length).setValues(rowsMatrix);

    const ciclosUnicos = Object.keys(ciclosSet).sort();
    if (d.notificar !== false) {
      if (d.notificar_general !== false) destSet.push('residentes');
      const destClean = destSet.filter((v, i, arr) => v && arr.indexOf(v) === i);
      const conFecha = creadas.filter(x => x.fecha).map(x => x.fecha).sort();
      const rangoTxt = conFecha.length
        ? ('del ' + conFecha[0] + ' al ' + conFecha[conFecha.length - 1])
        : ('con proyección mensual/trimestral del ciclo ' + ciclosUnicos.join(', '));
      const muestra = creadas.slice(0, 12).map(x => '• ' + (x.fecha || x.mes_proyectado || 'Por definir') + ' [' + x.grado + ']: ' + x.tema).join('\n');
      const resto = creadas.length > 12 ? ('\n… y ' + (creadas.length - 12) + ' clase(s) más.') : '';
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'clases',
        ref_id: '',
        destinatario: destClean.length ? destClean : ['residentes'],
        titulo: 'Temario cargado: ' + creadas.length + ' clase(s) (' + ciclosUnicos.join(', ') + ')',
        mensaje: a.nombre + ' cargó ' + creadas.length + ' clase(s) ' + rangoTxt + '.\n' + muestra + resto,
        prioridad: 'normal',
        id_autor: a.id_usuario
      });
    }

    return {
      mensaje: creadas.length + ' clase(s) cargadas exitosamente.',
      creadas: creadas.length,
      ciclos: ciclosUnicos,
      por_grado: porGrado
    };
  });
}

function construirMapaTurnosRevision(usuariosActivos) {
  const mapa = {};
  const activosSet = {};
  usuariosActivos.forEach(u => { activosSet[u.id_usuario] = u; });
  try {
    const hT = hoja('Turnos_revision');
    if (hT) {
      filas('Turnos_revision').forEach(row => {
        const g = String(row.grado_revisado || '').trim().toUpperCase();
        if (!g) return;
        const ids = String(row.orden_revisores || '')
          .split(',')
          .map(s => s.trim())
          .filter(id => id && activosSet[id]);
        if (ids.length) mapa[g] = ids;
      });
    }
  } catch (_) {}
  return mapa;
}

function usuarioEnRotacionExternaMes(uid, mesProy, rotaciones) {
  if (!uid || !mesProy) return false;
  const mIni = mesProy + '-01';
  const mFin = ultimoDiaMesISO(mesProy);
  if (!mFin) return false;
  return (rotaciones || []).some(r =>
    r.id_usuario === uid &&
    rotacionActivaCandado(r) &&
    r.fecha_inicio <= mIni &&
    r.fecha_fin >= mFin
  );
}

function asignarPonenteYAsesorPorJerarquia(grado, mesProy, usuariosActivos, rotaciones, turnosMap, contadores) {
  const g = String(grado || '').trim().toUpperCase();

  // 1. Ponente: residentes activos del grado correspondiente (evitando rotación externa de mes completo)
  const expPoolBase = usuariosActivos
    .filter(u => String(u.rol || '').trim().toUpperCase() === g)
    .map(u => u.id_usuario);
  const expDisp = expPoolBase.filter(id => !usuarioEnRotacionExternaMes(id, mesProy, rotaciones));
  const expPool = expDisp.length ? expDisp : expPoolBase;
  let idExp = '';
  if (expPool.length) {
    const kE = 'exp_' + g;
    const idxE = (contadores[kE] || 0) % expPool.length;
    idExp = expPool[idxE];
    contadores[kE] = (contadores[kE] || 0) + 1;
  }

  // 2. Asesor / Revisor según jerarquía del tablero:
  //    R1 -> R2 y R3 | R2 -> R3 | R3 -> Profesores Adjuntos / Titular
  let revPoolBase = [];
  if (turnosMap && Array.isArray(turnosMap[g]) && turnosMap[g].length) {
    revPoolBase = turnosMap[g].slice();
  } else if (g === 'R1') {
    revPoolBase = usuariosActivos.filter(u => u.rol === 'R2' || u.rol === 'R3').map(u => u.id_usuario);
  } else if (g === 'R2') {
    revPoolBase = usuariosActivos.filter(u => u.rol === 'R3').map(u => u.id_usuario);
  } else if (g === 'R3') {
    revPoolBase = usuariosActivos.filter(u => ADMIN_ROLES.includes(u.rol)).map(u => u.id_usuario);
  }
  // Fallback si no hubiera residentes superiores activos en ese entorno
  if (!revPoolBase.length) {
    revPoolBase = usuariosActivos.filter(u => ADMIN_ROLES.includes(u.rol)).map(u => u.id_usuario);
  }
  revPoolBase = revPoolBase.filter(id => id && id !== idExp);
  const revDisp = revPoolBase.filter(id => !usuarioEnRotacionExternaMes(id, mesProy, rotaciones));
  const revPool = revDisp.length ? revDisp : revPoolBase;
  let idRev = '';
  if (revPool.length) {
    const kR = 'rev_' + g;
    const idxR = (contadores[kR] || 0) % revPool.length;
    idRev = revPool[idxR];
    contadores[kR] = (contadores[kR] || 0) + 1;
  }

  return { id_expone: idExp, id_revisor: idRev };
}

function cargarProgramaOperativoOficial(d) {
  admin(d.token);
  if (typeof PROGRAMA_OPERATIVO_DATA === 'undefined' || !PROGRAMA_OPERATIVO_DATA || !Array.isArray(PROGRAMA_OPERATIVO_DATA.clases)) {
    throw new Error('No se encontró el catálogo oficial del Programa Operativo en el backend.');
  }
  const gradosSel = Array.isArray(d.grados) && d.grados.length
    ? d.grados.map(g => String(g).trim().toUpperCase())
    : ['R1', 'R2', 'R3'];
  const marcarPasadas = Boolean(d.marcar_pasadas_concluidas);
  const mesHoy = fechaHoyISO().slice(0, 7);
  const usuarios = filas('Usuarios');
  const usuariosActivos = usuarios.filter(u => !esEjemplo(u.id_usuario) && String(u.estado || '').trim().toLowerCase() === 'activo');
  const rotaciones = obtenerRotacionesEfectivas(usuarios);
  const turnosMap = construirMapaTurnosRevision(usuariosActivos);
  const contadores = {};

  const clasesFiltradas = PROGRAMA_OPERATIVO_DATA.clases
    .filter(c => gradosSel.indexOf(String(c.grado || '').toUpperCase()) !== -1)
    .map((c, idx) => {
      const mProy = c.mes_proyectado || '';
      const esPasada = marcarPasadas && mProy && mProy < mesHoy;
      const asig = asignarPonenteYAsesorPorJerarquia(c.grado, mProy, usuariosActivos, rotaciones, turnosMap, contadores);
      return {
        grado: c.grado,
        bloque: c.bloque,
        tema: c.tema,
        fecha: '',
        hora: '13:00',
        modalidad: 'vespertina',
        estatus: esPasada ? 'concluida' : 'programada',
        id_expone: asig.id_expone,
        id_revisor: asig.id_revisor,
        mes_proyectado: mProy,
        mes_limite_unidad: c.mes_limite_unidad || mProy,
        trimestre: c.trimestre || '',
        coordinador: '',
        duracion_estimada: c.duracion_estimada || '1 semana',
        orden: idx + 1,
        observaciones: 'Programa Operativo Oficial ' + PROGRAMA_OPERATIVO_DATA.ciclo
      };
    });
  if (!clasesFiltradas.length) throw new Error('Selecciona al menos un grado (R1, R2 o R3).');
  return cargarTemarioMasivo({
    token: d.token,
    clases: clasesFiltradas,
    ciclo_objetivo: PROGRAMA_OPERATIVO_DATA.ciclo,
    grados_objetivo: gradosSel,
    reemplazar_pendientes_ciclo: Boolean(d.reemplazar_pendientes_ciclo),
    reemplazar_todas_ciclo: Boolean(d.reemplazar_todas_ciclo),
    notificar: d.notificar !== false,
    notificar_general: d.notificar_general !== false
  });
}

function sincronizarConcluidasPasadas(d) {
  admin(d.token);
  return conBloqueo(() => {
    const hoy = fechaHoyISO();
    const mesHoy = hoy.slice(0, 7);
    const cicloObj = d.ciclo && d.ciclo !== 'todos' ? String(d.ciclo).trim() : '';
    const gradoObj = d.grado && d.grado !== 'todos' ? String(d.grado).trim().toUpperCase() : '';
    const lista = filas('Clases');
    let actualizadas = 0;
    lista.forEach(c => {
      if (esEjemplo(c.id_clase)) return;
      const est = String(c.estatus || '').trim().toLowerCase();
      if (ESTATUS_FINALES_CLASE.includes(est)) return;
      const fCand = normalizarFechaISO(c.fecha);
      const fExact = /^\d{4}-\d{2}-\d{2}$/.test(fCand) ? fCand : '';
      const mProy = normalizarMesProyectado(c.mes_proyectado || (!fExact ? c.fecha : ''), c.ciclo || cicloObj) || (fExact ? fExact.slice(0, 7) : '');
      const cCiclo = fExact ? calcularCicloResidencia(fExact) : (mProy ? calcularCicloResidencia(mProy + '-01') : String(c.ciclo || '').trim());
      if (cicloObj && cCiclo !== cicloObj) return;
      if (gradoObj && String(c.grado || '').trim().toUpperCase() !== gradoObj) return;
      const esPasada = (fExact && fExact < hoy) || (!fExact && mProy && mProy < mesHoy);
      if (esPasada) {
        actualizar('Clases', c._fila, { estatus: 'concluida' });
        actualizadas++;
      }
    });
    return {
      actualizadas: actualizadas,
      mensaje: actualizadas
        ? (actualizadas + ' clase(s) pasada(s) marcada(s) como concluidas.')
        : 'No había clases pasadas pendientes de cerrar.'
    };
  });
}

function reordenarClases(d) {
  const a = admin(d.token);
  const items = Array.isArray(d.items) ? d.items : [];
  if (!items.length) throw new Error('No hay clases para reordenar.');
  return conBloqueo(() => {
    const hClases = hoja('Clases');
    const h = asegurarColumnasHoja('Clases', COLUMNAS_EXTRA_CLASES);
    const existentes = filas('Clases');
    const usuarios = filas('Usuarios');
    const solicitudes = filas('Solicitudes').filter(s => !esEjemplo(s.id_solicitud));
    const rotaciones = obtenerRotacionesEfectivas(usuarios);
    const vacaciones = obtenerVacacionesOficialesEfectivas(usuarios);
    const mapaU = {};
    usuarios.forEach(u => { mapaU[u.id_usuario] = u; });

    const movidas = [];
    const nuevas = [];
    const bloqueosTotales = [];
    const nowBase = Date.now();
    const hoy = fechaHoyISO();
    const limUrg = restarDiasISO(hoy, -14);

    // Pre-validación de candados en clases movidas o nuevas
    if (!d.forzar_conflicto) {
      items.forEach(item => {
        const c = (!item.es_nueva && item.id_clase) ? existentes.find(x => x.id_clase === item.id_clase) : null;
        const fCand = normalizarFechaISO(item.fecha);
        const fNueva = /^\d{4}-\d{2}-\d{2}$/.test(fCand) ? fCand : '';
        const mesNuevo = normalizarMesProyectado(item.mes_proyectado, item.ciclo || (c && c.ciclo)) || (fNueva ? fNueva.slice(0, 7) : '');
        const fAnt = c ? normalizarFechaISO(c.fecha) : '';
        const fAntExact = /^\d{4}-\d{2}-\d{2}$/.test(fAnt) ? fAnt : '';
        const mesAnt = c ? normalizarMesProyectado(c.mes_proyectado || (!fAntExact ? c.fecha : ''), c.ciclo) : '';
        const cambio = !c || fAntExact !== fNueva || mesAnt !== mesNuevo;
        if (!cambio) return;
        const modFinal = item.modalidad !== undefined
          ? (String(item.modalidad).trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina')
          : (c ? (String(c.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina') : 'vespertina');
        const expId = resolverUsuarioTexto(item.id_expone || item.ponente || '', usuarios) || (c ? c.id_expone : '');
        const revId = modFinal === 'matutina' ? '' : (resolverUsuarioTexto(item.id_revisor || item.asesor || '', usuarios) || (c ? c.id_revisor : ''));
        const conf = evaluarConflictosClase({
          id_expone: expId,
          id_revisor: revId,
          modalidad: modFinal,
          grado: item.grado || (c ? c.grado : 'R1'),
          fecha: fNueva,
          mes_proyectado: mesNuevo,
          mes_limite_unidad: item.mes_limite_unidad || (c ? c.mes_limite_unidad : ''),
          usuarios: usuarios,
          solicitudes: solicitudes,
          rotaciones: rotaciones,
          vacacionesOficiales: vacaciones
        });
        if (conf.bloqueos.length) {
          bloqueosTotales.push((item.tema || (c && c.tema) || 'Clase') + ': ' + conf.bloqueos.join(' · '));
        }
      });
      if (bloqueosTotales.length) {
        throw new Error('CANDADO DE DISPONIBILIDAD: ' + bloqueosTotales.join(' | ') + ' — Corrige las fechas o autoriza excepción.');
      }
    }

    items.forEach((item, idx) => {
      const ordenVal = idx + 1;
      const fCand = normalizarFechaISO(item.fecha);
      const fechaNueva = /^\d{4}-\d{2}-\d{2}$/.test(fCand) ? fCand : '';
      const bloqueVal = item.bloque !== undefined ? String(item.bloque || '').trim() : undefined;

      if (item.es_nueva || !item.id_clase) {
        const modVal = String(item.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina';
        const esMat = modVal === 'matutina';
        const horaVal = String(item.hora || (esMat ? '08:00' : '13:00')).trim();
        const temaVal = String(item.tema || '').trim();
        if (!temaVal) throw new Error('La nueva clase en la posición ' + ordenVal + ' requiere tema.');
        const mesProy = normalizarMesProyectado(item.mes_proyectado, item.ciclo) || (fechaNueva ? fechaNueva.slice(0, 7) : '');
        const expId = resolverUsuarioTexto(item.id_expone || item.ponente || '', usuarios) || String(item.id_expone || '');
        const revId = esMat ? '' : (resolverUsuarioTexto(item.id_revisor || item.asesor || '', usuarios) || String(item.id_revisor || ''));
        const cicloVal = fechaNueva ? calcularCicloResidencia(fechaNueva) : (mesProy ? calcularCicloResidencia(mesProy + '-01') : calcularCicloResidencia(hoy));
        const trimVal = String(item.trimestre || '').trim() || calcularTrimestreResidencia(fechaNueva || mesProy);
        const newId = 'C' + nowBase + '_N' + idx;
        const obj = {
          id_clase: newId,
          tema: temaVal,
          grado: item.grado || 'R1',
          fecha: fechaNueva,
          hora: horaVal,
          id_expone: expId,
          id_revisor: revId,
          estatus: 'programada',
          intentos_usados: 0,
          id_cambio: '',
          observaciones: item.observaciones || '',
          modalidad: modVal,
          ciclo: cicloVal,
          bloque: bloqueVal || '',
          orden: ordenVal,
          impartida: '',
          mes_proyectado: mesProy,
          mes_limite_unidad: normalizarMesProyectado(item.mes_limite_unidad, cicloVal) || mesProy,
          trimestre: trimVal,
          duracion_estimada: String(item.duracion_estimada || '1 semana'),
          coordinador: String(item.coordinador || '')
        };
        const filaArr = h.map(col => obj[col] !== undefined ? obj[col] : '');
        hClases.appendRow(filaArr);
        nuevas.push(obj);
      } else {
        const c = existentes.find(x => x.id_clase === item.id_clase);
        if (!c) return;
        const fechaAntRaw = normalizarFechaISO(c.fecha);
        const fechaAnt = /^\d{4}-\d{2}-\d{2}$/.test(fechaAntRaw) ? fechaAntRaw : '';
        const mesAnt = normalizarMesProyectado(c.mes_proyectado || (!fechaAnt ? c.fecha : ''), c.ciclo);
        const modFinal = item.modalidad !== undefined
          ? (String(item.modalidad).trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina')
          : (String(c.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina');
        const horaNueva = String(item.hora || c.hora || (modFinal === 'matutina' ? '08:00' : '13:00')).trim();
        const mesNuevo = item.mes_proyectado !== undefined
          ? (normalizarMesProyectado(item.mes_proyectado, c.ciclo) || (fechaNueva ? fechaNueva.slice(0, 7) : ''))
          : (fechaNueva ? fechaNueva.slice(0, 7) : mesAnt);
        const cicloNuevo = fechaNueva ? calcularCicloResidencia(fechaNueva) : (mesNuevo ? calcularCicloResidencia(mesNuevo + '-01') : (c.ciclo || calcularCicloResidencia(hoy)));
        const trimNuevo = String(item.trimestre || '').trim() || calcularTrimestreResidencia(fechaNueva || mesNuevo);
        const temaFinal = item.tema !== undefined ? String(item.tema).trim() : c.tema;
        const expFinal = item.id_expone !== undefined ? item.id_expone : c.id_expone;
        const revFinal = modFinal === 'matutina' ? '' : (item.id_revisor !== undefined ? item.id_revisor : c.id_revisor);
        const campos = {
          fecha: fechaNueva,
          hora: horaNueva,
          ciclo: cicloNuevo,
          mes_proyectado: mesNuevo,
          trimestre: trimNuevo,
          orden: ordenVal
        };
        if (bloqueVal !== undefined) campos.bloque = bloqueVal;
        if (item.tema !== undefined) campos.tema = temaFinal;
        if (item.grado !== undefined) campos.grado = item.grado;
        if (item.id_expone !== undefined) campos.id_expone = expFinal;
        if (item.id_revisor !== undefined || modFinal === 'matutina') campos.id_revisor = revFinal;
        actualizar('Clases', c._fila, campos);

        const cambioFecha = (fechaAnt !== fechaNueva) || (!fechaNueva && mesAnt !== mesNuevo);
        if (cambioFecha) {
          movidas.push({
            id_clase: c.id_clase,
            tema: temaFinal,
            fecha_anterior: fechaAnt || mesAnt || 'por definir',
            fecha_nueva: fechaNueva || mesNuevo || 'por definir',
            hora_nueva: horaNueva,
            id_expone: expFinal,
            id_revisor: revFinal,
            bloque: bloqueVal !== undefined ? bloqueVal : (c.bloque || '')
          });
        }
      }
    });

    if (movidas.length > 0 && d.notificar !== false) {
      const destMov = [];
      movidas.forEach(m => {
        if (m.id_expone) destMov.push(m.id_expone);
        if (m.id_revisor) destMov.push(m.id_revisor);
      });
      if (d.notificar_general !== false) destMov.push('residentes');
      const detalleLineas = movidas.slice(0, 25).map(m =>
        '• ' + m.tema + (mapaU[m.id_expone] ? ' (' + mapaU[m.id_expone].nombre + ')' : '') + ': ' + m.fecha_anterior + ' → ' + m.fecha_nueva
      ).join('\n') + (movidas.length > 25 ? ('\n… y ' + (movidas.length - 25) + ' clase(s) más.') : '');
      const urgente = movidas.some(m => (/^\d{4}-\d{2}-\d{2}$/.test(m.fecha_nueva) && m.fecha_nueva <= limUrg) || (/^\d{4}-\d{2}-\d{2}$/.test(m.fecha_anterior) && m.fecha_anterior <= limUrg));
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'clases',
        ref_id: movidas.length === 1 ? movidas[0].id_clase : '',
        destinatario: destMov,
        titulo: movidas.length === 1 ? ('Fecha reprogramada: ' + movidas[0].tema) : ('Reprogramación de ' + movidas.length + ' clases (cambio de orden)'),
        mensaje: a.nombre + ' actualizó el orden del programa de clases' + (d.motivo ? ' (' + d.motivo + ')' : '') + '. Fechas actualizadas:\n' + detalleLineas,
        prioridad: urgente ? 'urgente' : 'normal',
        id_autor: a.id_usuario
      });
    }

    if (nuevas.length > 0 && d.notificar !== false) {
      const destNuevas = [];
      nuevas.forEach(n => {
        if (n.id_expone) destNuevas.push(n.id_expone);
        if (n.id_revisor) destNuevas.push(n.id_revisor);
      });
      if (d.notificar_general !== false) destNuevas.push('residentes');
      const lineasNuevas = nuevas.slice(0, 20).map(n =>
        '• ' + (n.fecha || n.mes_proyectado || 'Por definir') + ' (' + (n.modalidad === 'matutina' ? 'Matutina' : 'Vespertina') + '): ' + n.tema + (mapaU[n.id_expone] ? ' — ' + mapaU[n.id_expone].nombre : '')
      ).join('\n') + (nuevas.length > 20 ? ('\n… y ' + (nuevas.length - 20) + ' clase(s) más.') : '');
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'clases',
        ref_id: nuevas.length === 1 ? nuevas[0].id_clase : '',
        destinatario: destNuevas,
        titulo: nuevas.length === 1 ? ('Nueva clase programada: ' + nuevas[0].tema) : ('Nuevas clases agregadas al programa (' + nuevas.length + ')'),
        mensaje: a.nombre + ' agregó ' + nuevas.length + ' nueva(s) clase(s) al calendario:\n' + lineasNuevas,
        prioridad: 'normal',
        id_autor: a.id_usuario
      });
    }

    return {
      mensaje: 'Orden actualizado: ' + movidas.length + ' fecha(s) reprogramada(s)' + (nuevas.length ? ' y ' + nuevas.length + ' clase(s) nueva(s)' : '') + '.',
      movidas: movidas.length,
      nuevas: nuevas.length,
      detalle_movidas: movidas
    };
  });
}

function calificarClase(d) {
  const actor = sesion(d.token);
  if (!d.id_clase) throw new Error('ID de clase requerido');
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    const usuarios = filas('Usuarios');
    const expInfo = usuarios.find(x => x.id_usuario === c.id_expone);
    const rolExpone = expInfo ? expInfo.rol : '';
    if (!puedeEvaluarClase(actor, c, rolExpone)) {
      throw new Error('No tienes jerarquía suficiente para calificar esta clase (solo el revisor asignado, residentes de mayor jerarquía o coordinación).');
    }

    const modalidad = String(d.modalidad || c.modalidad || 'vespertina').trim().toLowerCase() === 'matutina' ? 'matutina' : 'vespertina';
    if (modalidad === 'matutina') {
      const impRaw = d.impartida;
      let impVal = '';
      if (impRaw === true) impVal = 'sí';
      else if (impRaw === false) impVal = 'no';
      else {
        const s = String(impRaw !== undefined && impRaw !== null ? impRaw : '').trim().toLowerCase();
        if (['si', 'sí', 'true', '1', 'impartida'].includes(s)) impVal = 'sí';
        else if (['no', 'false', '0', 'no impartida'].includes(s)) impVal = 'no';
      }
      if (!impVal) {
        throw new Error('Indica si la clase matutina se impartió o no se impartió.');
      }
      const seImpartio = impVal === 'sí';
      const nuevoEstatus = seImpartio ? 'concluida' : 'no impartida';
      const nivelFinal = seImpartio ? 'Impartida' : 'No impartida';
      const notaMat = String(d.nota !== undefined ? d.nota : (d.observaciones || '')).trim();
      const evaluadoEn = fechaHoraActualISO();
      const evaluacionObj = {
        modalidad: 'matutina',
        tipo: 'imparticion_matutina',
        impartida: impVal,
        nivel: nivelFinal,
        nota: notaMat,
        evaluado_por: actor.id_usuario,
        nombre_evaluador: actor.nombre,
        rol_evaluador: actor.rol,
        evaluado_en: evaluadoEn
      };
      const resumenObs = 'Clase matutina: ' + nivelFinal.toUpperCase() + (notaMat ? ' · ' + notaMat : '');
      actualizar('Clases', c._fila, {
        estatus: nuevoEstatus,
        modalidad: 'matutina',
        impartida: impVal,
        calificacion_final: '',
        equivalente_10: '',
        nivel_evaluacion: nivelFinal,
        evaluado_por: actor.id_usuario,
        evaluado_en: evaluadoEn,
        evaluacion_json: JSON.stringify(evaluacionObj),
        observaciones: resumenObs
      });
      hoja('Revisiones').appendRow([
        'EV' + Date.now(),
        c.id_clase,
        0,
        actor.id_usuario,
        new Date(),
        new Date(),
        new Date(),
        'MATUTINA',
        resumenObs,
        '',
        nuevoEstatus
      ]);
      const destNotif = [c.id_expone];
      if (!seImpartio || !ADMIN_ROLES.includes(actor.rol)) {
        destNotif.push('coordinacion');
      }
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'clases',
        ref_id: c.id_clase,
        destinatario: destNotif.filter(Boolean),
        titulo: 'Clase matutina registrada: ' + c.tema + ' (' + nivelFinal + ')',
        mensaje: actor.nombre + ' registró que la clase matutina "' + c.tema + '" (' + normalizarFechaISO(c.fecha) + ') ' + (seImpartio ? 'SÍ SE IMPARTIÓ' : 'NO SE IMPARTIÓ') + (notaMat ? ' · ' + notaMat : '') + '.',
        prioridad: seImpartio ? 'normal' : 'urgente',
        id_autor: actor.id_usuario
      });
      return {
        mensaje: 'Clase matutina registrada como: ' + nivelFinal + '.',
        estatus: nuevoEstatus,
        impartida: impVal,
        calificacion_final: null,
        equivalente_10: null,
        nivel_evaluacion: nivelFinal,
        evaluacion: evaluacionObj
      };
    }

    const normCandado = (v, def) => {
      const s = String(v !== undefined && v !== null && v !== '' ? v : def).trim().toLowerCase();
      if (s === 'sí' || s === 'si' || s === 'true') return 'si';
      if (s === 'no' || s === 'false') return 'no';
      if (s === 'na' || s === 'n/a') return 'na';
      return def;
    };
    const candados = {
      pptx: normCandado(d.candado_pptx, 'si'),
      ia: normCandado(d.candado_ia, 'si'),
      revision: normCandado(d.candado_revision, modalidad === 'matutina' ? 'na' : 'si'),
      same: normCandado(d.candado_same, 'na')
    };

    const specs = [
      { key: 'r1', field: 'r1_rigor', max: 25, label: 'Rigor Científico, Bibliografía y Normatividad' },
      { key: 'r2', field: 'r2_dominio', max: 25, label: 'Dominio del Tema, Exposición y Conducción' },
      { key: 'r3', field: 'r3_benchmarking', max: 20, label: 'Benchmarking, Aplicación e Interdisciplinariedad' },
      { key: 'r4', field: 'r4_estructura', max: 15, label: 'Estructura Académica y Redacción' },
      { key: 'r5', field: 'r5_diseno', max: 10, label: 'Diseño Visual, Multimedia y Estándar Técnico' },
      { key: 'r6', field: 'r6_proceso', max: 5, label: 'Proceso de Revisión y Puntualidad' }
    ];
    const rubrosIn = d.rubros || {};
    const rubros = {};
    let subtotal = 0;
    specs.forEach(sp => {
      const raw = rubrosIn[sp.key] && rubrosIn[sp.key].puntos !== undefined
        ? rubrosIn[sp.key].puntos
        : (d[sp.field] !== undefined ? d[sp.field] : 0);
      const pts = Math.max(0, Math.min(sp.max, Math.round(Number(raw) || 0)));
      const nota = rubrosIn[sp.key] && rubrosIn[sp.key].nota !== undefined
        ? String(rubrosIn[sp.key].nota || '').trim()
        : String(d[sp.key + '_nota'] || '').trim();
      const nivel = rubrosIn[sp.key] && rubrosIn[sp.key].nivel
        ? String(rubrosIn[sp.key].nivel)
        : (pts === sp.max ? 'Excelente' : pts >= Math.round(sp.max * 0.8) ? 'Satisfactorio' : pts >= Math.round(sp.max * 0.6) ? 'En Desarrollo' : 'Deficiente');
      rubros[sp.key] = { puntos: pts, max: sp.max, nivel: nivel, nota: nota };
      subtotal += pts;
    });

    let ajuste = 0;
    let ajusteDetalle = 'Sin ajuste por candados críticos';
    let calFinal = subtotal;
    let nuevoEstatus = 'concluida';
    let nivelFinal = '';

    if (candados.ia === 'no') {
      calFinal = 0;
      ajuste = -subtotal;
      ajusteDetalle = 'Anulación y reporte formal (incumplimiento de Política de IA)';
      nuevoEstatus = 'anulada';
      nivelFinal = 'Anulada (Política de IA)';
    } else if (candados.pptx === 'no') {
      calFinal = 0;
      ajuste = -subtotal;
      ajusteDetalle = 'Clase dada por vista (0 pts · falla técnica o sin .pptx descargado)';
      nuevoEstatus = 'dada por vista';
      nivelFinal = 'Clase dada por vista';
    } else if (modalidad === 'vespertina' && candados.revision === 'no') {
      calFinal = 0;
      ajuste = -subtotal;
      ajusteDetalle = 'Clase dada por vista (0 pts · observaciones de revisión previa no atendidas)';
      nuevoEstatus = 'dada por vista';
      nivelFinal = 'Clase dada por vista';
    } else {
      if (candados.same === 'no') {
        ajuste = -20;
        ajusteDetalle = '-20 pts y retiro de láminas (uso de información S.A.M.E. sin autorización previa)';
      }
      calFinal = Math.max(0, Math.min(100, subtotal + ajuste));
      if (calFinal >= 90) nivelFinal = 'Excelente';
      else if (calFinal >= 80) nivelFinal = 'Satisfactorio';
      else if (calFinal >= 70) nivelFinal = 'En Desarrollo';
      else nivelFinal = 'No Satisfactorio';
    }

    const eq10 = Number((calFinal / 10).toFixed(1));
    const fortalezas = String(d.fortalezas || '').trim();
    const oportunidades = String(d.oportunidades || '').trim();
    const evaluadoEn = fechaHoraActualISO();

    const evaluacionObj = {
      modalidad: modalidad,
      candados: candados,
      rubros: rubros,
      subtotal: subtotal,
      ajuste: ajuste,
      ajuste_detalle: ajusteDetalle,
      calificacion_final: calFinal,
      equivalente_10: eq10,
      nivel: nivelFinal,
      fortalezas: fortalezas,
      oportunidades: oportunidades,
      evaluado_por: actor.id_usuario,
      nombre_evaluador: actor.nombre,
      rol_evaluador: actor.rol,
      evaluado_en: evaluadoEn
    };

    const resumenObs = 'Rúbrica ' + calFinal + '/100 (' + eq10 + '/10 · ' + nivelFinal + ')' + (oportunidades ? ' · ' + oportunidades : '');
    actualizar('Clases', c._fila, {
      estatus: nuevoEstatus,
      modalidad: modalidad,
      calificacion_final: calFinal,
      equivalente_10: eq10,
      nivel_evaluacion: nivelFinal,
      evaluado_por: actor.id_usuario,
      evaluado_en: evaluadoEn,
      evaluacion_json: JSON.stringify(evaluacionObj),
      observaciones: resumenObs
    });

    hoja('Revisiones').appendRow([
      'EV' + Date.now(),
      c.id_clase,
      parseInt(c.intentos_usados || '0', 10),
      actor.id_usuario,
      new Date(),
      new Date(),
      new Date(),
      'RUBRICA',
      resumenObs,
      calFinal,
      nuevoEstatus
    ]);

    if (expInfo && expInfo.correo) {
      avisar(
        expInfo.correo,
        'Evaluación de clase registrada: ' + c.tema + ' (' + calFinal + '/100)',
        'Hola ' + expInfo.nombre + ',\n\n' + actor.nombre + ' (' + actor.rol + ') registró la evaluación oficial con rúbrica de tu clase "' + c.tema + '".\n' +
        'Calificación final: ' + calFinal + '/100 (Equivalente ' + eq10 + '/10 · ' + nivelFinal + ').\n' +
        'Estatus: ' + nuevoEstatus.toUpperCase() + '.\n' +
        (ajuste !== 0 ? 'Ajuste por candados: ' + ajusteDetalle + '.\n' : '') +
        (fortalezas ? 'Fortalezas: ' + fortalezas + '\n' : '') +
        (oportunidades ? 'Áreas de oportunidad / Tareas: ' + oportunidades + '\n' : '')
      );
    }

    const destNotif = [c.id_expone];
    if (nuevoEstatus !== 'concluida' || calFinal < 70 || !ADMIN_ROLES.includes(actor.rol)) {
      destNotif.push('coordinacion');
    }
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'clases',
      ref_id: c.id_clase,
      destinatario: destNotif.filter(Boolean),
      titulo: 'Clase calificada: ' + c.tema + ' (' + calFinal + '/100)',
      mensaje: actor.nombre + ' calificó "' + c.tema + '" con ' + calFinal + '/100 (' + eq10 + '/10 · ' + nivelFinal + '). Estatus: ' + nuevoEstatus.toUpperCase() + (ajuste !== 0 ? ' · ' + ajusteDetalle : ''),
      prioridad: (nuevoEstatus !== 'concluida' || calFinal < 70) ? 'urgente' : 'normal',
      id_autor: actor.id_usuario
    });

    return {
      mensaje: 'Evaluación registrada: ' + calFinal + '/100 (' + eq10 + '/10 · ' + nivelFinal + ').',
      estatus: nuevoEstatus,
      calificacion_final: calFinal,
      equivalente_10: eq10,
      nivel_evaluacion: nivelFinal,
      evaluacion: evaluacionObj
    };
  });
}

function actualizarGuardia(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  return conBloqueo(() => {
    const g = filas('Guardias').find(x => x.id_guardia === d.id_guardia);
    if (!g) throw new Error('Guardia no encontrada');
    if (g.id_usuario !== u.id_usuario && !esAdmin) {
      throw new Error('Sin permiso para modificar esta guardia');
    }
    const campos = {};
    if (d.cumplida !== undefined) {
      if (!esAdmin) {
        throw new Error('Solo el titular o los adjuntos pueden calificar guardias');
      }
      let val = String(d.cumplida).trim().toLowerCase();
      if (val === 'si') val = 'sí';
      if (!['sí', 'no', 'pendiente'].includes(val)) {
        throw new Error('Calificación de guardia no válida');
      }
      campos.cumplida = val;
    }
    if (d.observaciones !== undefined) campos.observaciones = d.observaciones;
    actualizar('Guardias', g._fila, campos);
    const fechaG = normalizarFechaISO(g.fecha);
    if (d.cumplida !== undefined) {
      const etqG = campos.cumplida === 'sí' ? 'Cumplida' : (campos.cumplida === 'no' ? 'No cumplida' : 'Pendiente');
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'guardias',
        ref_id: fechaG,
        destinatario: g.id_usuario,
        titulo: 'Guardia calificada (' + fechaG + '): ' + etqG,
        mensaje: u.nombre + ' calificó tu guardia del ' + fechaG + ' como ' + etqG.toUpperCase() + (d.observaciones ? ' · ' + d.observaciones : ''),
        prioridad: campos.cumplida === 'no' ? 'urgente' : 'normal',
        id_autor: u.id_usuario
      });
    } else if (!esAdmin && d.observaciones !== undefined && String(d.observaciones).trim()) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'guardias',
        ref_id: fechaG,
        destinatario: 'coordinacion',
        titulo: 'Nota de guardia registrada (' + fechaG + ')',
        mensaje: u.nombre + ' registró actividades/pendientes en la guardia del ' + fechaG + ': ' + String(d.observaciones).trim(),
        prioridad: 'normal',
        id_autor: u.id_usuario
      });
    }
    return 'Guardia actualizada con éxito.';
  });
}

function subirPresentacion(d) {
  const u = sesion(d.token);
  if (!d.id_clase) throw new Error('ID de clase requerido');
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    if (c.id_expone !== u.id_usuario && !ADMIN_ROLES.includes(u.rol)) {
      throw new Error('Solo el ponente asignado o coordinación puede subir la presentación.');
    }

    const usuarios = filas('Usuarios');
    const expInfo = usuarios.find(x => x.id_usuario === c.id_expone);
    const expEsDocente = expInfo && ADMIN_ROLES.includes(expInfo.rol);
    const esMatutina = String(c.modalidad || '').trim().toLowerCase() === 'matutina';
    const sinRevision = expEsDocente || esMatutina;

    let urlFinal = String(d.url_presentacion || '').trim();
    let nombreArchivo = String(d.nombre_archivo || d.archivo_nombre || '').trim();

    if (d.archivo_base64) {
      const subido = guardarPresentacionEnDrive(
        c,
        expInfo || u,
        nombreArchivo || ('presentacion_' + c.id_clase + '.pdf'),
        d.archivo_mime || 'application/octet-stream',
        d.archivo_base64
      );
      urlFinal = 'https://drive.google.com/file/d/' + subido.fileId + '/view';
      nombreArchivo = subido.nombre || nombreArchivo || ('presentacion_' + c.id_clase);
    }

    if (!urlFinal) {
      throw new Error('Selecciona un archivo (.pptx / .pdf) o pega un enlace válido de Drive/Slides/Canva.');
    }

    const intentos = sinRevision
      ? parseInt(c.intentos_usados || '0', 10)
      : parseInt(c.intentos_usados || '0', 10) + 1;
    const nuevoEstatus = sinRevision ? (c.estatus || 'programada') : 'en revisión';
    const subidaEn = fechaHoraActualISO();

    actualizar('Clases', c._fila, {
      estatus: nuevoEstatus,
      intentos_usados: intentos,
      url_presentacion: urlFinal,
      nombre_archivo_pres: nombreArchivo,
      pres_subida_en: subidaEn,
      pres_subida_por: u.id_usuario
    });

    if (!sinRevision) {
      const revisor = usuarios.find(x => x.id_usuario === c.id_revisor);
      if (revisor && revisor.correo) {
        avisar(
          revisor.correo,
          'Presentación entregada: ' + c.tema,
          'Hola ' + revisor.nombre + ',\n\n' + u.nombre + ' ha subido la presentación para la clase "' + c.tema + '" (Intento ' + intentos + '/2).\nPor favor ingresa al tablero para revisarla y emitir tu retroalimentación.'
        );
      }
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'clases',
        ref_id: c.id_clase,
        destinatario: c.id_revisor || 'coordinacion',
        titulo: 'Presentación subida para revisión: ' + c.tema,
        mensaje: u.nombre + ' subió la presentación de "' + c.tema + '" (Intento ' + intentos + '/2). Ingresa a Clases para revisarla y dar retroalimentación.',
        prioridad: 'urgente',
        id_autor: u.id_usuario
      });
    }
    return {
      mensaje: esMatutina
        ? 'Presentación guardada en la clase matutina.'
        : (expEsDocente ? 'Presentación cargada y disponible en la clase.' : 'Presentación subida y enviada a revisión con éxito.'),
      url_presentacion: urlFinal,
      nombre_archivo_pres: nombreArchivo,
      estatus: nuevoEstatus
    };
  });
}

function obtenerOCrearCarpetaActividadClase(c) {
  if (typeof DriveApp === 'undefined') return { id: '', url: '' };
  try {
    const raiz = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_ACTIVIDADES_CLASE);
    const fISO = normalizarFechaISO(c.fecha);
    const ciclo = String(c.ciclo || '').trim() || calcularCicloResidencia(fISO || fechaHoyISO());
    const carpCiclo = obtenerOCrearCarpetaDrive(raiz, 'Ciclo ' + ciclo);
    const temaClean = String(c.tema || 'Clase').replace(/[\\/:*?"<>|]/g, '_').slice(0, 60).trim();
    const gradoClean = String(c.grado || '').trim();
    const nombreSub = (gradoClean ? gradoClean + ' - ' : '') + temaClean + ' (' + c.id_clase + ')';
    const carpClase = obtenerOCrearCarpetaDrive(carpCiclo, nombreSub);
    try {
      carpClase.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (_) {}
    return { id: carpClase.getId(), url: carpClase.getUrl(), folder: carpClase };
  } catch (_) {
    return { id: '', url: '' };
  }
}

function guardarActividadClase(d) {
  const u = sesion(d.token);
  if (!d.id_clase) throw new Error('ID de clase requerido');
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    const esAdmin = ADMIN_ROLES.includes(u.rol);
    if (!esAdmin && c.id_expone !== u.id_usuario && c.id_revisor !== u.id_usuario) {
      throw new Error('Solo el ponente, asesor o coordinación pueden configurar la actividad de la clase.');
    }

    let actPrev = null;
    if (c.actividad_json) {
      try { actPrev = JSON.parse(String(c.actividad_json)); } catch (_) { actPrev = null; }
    }
    const entregasPrev = (actPrev && Array.isArray(actPrev.entregas)) ? actPrev.entregas : [];

    const reqRaw = d.requerida;
    const esSi = reqRaw === true || ['sí', 'si', 'true', '1'].includes(String(reqRaw || '').trim().toLowerCase());
    const ahoraTS = fechaHoraActualISO();

    if (!esSi) {
      const actOff = actPrev ? Object.assign({}, actPrev, { activa: false, actualizado_por: u.id_usuario, actualizado_en: ahoraTS }) : null;
      actualizar('Clases', c._fila, {
        actividad_requerida: 'no',
        actividad_json: actOff ? JSON.stringify(actOff) : (c.actividad_json || '')
      });
      return {
        mensaje: 'Se registró que esta clase no requiere actividad adicional.',
        actividad_requerida: 'no',
        actividad: actOff
      };
    }

    const titulo = String(d.titulo || '').trim();
    if (!titulo) throw new Error('El título de la actividad es obligatorio.');
    const descripcion = String(d.descripcion || '').trim();
    const fechaLimite = normalizarFechaISO(d.fecha_limite || '');
    const tokensInv = parsearDestinatarios(d.involucrados);
    if (!tokensInv.length) {
      throw new Error('Selecciona al menos un grupo o persona involucrada para la actividad.');
    }
    const involucradosStr = tokensInv.join(',');
    const mapaUsr = {};
    filas('Usuarios').forEach(x => { mapaUsr[x.id_usuario] = { nombre: x.nombre, rol: x.rol }; });
    const invLabel = formatearEtiquetaDestinatario(involucradosStr, mapaUsr);

    let folderId = (actPrev && actPrev.drive_folder_id) || '';
    let folderUrl = (actPrev && actPrev.drive_folder_url) || '';
    if (!folderId || !folderUrl) {
      const carp = obtenerOCrearCarpetaActividadClase(c);
      if (carp.id) folderId = carp.id;
      if (carp.url) folderUrl = carp.url;
    }

    const actObj = {
      activa: true,
      titulo: titulo,
      descripcion: descripcion,
      involucrados: involucradosStr,
      involucrados_label: invLabel,
      fecha_limite: fechaLimite,
      drive_folder_id: folderId,
      drive_folder_url: folderUrl,
      entregas: entregasPrev,
      actualizado_por: u.id_usuario,
      nombre_actualiza: u.nombre,
      actualizado_en: ahoraTS
    };

    actualizar('Clases', c._fila, {
      actividad_requerida: 'sí',
      actividad_json: JSON.stringify(actObj)
    });

    if (d.notificar !== false) {
      const msgAviso = u.nombre + ' asignó una actividad en la clase "' + c.tema + '": ' + titulo +
        (descripcion ? ' · ' + descripcion : '') +
        (fechaLimite ? ' · Fecha límite: ' + fechaLimite : '') +
        '. Involucrados: ' + invLabel + '. Ingresa al detalle de la clase para subir tu entrega.';
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'clases',
        ref_id: c.id_clase,
        destinatario: involucradosStr,
        titulo: 'Actividad de clase: ' + titulo,
        mensaje: msgAviso,
        prioridad: d.prioridad === 'urgente' ? 'urgente' : 'normal',
        id_autor: u.id_usuario
      });
    }

    return {
      mensaje: 'Actividad de la clase guardada y avisos enviados a los involucrados.',
      actividad_requerida: 'sí',
      actividad: actObj
    };
  });
}

function subirEntregaActividadClase(d) {
  const u = sesion(d.token);
  if (!d.id_clase) throw new Error('ID de clase requerido');
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    const actReq = String(c.actividad_requerida || '').trim().toLowerCase();
    let act = null;
    if (c.actividad_json) {
      try { act = JSON.parse(String(c.actividad_json)); } catch (_) { act = null; }
    }
    if ((actReq !== 'sí' && actReq !== 'si') || !act) {
      throw new Error('Esta clase no tiene una actividad activa registrada.');
    }

    const esAdmin = ADMIN_ROLES.includes(u.rol);
    const tokensInv = parsearDestinatarios(act.involucrados || '');
    const esInvolucrado = destinatarioCoincideUsuario(tokensInv, u);
    if (!esAdmin && c.id_expone !== u.id_usuario && c.id_revisor !== u.id_usuario && !esInvolucrado) {
      throw new Error('Solo los involucrados, el ponente o coordinación pueden subir entregas a esta actividad.');
    }

    if (Array.isArray(act.entregas) && act.entregas.some(e => e.id_usuario === u.id_usuario)) {
      throw new Error('Ya subiste tu evidencia para esta actividad. Elimínala primero si deseas subir un archivo nuevo.');
    }

    let urlFinal = String(d.url || '').trim();
    let nombreArchivo = String(d.archivo_nombre || d.nombre_archivo || '').trim();
    let driveFileId = '';

    if (d.archivo_base64) {
      if (typeof DriveApp === 'undefined') {
        throw new Error('DriveApp no está disponible en este entorno.');
      }
      let carpFolder = null;
      if (act.drive_folder_id) {
        try { carpFolder = DriveApp.getFolderById(act.drive_folder_id); } catch (_) { carpFolder = null; }
      }
      if (!carpFolder) {
        const carp = obtenerOCrearCarpetaActividadClase(c);
        carpFolder = carp.folder || null;
        if (carp.id) act.drive_folder_id = carp.id;
        if (carp.url) act.drive_folder_url = carp.url;
      }
      const bytes = Utilities.base64Decode(String(d.archivo_base64));
      const prefUsr = String(u.nombre || u.id_usuario).replace(/[\\/:*?"<>|]/g, '_').slice(0, 35);
      const cleanName = String(nombreArchivo || 'actividad.pdf').replace(/[\\/:*?"<>|]/g, '_');
      const finalFileName = '[' + prefUsr + '] ' + cleanName;
      const blob = Utilities.newBlob(bytes, d.archivo_mime || 'application/octet-stream', finalFileName);
      const archivo = carpFolder
        ? carpFolder.createFile(blob)
        : obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_ACTIVIDADES_CLASE).createFile(blob);
      try {
        archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (_) {}
      driveFileId = archivo.getId();
      urlFinal = archivo.getUrl();
      nombreArchivo = cleanName;
    }

    if (!urlFinal) {
      throw new Error('Adjunta un archivo o pega un enlace válido de Google Drive / Docs.');
    }

    const entrega = {
      id: 'ACTENT-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100),
      id_usuario: u.id_usuario,
      nombre: u.nombre,
      rol: u.rol,
      nombre_archivo: nombreArchivo || 'Entrega de actividad',
      url: urlFinal,
      drive_file_id: driveFileId,
      comentario: String(d.comentario || '').trim(),
      fecha: fechaHoraActualISO()
    };

    if (!Array.isArray(act.entregas)) act.entregas = [];
    act.entregas.push(entrega);
    act.actualizado_en = entrega.fecha;

    actualizar('Clases', c._fila, {
      actividad_requerida: 'sí',
      actividad_json: JSON.stringify(act)
    });

    const destNotif = ['coordinacion'];
    if (c.id_expone && c.id_expone !== u.id_usuario) destNotif.push(c.id_expone);
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'clases',
      ref_id: c.id_clase,
      destinatario: destNotif,
      titulo: 'Entrega subida: ' + (act.titulo || c.tema),
      mensaje: u.nombre + ' subió "' + entrega.nombre_archivo + '" en la actividad "' + (act.titulo || '') + '" de la clase "' + c.tema + '"' + (entrega.comentario ? ' · ' + entrega.comentario : '.'),
      prioridad: 'normal',
      id_autor: u.id_usuario
    });

    return {
      mensaje: 'Actividad subida a la carpeta correspondiente.',
      entrega: entrega,
      actividad: act
    };
  });
}

function eliminarEntregaActividadClase(d) {
  const u = sesion(d.token);
  if (!d.id_clase || !d.id_entrega) throw new Error('ID de clase y de entrega requeridos');
  return conBloqueo(() => {
    const c = filas('Clases').find(x => x.id_clase === d.id_clase);
    if (!c) throw new Error('Clase no encontrada');
    let act = null;
    if (c.actividad_json) {
      try { act = JSON.parse(String(c.actividad_json)); } catch (_) { act = null; }
    }
    if (!act || !Array.isArray(act.entregas)) throw new Error('Entrega no encontrada');
    const ent = act.entregas.find(e => e.id === d.id_entrega);
    if (!ent) throw new Error('Entrega no encontrada');
    if (!ADMIN_ROLES.includes(u.rol) && ent.id_usuario !== u.id_usuario) {
      throw new Error('Solo quien subió la entrega o coordinación pueden eliminarla.');
    }
    act.entregas = act.entregas.filter(e => e.id !== d.id_entrega);
    act.actualizado_en = fechaHoraActualISO();
    actualizar('Clases', c._fila, {
      actividad_json: JSON.stringify(act)
    });
    return { mensaje: 'Entrega eliminada.', actividad: act };
  });
}

/* ---------- EXPEDIENTE: CATÁLOGO, DRIVE, DOCUMENTOS, NOTIFICACIONES, EVALUACIONES Y DISCIPLINA ---------- */
function normalizarTextoComp(s) {
  return String(s || '').toLowerCase()
    .replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function evaluarFaltantesExpediente(usuarioObj, docsUsuario) {
  const docs = docsUsuario || [];
  const esDocente = usuarioObj && ADMIN_ROLES.includes(usuarioObj.rol);
  const docsFaltantes = [];
  let totalOblig = 0;
  let subidosOblig = 0;
  let aprobadosOblig = 0;

  CATALOGO_EXPEDIENTE.forEach(cat => {
    if (!cat.obligatorio) return;
    if (esDocente && !['personales', 'laboral'].includes(cat.id)) return;
    cat.documentos.forEach(req => {
      totalOblig++;
      const reqNorm = normalizarTextoComp(req.titulo);
      const encontrado = docs.find(d =>
        (d.clave_doc && d.clave_doc === req.clave) ||
        normalizarTextoComp(d.titulo) === reqNorm
      );
      const est = encontrado ? (encontrado.estatus_rev || 'aprobado') : '';
      if (encontrado && est !== 'rechazado') {
        subidosOblig++;
        if (est === 'aprobado') aprobadosOblig++;
      } else {
        docsFaltantes.push({
          clave: req.clave,
          titulo: req.titulo,
          categoria: cat.id,
          categoria_titulo: cat.titulo,
          rechazado: est === 'rechazado'
        });
      }
    });
  });

  const docsEnRevision = docs.filter(d => (d.estatus_rev || 'aprobado') === 'pendiente').length;
  const docsRechazados = docs.filter(d => (d.estatus_rev || 'aprobado') === 'rechazado').length;

  const datosFaltantes = [];
  if (!esDocente) {
    if (!String(usuarioObj.telefono || '').trim()) datosFaltantes.push('Teléfono de contacto');
    if (!String(usuarioObj.domicilio || '').trim()) datosFaltantes.push('Domicilio');
    if (!String(usuarioObj.contacto_emergencia || '').trim()) datosFaltantes.push('Nombre de contacto de emergencia');
    if (!String(usuarioObj.tel_emergencia || '').trim()) datosFaltantes.push('Teléfono de emergencia');
    if (!String(usuarioObj.parentesco_emergencia || '').trim()) datosFaltantes.push('Parentesco de emergencia');
  }

  return {
    docs_obligatorios_total: totalOblig,
    docs_obligatorios_subidos: subidosOblig,
    docs_obligatorios_aprobados: aprobadosOblig,
    docs_en_revision: docsEnRevision,
    docs_rechazados: docsRechazados,
    docs_faltantes: docsFaltantes,
    datos_faltantes: datosFaltantes,
    total_faltantes: docsFaltantes.length + datosFaltantes.length,
    en_revision_completa: docsFaltantes.length === 0 && datosFaltantes.length === 0 && docsEnRevision > 0,
    completo: docsFaltantes.length === 0 && datosFaltantes.length === 0 && docsEnRevision === 0
  };
}

function obtenerCarpetaRaizTablero() {
  if (typeof DriveApp === 'undefined') return null;
  if (CARPETA_DRIVE_RAIZ_ID) {
    try {
      const f = DriveApp.getFolderById(CARPETA_DRIVE_RAIZ_ID);
      if (f) return f;
    } catch (_) {}
  }
  return obtenerOCrearCarpetaDrive(null, CARPETA_DRIVE_RAIZ_NOMBRE);
}

function obtenerOCrearCarpetaDrive(padre, nombre) {
  const it = padre ? padre.getFoldersByName(nombre) : DriveApp.getFoldersByName(nombre);
  if (it.hasNext()) return it.next();
  return padre ? padre.createFolder(nombre) : DriveApp.createFolder(nombre);
}

function obtenerCarpetaPresentacionDrive(claseObj) {
  const raiz = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_CLASES_PRES);
  const fISO = normalizarFechaISO(claseObj && claseObj.fecha);
  const ciclo = String((claseObj && claseObj.ciclo) || '').trim() || calcularCicloResidencia(fISO || fechaHoyISO());
  const carpCiclo = obtenerOCrearCarpetaDrive(raiz, 'Ciclo ' + ciclo);
  const grado = String((claseObj && claseObj.grado) || 'General').trim() || 'General';
  return obtenerOCrearCarpetaDrive(carpCiclo, grado);
}

function inferirMimePresentacion(nombre, mime) {
  const m = String(mime || '').trim();
  if (m && m !== 'application/octet-stream') return m;
  const ext = String(nombre || '').toLowerCase().split('.').pop();
  const mapa = {
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ppt: 'application/vnd.ms-powerpoint',
    odp: 'application/vnd.oasis.opendocument.presentation',
    pdf: 'application/pdf',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    webm: 'video/webm',
    avi: 'video/x-msvideo',
    mkv: 'video/x-matroska',
    key: 'application/vnd.apple.keynote'
  };
  return mapa[ext] || 'application/octet-stream';
}

function obtenerHeaderCI(headers, nombre) {
  if (!headers) return '';
  const target = String(nombre || '').toLowerCase();
  const keys = Object.keys(headers);
  for (let i = 0; i < keys.length; i++) {
    if (String(keys[i]).toLowerCase() === target) return headers[keys[i]];
  }
  return '';
}

function guardarPresentacionEnDrive(claseObj, usuarioObj, nombreArchivo, mimeType, base64Data) {
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  const carpGrado = obtenerCarpetaPresentacionDrive(claseObj);
  const bytes = Utilities.base64Decode(base64Data);
  const prefPon = String((usuarioObj && usuarioObj.nombre) || 'Ponente').replace(/[\\/:*?"<>|]/g, '_').slice(0, 35).trim();
  const cleanName = String(nombreArchivo || 'presentacion.pdf').replace(/[\\/:*?"<>|]/g, '_');
  const nombreFinal = '[' + prefPon + '] ' + cleanName;
  const mimeFinal = inferirMimePresentacion(cleanName, mimeType);
  const blob = Utilities.newBlob(bytes, mimeFinal, nombreFinal);
  const archivo = carpGrado.createFile(blob);
  try {
    archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {}
  return { url: archivo.getUrl(), fileId: archivo.getId(), nombre: cleanName };
}

function iniciarSubidaPresentacionDrive(d) {
  const u = sesion(d.token);
  if (!d.id_clase) throw new Error('ID de clase requerido');
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  const c = filas('Clases').find(x => x.id_clase === d.id_clase);
  if (!c) throw new Error('Clase no encontrada');
  if (c.id_expone !== u.id_usuario && !ADMIN_ROLES.includes(u.rol)) {
    throw new Error('Solo el ponente asignado o coordinación puede subir la presentación.');
  }
  const totalBytes = Number(d.archivo_tamano || 0);
  if (!isFinite(totalBytes) || totalBytes <= 0 || Math.floor(totalBytes) !== totalBytes) {
    throw new Error('Tamaño de archivo inválido para subida por bloques.');
  }
  const maxBytes = 500 * 1024 * 1024;
  if (totalBytes > maxBytes) {
    throw new Error('El archivo excede el límite máximo permitido de 500 MB. Súbelo directamente a Google Drive y pega el enlace.');
  }

  const usuarios = filas('Usuarios');
  const expInfo = usuarios.find(x => x.id_usuario === c.id_expone) || u;
  const prefPon = String((expInfo && expInfo.nombre) || 'Ponente').replace(/[\\/:*?"<>|]/g, '_').slice(0, 35).trim();
  const cleanName = String(d.nombre_archivo || d.archivo_nombre || ('presentacion_' + c.id_clase + '.pptx')).replace(/[\\/:*?"<>|]/g, '_');
  const nombreFinal = '[' + prefPon + '] ' + cleanName;
  const mimeType = inferirMimePresentacion(cleanName, d.archivo_mime);
  const carpGrado = obtenerCarpetaPresentacionDrive(c);

  const oauthToken = ScriptApp.getOAuthToken();
  const initUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,webViewLink';
  const resp = UrlFetchApp.fetch(initUrl, {
    method: 'post',
    contentType: 'application/json; charset=UTF-8',
    headers: {
      Authorization: 'Bearer ' + oauthToken,
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(totalBytes)
    },
    payload: JSON.stringify({
      name: nombreFinal,
      parents: [carpGrado.getId()],
      mimeType: mimeType
    }),
    muteHttpExceptions: true
  });

  const code = resp.getResponseCode();
  if (code !== 200 && code !== 201) {
    const bodyTxt = String(resp.getContentText() || '').slice(0, 240);
    if (code === 403 && /has not been used|disabled|accessNotConfigured/i.test(bodyTxt)) {
      throw new Error('Google Drive API v3 aún no está habilitada en Apps Script. Ejecuta desplegar-backend.bat en tu PC para publicar appsscript.json.');
    }
    throw new Error('No se pudo iniciar la subida resumible a Google Drive (HTTP ' + code + '): ' + bodyTxt);
  }

  const uploadUrl = String(obtenerHeaderCI(resp.getHeaders(), 'Location') || '').trim();
  if (!uploadUrl) {
    throw new Error('Google Drive no devolvió la URL de sesión resumible (Location).');
  }

  const uploadId = Utilities.getUuid();
  const sess = {
    uploadUrl: uploadUrl,
    userId: u.id_usuario,
    idClase: c.id_clase,
    cleanName: cleanName,
    nombreFinal: nombreFinal,
    mimeType: mimeType,
    totalBytes: totalBytes
  };
  CacheService.getScriptCache().put('drv_up_' + uploadId, JSON.stringify(sess), 21600);

  return {
    upload_id: uploadId,
    chunk_size: 4194304,
    nombre: cleanName
  };
}

function finalizarSubidaDriveResumible_(uploadId, sess, respText) {
  let info = {};
  try { info = JSON.parse(String(respText || '{}')); } catch (_) { info = {}; }
  const fileId = String(info.id || '').trim();
  if (!fileId) {
    throw new Error('Google Drive completó la carga pero no devolvió el ID del archivo.');
  }
  try {
    DriveApp.getFileById(fileId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (_) {}
  try {
    CacheService.getScriptCache().remove('drv_up_' + uploadId);
  } catch (_) {}
  return {
    completado: true,
    fileId: fileId,
    url: 'https://drive.google.com/file/d/' + fileId + '/view',
    nombre: sess.cleanName
  };
}

function parsearSiguienteByteRange_(rangeHeader, fallback) {
  const m = String(rangeHeader || '').match(/bytes\s*=\s*\d+\s*-\s*(\d+)/i);
  if (m) return Number(m[1]) + 1;
  return fallback;
}

function subirBloqueDrive(d) {
  const u = sesion(d.token);
  const uploadId = String(d.upload_id || '').trim();
  if (!uploadId) throw new Error('upload_id requerido.');
  const rawSess = CacheService.getScriptCache().get('drv_up_' + uploadId);
  if (!rawSess) {
    throw new Error('La sesión de subida expiró o no existe. Inicia la carga nuevamente.');
  }
  let sess;
  try { sess = JSON.parse(rawSess); } catch (_) { throw new Error('Sesión de subida inválida.'); }
  if (sess.userId !== u.id_usuario) {
    throw new Error('No tienes permiso para continuar esta subida.');
  }

  if (d.consultar_estado === true) {
    const respSt = UrlFetchApp.fetch(sess.uploadUrl, {
      method: 'put',
      headers: { 'Content-Range': 'bytes */' + sess.totalBytes },
      muteHttpExceptions: true
    });
    const codeSt = respSt.getResponseCode();
    if (codeSt === 200 || codeSt === 201) {
      return finalizarSubidaDriveResumible_(uploadId, sess, respSt.getContentText());
    }
    if (codeSt === 308) {
      const rh = obtenerHeaderCI(respSt.getHeaders(), 'Range');
      return {
        completado: false,
        siguiente_byte: parsearSiguienteByteRange_(rh, 0)
      };
    }
    throw new Error('Error al consultar estado de subida en Drive (HTTP ' + codeSt + '): ' + String(respSt.getContentText() || '').slice(0, 200));
  }

  const inicio = Number(d.inicio);
  const fin = Number(d.fin);
  const total = Number(d.total);
  if (isNaN(inicio) || isNaN(fin) || isNaN(total) || inicio < 0 || fin < inicio || total !== sess.totalBytes || fin >= total) {
    throw new Error('Rango de bytes inválido para el bloque.');
  }
  const chunkBase64 = String(d.chunk_base64 || '');
  if (!chunkBase64) throw new Error('Bloque vacío.');
  const bytes = Utilities.base64Decode(chunkBase64);
  if (bytes.length !== (fin - inicio + 1)) {
    throw new Error('Tamaño de bloque inconsistente (' + bytes.length + ' vs ' + (fin - inicio + 1) + ').');
  }

  const resp = UrlFetchApp.fetch(sess.uploadUrl, {
    method: 'put',
    contentType: sess.mimeType,
    headers: {
      'Content-Range': 'bytes ' + inicio + '-' + fin + '/' + total
    },
    payload: bytes,
    muteHttpExceptions: true
  });
  const code = resp.getResponseCode();
  if (code === 308) {
    const rh = obtenerHeaderCI(resp.getHeaders(), 'Range');
    return {
      completado: false,
      siguiente_byte: parsearSiguienteByteRange_(rh, fin + 1)
    };
  }
  if (code === 200 || code === 201) {
    return finalizarSubidaDriveResumible_(uploadId, sess, resp.getContentText());
  }
  throw new Error('Error al subir bloque a Google Drive (HTTP ' + code + '): ' + String(resp.getContentText() || '').slice(0, 220));
}

function guardarArchivoEnDrive(usuarioObj, categoria, nombreArchivo, mimeType, base64Data) {
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  const raiz = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_EXPEDIENTES);
  const nombreSub = String(usuarioObj.id_usuario || usuarioObj.id || 'RES') + ' - ' + String(usuarioObj.nombre || 'Residente').replace(/[\\/:*?"<>|]/g, '_');
  const carpetaRes = obtenerOCrearCarpetaDrive(raiz, nombreSub);
  const bytes = Utilities.base64Decode(base64Data);
  const nombreLimpio = (categoria ? '[' + categoria + '] ' : '') + String(nombreArchivo || 'documento.pdf').replace(/[\\/:*?"<>|]/g, '_');
  const blob = Utilities.newBlob(bytes, mimeType || 'application/octet-stream', nombreLimpio);
  const archivo = carpetaRes.createFile(blob);
  try {
    archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    // Si el dominio restringe ANYONE_WITH_LINK, conservar permiso del propietario sin fallar
  }
  return { url: archivo.getUrl(), fileId: archivo.getId() };
}

function agregarDocumentoExpediente(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  if (!esAdmin && u.rol === 'rotante') throw new Error('Sin permiso para gestionar expediente');
  const targetId = esAdmin && d.id_usuario ? d.id_usuario : u.id_usuario;

  const categoriasValidas = CATALOGO_EXPEDIENTE.map(c => c.id);
  const categoria = categoriasValidas.includes(d.categoria) ? d.categoria : 'otras_constancias';
  const claveDoc = String(d.clave_doc || '').trim();
  const tipo = String(d.tipo || '').trim() || (categoria === 'otras_constancias' ? 'Otro' : categoria);
  const titulo = String(d.titulo || '').trim();
  if (!titulo) throw new Error('El título del documento es obligatorio');

  return conBloqueo(() => {
    const targetUser = filas('Usuarios').find(x => x.id_usuario === targetId);
    if (!targetUser) throw new Error('Residente no encontrado');

    let docUrl = '';
    let driveFileId = '';

    if (d.archivo_base64) {
      const subido = guardarArchivoEnDrive(
        targetUser,
        categoria,
        d.archivo_nombre || (titulo + '.pdf'),
        d.archivo_mime || 'application/octet-stream',
        String(d.archivo_base64)
      );
      docUrl = subido.url;
      driveFileId = subido.fileId;
    } else if (d.data_url && String(d.data_url).indexOf('data:') === 0 && String(d.data_url).indexOf(',') > -1) {
      const raw = String(d.data_url);
      const partes = raw.split(',');
      const mimeMatch = partes[0].match(/data:([^;]+);base64/);
      const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
      const subido = guardarArchivoEnDrive(targetUser, categoria, d.archivo_nombre || titulo, mime, partes[1]);
      docUrl = subido.url;
      driveFileId = subido.fileId;
    }
    if (!docUrl) throw new Error('Debes subir un archivo directamente desde tu dispositivo');

    const hoy = fechaHoyISO();
    const estatusInicial = esAdmin ? 'aprobado' : 'pendiente';
    const revisorInicial = esAdmin ? u.id_usuario : '';

    // Si es un documento obligatorio (tiene clave_doc) y ya existe uno previo para este residente, reemplazarlo
    if (claveDoc) {
      const existente = filas('Expediente_documentos').find(x => x.id_usuario === targetId && x.clave_doc === claveDoc);
      if (existente) {
        if (!esAdmin && (existente.estatus_rev || 'aprobado') === 'aprobado') {
          throw new Error('Este documento ya fue autorizado por la coordinación; solicita a tu titular o adjunto si requieres reemplazarlo.');
        }
        if (existente.drive_file_id && typeof DriveApp !== 'undefined') {
          try { DriveApp.getFileById(existente.drive_file_id).setTrashed(true); } catch (e) {}
        }
        actualizar('Expediente_documentos', existente._fila, {
          tipo: tipo,
          titulo: titulo,
          url: docUrl,
          fecha: hoy,
          categoria: categoria,
          clave_doc: claveDoc,
          drive_file_id: driveFileId,
          estatus_rev: estatusInicial,
          comentario_rev: '',
          revisado_por: revisorInicial
        });
        if (!esAdmin) {
          registrarAvisoSistema({
            tipo: 'sistema',
            modulo: 'expediente',
            ref_id: targetId,
            destinatario: 'coordinacion',
            titulo: 'Documento actualizado para autorización: ' + titulo,
            mensaje: u.nombre + ' actualizó "' + titulo + '" en su expediente. Requiere revisión y autorización.',
            prioridad: 'urgente',
            id_autor: u.id_usuario
          });
        } else if (targetId !== u.id_usuario) {
          registrarAvisoSistema({
            tipo: 'sistema',
            modulo: 'expediente',
            ref_id: targetId,
            destinatario: targetId,
            titulo: 'Documento agregado a tu expediente: ' + titulo,
            mensaje: u.nombre + ' cargó y autorizó "' + titulo + '" en tu expediente.',
            prioridad: 'normal',
            id_autor: u.id_usuario
          });
        }
        return {
          mensaje: esAdmin ? 'Documento actualizado y autorizado.' : 'Documento actualizado y enviado a revisión de la coordinación.',
          id: existente.id_doc,
          url: docUrl,
          estatus_rev: estatusInicial
        };
      }
    }

    const idDoc = 'DOC' + Date.now();
    const hSheet = hoja('Expediente_documentos');
    hSheet.appendRow([idDoc, targetId, tipo, titulo, docUrl, hoy]);
    const nuevaFila = hSheet.getDataRange().getValues().length;
    actualizar('Expediente_documentos', nuevaFila, {
      categoria: categoria,
      clave_doc: claveDoc,
      drive_file_id: driveFileId,
      estatus_rev: estatusInicial,
      comentario_rev: '',
      revisado_por: revisorInicial
    });
    if (!esAdmin) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'expediente',
        ref_id: targetId,
        destinatario: 'coordinacion',
        titulo: 'Nuevo documento por autorizar: ' + titulo,
        mensaje: u.nombre + ' subió "' + titulo + '" a su expediente. Requiere revisión y autorización de coordinación.',
        prioridad: 'urgente',
        id_autor: u.id_usuario
      });
    } else if (targetId !== u.id_usuario) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'expediente',
        ref_id: targetId,
        destinatario: targetId,
        titulo: 'Documento agregado a tu expediente: ' + titulo,
        mensaje: u.nombre + ' cargó y autorizó "' + titulo + '" en tu expediente.',
        prioridad: 'normal',
        id_autor: u.id_usuario
      });
    }
    return {
      mensaje: esAdmin ? 'Documento agregado y autorizado.' : 'Documento subido; queda en revisión hasta ser autorizado por coordinación.',
      id: idDoc,
      url: docUrl,
      estatus_rev: estatusInicial
    };
  });
}

function editarDocumentoExpediente(d) {
  const a = admin(d.token);
  if (!d.id_doc) throw new Error('ID de documento requerido');
  const titulo = String(d.titulo || '').trim();
  if (!titulo) throw new Error('El título del documento es obligatorio');
  return conBloqueo(() => {
    const doc = filas('Expediente_documentos').find(x => x.id_doc === d.id_doc);
    if (!doc) throw new Error('Documento no encontrado');
    const campos = {
      titulo: titulo,
      tipo: String(d.tipo || doc.tipo || 'Constancia').trim(),
      revisado_por: a.id_usuario
    };
    if (d.estatus_rev && ['aprobado', 'pendiente', 'rechazado'].includes(d.estatus_rev)) {
      campos.estatus_rev = d.estatus_rev;
    }
    actualizar('Expediente_documentos', doc._fila, campos);
    return { mensaje: 'Documento actualizado correctamente.', id: doc.id_doc };
  });
}

function revisarDocumentoExpediente(d) {
  const a = admin(d.token);
  if (!d.id_doc) throw new Error('ID de documento requerido');
  const nuevoEstatus = String(d.estatus_rev || '').trim().toLowerCase();
  if (!['aprobado', 'rechazado', 'pendiente'].includes(nuevoEstatus)) {
    throw new Error('Estatus de revisión no válido (aprobado, rechazado, pendiente)');
  }
  const comentario = String(d.comentario_rev || '').trim();
  return conBloqueo(() => {
    const doc = filas('Expediente_documentos').find(x => x.id_doc === d.id_doc);
    if (!doc) throw new Error('Documento no encontrado');
    actualizar('Expediente_documentos', doc._fila, {
      estatus_rev: nuevoEstatus,
      comentario_rev: comentario,
      revisado_por: a.id_usuario
    });
    if (nuevoEstatus === 'rechazado') {
      const usr = filas('Usuarios').find(x => x.id_usuario === doc.id_usuario);
      if (usr && usr.correo) {
        const msg = 'Hola ' + usr.nombre + ',\n\n'
          + 'El documento "' + doc.titulo + '" de tu expediente fue rechazado durante la revisión de coordinación y requiere que subas el archivo correcto.';
        avisar(usr.correo, 'Documento rechazado en tu expediente: ' + doc.titulo, msg, {
          cc: correosCoordinacion(),
          htmlCfg: {
            insignia: 'Requiere corrección',
            colorInsignia: 'red',
            titulo: 'Documento rechazado en revisión',
            cuerpo: msg,
            detalles: [
              ['Documento', doc.titulo],
              ['Motivo / Observación', comentario || 'El archivo no corresponde o requiere corrección.'],
              ['Revisado por', a.nombre]
            ]
          }
        });
      }
    }
    const etqRevDoc = nuevoEstatus === 'aprobado' ? 'Autorizado' : (nuevoEstatus === 'rechazado' ? 'Rechazado' : 'En revisión');
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'expediente',
      ref_id: doc.id_usuario,
      destinatario: doc.id_usuario,
      titulo: 'Documento ' + etqRevDoc.toLowerCase() + ': ' + doc.titulo,
      mensaje: a.nombre + ' marcó "' + doc.titulo + '" como ' + etqRevDoc.toUpperCase() + (comentario ? ' · Observación: ' + comentario : ''),
      prioridad: nuevoEstatus === 'rechazado' ? 'urgente' : 'normal',
      id_autor: a.id_usuario
    });
    return {
      mensaje: nuevoEstatus === 'aprobado' ? 'Documento autorizado correctamente.' : (nuevoEstatus === 'rechazado' ? 'Documento rechazado; se notificó al residente.' : 'Documento devuelto a revisión.'),
      estatus_rev: nuevoEstatus
    };
  });
}

function eliminarDocumentoExpediente(d) {
  const u = sesion(d.token);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  if (!d.id_doc) throw new Error('ID de documento requerido');
  return conBloqueo(() => {
    const doc = filas('Expediente_documentos').find(x => x.id_doc === d.id_doc);
    if (!doc) throw new Error('Documento no encontrado');
    if (!esAdmin && doc.id_usuario !== u.id_usuario) {
      throw new Error('Sin permiso para eliminar este documento');
    }
    if (!esAdmin && (doc.estatus_rev || 'aprobado') === 'aprobado') {
      throw new Error('No puedes eliminar un documento ya autorizado; solicita a coordinación si requiere cambio.');
    }
    if (doc.drive_file_id && typeof DriveApp !== 'undefined') {
      try { DriveApp.getFileById(doc.drive_file_id).setTrashed(true); } catch (e) {}
    }
    hoja('Expediente_documentos').deleteRow(doc._fila);
    return 'Documento eliminado del expediente.';
  });
}

function enviarCorreoFaltantesUsuario(usuarioObj, evaluacion, remitenteNombre) {
  const detalles = [];
  if (evaluacion.docs_faltantes.length) {
    const porCat = {};
    evaluacion.docs_faltantes.forEach(df => {
      if (!porCat[df.categoria_titulo]) porCat[df.categoria_titulo] = [];
      porCat[df.categoria_titulo].push('• ' + df.titulo);
    });
    Object.keys(porCat).forEach(catTit => {
      detalles.push([catTit, porCat[catTit].join(' | ')]);
    });
  }
  if (evaluacion.datos_faltantes.length) {
    detalles.push(['Datos personales / emergencia', evaluacion.datos_faltantes.join(', ')]);
  }
  detalles.push(['Avance documental', evaluacion.docs_obligatorios_subidos + ' de ' + evaluacion.docs_obligatorios_total + ' obligatorios']);
  if (remitenteNombre) detalles.push(['Notificado por', remitenteNombre]);

  const msg = 'Hola ' + usuarioObj.nombre + ',\n\n'
    + 'Te recordamos que tu expediente en el Tablero de la Especialidad aún tiene elementos obligatorios pendientes por completar.\n'
    + 'Por favor ingresa a "Mi Expediente" y sube los documentos faltantes así como tus datos de contacto y emergencia.';

  avisar(usuarioObj.correo, 'Recordatorio: documentos pendientes en tu expediente', msg, {
    cc: correosCoordinacion(),
    htmlCfg: {
      insignia: 'Expediente incompleto',
      colorInsignia: 'amber',
      titulo: 'Documentos y datos pendientes en tu expediente',
      cuerpo: msg,
      detalles: detalles,
      nota: 'Todos los documentos de acreditación, antecedentes académicos, personales y formalización laboral son obligatorios.'
    }
  });
}

function notificarFaltantesExpediente(d) {
  const actor = admin(d.token);
  const todosDocs = filas('Expediente_documentos').filter(r => !esEjemplo(r.id_doc));
  const residentesActivos = filas('Usuarios').filter(x =>
    !esEjemplo(x.id_usuario) && x.estado === 'activo' && RESIDENTE_ROLES.includes(x.rol)
  );

  const objetivos = d.todos
    ? residentesActivos
    : residentesActivos.filter(x => x.id_usuario === d.id_usuario);

  if (!objetivos.length) throw new Error('No se encontraron residentes activos para notificar');

  const notificados = [];
  objetivos.forEach(usr => {
    const docsUsr = todosDocs.filter(doc => doc.id_usuario === usr.id_usuario);
    const evalRes = evaluarFaltantesExpediente(usr, docsUsr);
    if (!evalRes.completo) {
      enviarCorreoFaltantesUsuario(usr, evalRes, actor.nombre);
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'expediente',
        ref_id: usr.id_usuario,
        destinatario: usr.id_usuario,
        titulo: 'Recordatorio: completa tu expediente',
        mensaje: actor.nombre + ' envió recordatorio de expediente incompleto (' + evalRes.total_faltantes + ' elemento(s) pendiente(s)).',
        prioridad: 'urgente',
        id_autor: actor.id_usuario
      });
      notificados.push({ id: usr.id_usuario, nombre: usr.nombre, faltantes: evalRes.total_faltantes });
    }
  });

  if (!notificados.length) {
    return { enviados: 0, destinatarios: [], mensaje: d.todos ? 'Todos los residentes tienen su expediente completo.' : 'Este residente ya tiene su expediente completo.' };
  }
  return {
    enviados: notificados.length,
    destinatarios: notificados,
    mensaje: notificados.length === 1
      ? 'Notificación enviada a ' + notificados[0].nombre + ' (' + notificados[0].faltantes + ' pendiente(s)).'
      : 'Notificaciones enviadas a ' + notificados.length + ' residentes con expediente incompleto.'
  };
}

// Función lista para conectarse a un Activador (Trigger) programado en Apps Script (ej. semanal)
function notificarExpedientesIncompletosProgramado() {
  const todosDocs = filas('Expediente_documentos').filter(r => !esEjemplo(r.id_doc));
  const residentesActivos = filas('Usuarios').filter(x =>
    !esEjemplo(x.id_usuario) && x.estado === 'activo' && RESIDENTE_ROLES.includes(x.rol)
  );
  let enviados = 0;
  residentesActivos.forEach(usr => {
    const docsUsr = todosDocs.filter(doc => doc.id_usuario === usr.id_usuario);
    const evalRes = evaluarFaltantesExpediente(usr, docsUsr);
    if (!evalRes.completo) {
      enviarCorreoFaltantesUsuario(usr, evalRes, 'Recordatorio automático del Tablero');
      enviados++;
    }
  });
  return enviados;
}

const CONFIG_CALIF_DEFAULTS = {
  ponderacion_evaluacion: 0.4,
  ponderacion_proyecto: 0.2,
  ponderacion_actividades: 0.1,
  ponderacion_sesiones: 0.1,
  ponderacion_competencias: 0.2,
  calificacion_aprobatoria: 8,
  penalizacion_llamada_atencion: 0.2,
  penalizacion_extranamiento: 0.5,
  penalizacion_nota_mala: 1.0,
  penalizacion_maxima: 3.0
};

const COLUMNAS_EXTRA_CALIFICACIONES = ['trimestre', 'observaciones', 'detalle_json', 'actualizado_por', 'actualizado_en'];
const PERIODOS_TRIMESTRALES_VALIDOS = ['junio', 'septiembre', 'noviembre', 'febrero'];
const ACTIVIDADES_CALIF_VALIDAS = ['clase', 'tarea', 'evaluación', 'rotación', 'guardia', 'tesis'];
const ESCALA_PAG2_TRIM = { Excl: 10, Bien: 8, Reg: 6, Mal: 5, Susp: 5 };

function obtenerConfigCalificaciones() {
  const cfg = Object.assign({}, CONFIG_CALIF_DEFAULTS);
  try {
    if (!hoja('Config')) return cfg;
    const rows = filas('Config');
    const keys = Object.keys(CONFIG_CALIF_DEFAULTS);
    rows.forEach(r => {
      const k = String(r.parametro || '').trim();
      if (!keys.includes(k)) return;
      const raw = r.valor;
      if (raw === '' || raw === null || raw === undefined) return;
      const num = Number(raw);
      if (!isNaN(num) && isFinite(num)) cfg[k] = num;
    });
  } catch (_) {}
  return cfg;
}

function obtenerEscaleraSanciones() {
  const fallback = [
    { orden: 1, sancion: 'llamada de atención', cantidad_para_escalar: 3, nota: 'Por las mismas observaciones' },
    { orden: 2, sancion: 'extrañamiento', cantidad_para_escalar: 3, nota: '' },
    { orden: 3, sancion: 'nota mala', cantidad_para_escalar: 3, nota: '' },
    { orden: 4, sancion: 'expulsión', cantidad_para_escalar: '', nota: 'Reprobar un año completo también lo causa' }
  ];
  try {
    if (!hoja('Escalera_sanciones')) return fallback;
    const rows = filas('Escalera_sanciones')
      .filter(r => String(r.sancion || '').trim())
      .map(r => ({
        orden: Number(r.orden) || 0,
        sancion: String(r.sancion || '').trim().toLowerCase(),
        cantidad_para_escalar: r.cantidad_para_escalar === '' || r.cantidad_para_escalar === null || r.cantidad_para_escalar === undefined ? '' : Number(r.cantidad_para_escalar),
        nota: String(r.nota || '').trim()
      }))
      .sort((a, b) => a.orden - b.orden);
    return rows.length ? rows : fallback;
  } catch (_) {
    return fallback;
  }
}

function guardarConfigCalificaciones(d) {
  admin(d.token);
  const wKeys = [
    'ponderacion_evaluacion',
    'ponderacion_proyecto',
    'ponderacion_actividades',
    'ponderacion_sesiones',
    'ponderacion_competencias'
  ];
  const rawW = {};
  let enPct = Boolean(d.en_porcentaje);
  wKeys.forEach(k => {
    const val = d[k] !== undefined && d[k] !== '' && d[k] !== null ? Number(d[k]) : CONFIG_CALIF_DEFAULTS[k];
    if (isNaN(val) || !isFinite(val) || val < 0) {
      throw new Error('Ponderación inválida en ' + k);
    }
    rawW[k] = val;
    if (val > 1) enPct = true;
  });
  const weights = {};
  let suma = 0;
  wKeys.forEach(k => {
    weights[k] = enPct ? Number((rawW[k] / 100).toFixed(4)) : Number(rawW[k].toFixed(4));
    suma += weights[k];
  });
  if (Math.abs(suma - 1) > 0.005) {
    throw new Error('La suma de las 5 ponderaciones debe ser exactamente 100% (actual: ' + (suma * 100).toFixed(1) + '%).');
  }

  const aprob = d.calificacion_aprobatoria !== undefined && d.calificacion_aprobatoria !== ''
    ? Number(d.calificacion_aprobatoria)
    : CONFIG_CALIF_DEFAULTS.calificacion_aprobatoria;
  if (isNaN(aprob) || aprob < 1 || aprob > 10) {
    throw new Error('La calificación mínima aprobatoria debe estar entre 1 y 10.');
  }

  const penKeys = [
    'penalizacion_llamada_atencion',
    'penalizacion_extranamiento',
    'penalizacion_nota_mala',
    'penalizacion_maxima'
  ];
  const penalties = {};
  penKeys.forEach(k => {
    const v = d[k] !== undefined && d[k] !== '' && d[k] !== null ? Number(d[k]) : CONFIG_CALIF_DEFAULTS[k];
    if (isNaN(v) || !isFinite(v) || v < 0 || v > 10) {
      throw new Error('Valor de penalización inválido en ' + k + ' (debe estar entre 0 y 10).');
    }
    penalties[k] = Number(v.toFixed(2));
  });

  const descripciones = {
    ponderacion_evaluacion: 'Rubro 1 oficial: Peso del Examen Departamental',
    ponderacion_proyecto: 'Rubro 2 oficial: Peso del proyecto de rotación / mejora',
    ponderacion_actividades: 'Rubro 3 oficial: Peso de actividades diarias y complementarias',
    ponderacion_sesiones: 'Rubro 4 oficial: Peso de participación en sesiones de comités y casos clínicos',
    ponderacion_competencias: 'Rubro 5 oficial: Peso de habilidades, destreza o competencias del área',
    calificacion_aprobatoria: 'Mínimo aprobatorio',
    penalizacion_llamada_atencion: 'Descuento por cada llamada de atención en el periodo (pts escala 0-10)',
    penalizacion_extranamiento: 'Descuento por cada extrañamiento en el periodo (pts escala 0-10)',
    penalizacion_nota_mala: 'Descuento por cada nota mala en el periodo (pts escala 0-10)',
    penalizacion_maxima: 'Tope máximo de descuento por amonestaciones en un trimestre (0 = sin tope)'
  };

  return conBloqueo(() => {
    wKeys.forEach(k => guardarConfigParametro(k, weights[k], descripciones[k]));
    guardarConfigParametro('ponderacion_clase', weights.ponderacion_sesiones, 'Peso de clases en la calificación del trimestre');
    guardarConfigParametro('calificacion_aprobatoria', aprob, descripciones.calificacion_aprobatoria);
    penKeys.forEach(k => guardarConfigParametro(k, penalties[k], descripciones[k]));
    return {
      mensaje: 'Configuración de ponderaciones y penalizaciones guardada.',
      config_calificaciones: obtenerConfigCalificaciones()
    };
  });
}

function guardarBoletaTrimestral(d) {
  const a = admin(d.token);
  if (!d.id_usuario) throw new Error('ID de residente requerido');
  const periodo = String(d.periodo || '').trim().toLowerCase();
  if (!PERIODOS_TRIMESTRALES_VALIDOS.includes(periodo)) {
    throw new Error('Periodo inválido (junio, septiembre, noviembre, febrero)');
  }
  const fechaEval = normalizarFechaISO(d.fecha_evaluacion) || fechaHoyISO();
  const ciclo = String(d.ciclo || '').trim() || calcularCicloResidencia(fechaEval);
  const cfg = obtenerConfigCalificaciones();

  const rubrosIn = d.rubros || {};
  const parseRubro = (v, label) => {
    if (v === '' || v === null || v === undefined) return '';
    const n = Number(v);
    if (isNaN(n) || !isFinite(n) || n < 0 || n > 10) {
      throw new Error('Calificación inválida en ' + label + ' (debe estar entre 0 y 10).');
    }
    return Number(n.toFixed(2));
  };
  const rubros = {
    examen: parseRubro(rubrosIn.examen, 'Examen Departamental'),
    proyecto: parseRubro(rubrosIn.proyecto, 'Proyecto de rotación/mejora'),
    actividades: parseRubro(rubrosIn.actividades, 'Actividades diarias y complementarias'),
    sesiones: parseRubro(rubrosIn.sesiones, 'Participación en sesiones y casos clínicos'),
    competencias: parseRubro(rubrosIn.competencias, 'Habilidades, destreza o competencias')
  };

  // Página 2: 11 reactivos oficiales (Presentaciones y Sesiones Clínicas)
  const sesRaw = d.sesiones_rubrica && typeof d.sesiones_rubrica === 'object' ? d.sesiones_rubrica : {};
  const sesRub = {};
  let sumS = 0, cntS = 0;
  for (let i = 1; i <= 11; i++) {
    const key = 's' + i;
    const val = String(sesRaw[key] || '').trim();
    if (val && Object.prototype.hasOwnProperty.call(ESCALA_PAG2_TRIM, val)) {
      sesRub[key] = val;
      sumS += ESCALA_PAG2_TRIM[val];
      cntS++;
    }
  }
  const promPag2 = cntS > 0 ? Number((sumS / cntS).toFixed(2)) : '';
  if (rubros.sesiones === '' && promPag2 !== '') {
    rubros.sesiones = promPag2;
  }

  // Cálculo ponderado con constantes vigentes
  const mapPeso = [
    ['examen', cfg.ponderacion_evaluacion],
    ['proyecto', cfg.ponderacion_proyecto],
    ['actividades', cfg.ponderacion_actividades],
    ['sesiones', cfg.ponderacion_sesiones],
    ['competencias', cfg.ponderacion_competencias]
  ];
  let sumaPon = 0, pesoCub = 0;
  mapPeso.forEach(([k, w]) => {
    if (rubros[k] !== '' && w > 0) {
      sumaPon += rubros[k] * w;
      pesoCub += w;
    }
  });
  let puntajeBase = pesoCub > 0 ? Number((sumaPon / pesoCub).toFixed(2)) : '';
  const penInput = (d.penalizacion !== undefined && d.penalizacion !== '' && d.penalizacion !== null && !isNaN(Number(d.penalizacion)))
    ? Math.max(0, Number(d.penalizacion))
    : 0;
  let puntajeFinal = puntajeBase;
  if (d.puntaje_final !== undefined && d.puntaje_final !== '' && d.puntaje_final !== null) {
    const pf = Number(d.puntaje_final);
    if (isNaN(pf) || pf < 0 || pf > 10) throw new Error('El puntaje final debe estar entre 0 y 10.');
    puntajeFinal = Number(pf.toFixed(2));
  } else if (puntajeBase !== '') {
    puntajeFinal = Number(Math.max(0, puntajeBase - penInput).toFixed(2));
  }

  const ahoraTS = fechaHoraActualISO();
  const idCalif = 'BOLETA-' + ciclo + '-' + periodo + '-' + d.id_usuario;
  const detalleObj = {
    tipo: 'boleta_trimestral_oficial',
    ciclo: ciclo,
    periodo: periodo,
    rubros: rubros,
    ponderaciones: {
      evaluacion: cfg.ponderacion_evaluacion,
      proyecto: cfg.ponderacion_proyecto,
      actividades: cfg.ponderacion_actividades,
      sesiones: cfg.ponderacion_sesiones,
      competencias: cfg.ponderacion_competencias
    },
    peso_cubierto: Number(pesoCub.toFixed(4)),
    puntaje_base: puntajeBase,
    penalizacion: Number(penInput.toFixed(2)),
    puntaje_final: puntajeFinal,
    sesiones_rubrica: sesRub,
    promedio_pag2: promPag2,
    reactivos_pag2: cntS,
    servicio: String(d.servicio || '').trim(),
    profesor_evalua: String(d.profesor_evalua || a.nombre || '').trim(),
    profesor_titular: String(d.profesor_titular || '').trim(),
    residente_mayor_jerarquia: String(d.residente_mayor_jerarquia || '').trim(),
    fecha_evaluacion: fechaEval,
    observaciones: String(d.observaciones || '').trim(),
    temas_examen: String(d.temas_examen || '').trim(),
    actualizado_por: a.id_usuario,
    actualizado_en: ahoraTS
  };

  return conBloqueo(() => {
    const colsCal = ['id_calif', 'id_usuario', 'periodo', 'actividad', 'id_referencia', 'puntaje', 'peso'].concat(COLUMNAS_EXTRA_CALIFICACIONES);
    const exCal = filas('Calificaciones').find(x => x.id_calif === idCalif);
    const rowData = {
      id_calif: idCalif,
      id_usuario: d.id_usuario,
      periodo: ciclo,
      trimestre: periodo,
      actividad: 'evaluación',
      id_referencia: 'BOLETA-' + periodo,
      puntaje: puntajeFinal !== '' ? puntajeFinal : '',
      peso: 1,
      observaciones: detalleObj.observaciones,
      detalle_json: JSON.stringify(detalleObj),
      actualizado_por: a.id_usuario,
      actualizado_en: ahoraTS
    };
    if (exCal) {
      actualizar('Calificaciones', exCal._fila, rowData);
    } else {
      agregarFilaPorEncabezado('Calificaciones', colsCal, rowData);
    }

    // Sincronizar Examen Departamental en Evaluaciones_trimestrales sin colisionar con EVROT-*
    if (rubros.examen !== '' && d.sincronizar_examen !== false) {
      const uRes = filas('Usuarios').find(x => x.id_usuario === d.id_usuario);
      const gradoValido = [d.grado, uRes && uRes.grado, uRes && uRes.rol]
        .map(g => String(g || '').trim().toUpperCase())
        .find(g => ['R1', 'R2', 'R3'].includes(g)) || '';
      if (gradoValido && hoja('Evaluaciones_trimestrales')) {
        const idEvEx = 'EVEX-' + ciclo + '-' + periodo + '-' + d.id_usuario;
        const exEv = filas('Evaluaciones_trimestrales').find(x => x.id_eval === idEvEx);
        const evData = {
          id_eval: idEvEx,
          periodo: periodo,
          grado: gradoValido,
          temas: detalleObj.temas_examen || ('Examen Departamental · ' + periodo + ' (' + ciclo + ')'),
          fecha_aplicacion: fechaEval,
          id_usuario: d.id_usuario,
          resultado: rubros.examen,
          ciclo: ciclo
        };
        if (exEv) {
          actualizar('Evaluaciones_trimestrales', exEv._fila, evData);
        } else {
          agregarFilaPorEncabezado('Evaluaciones_trimestrales', ['id_eval', 'periodo', 'grado', 'temas', 'fecha_aplicacion', 'id_usuario', 'resultado', 'ciclo'], evData);
        }
      }
    }

    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'calificaciones',
      ref_id: d.id_usuario,
      destinatario: d.id_usuario,
      titulo: 'Cédula trimestral actualizada (' + periodo + ' · ' + ciclo + ')',
      mensaje: a.nombre + ' guardó tu Cédula Oficial de Evaluación del periodo ' + periodo + ' (' + ciclo + ')' +
        (puntajeFinal !== '' ? ': ' + puntajeFinal + '/10' : '') +
        (detalleObj.observaciones ? ' · ' + detalleObj.observaciones : '.'),
      prioridad: (puntajeFinal !== '' && puntajeFinal < cfg.calificacion_aprobatoria) ? 'urgente' : 'normal',
      id_autor: a.id_usuario
    });

    return {
      mensaje: 'Cédula trimestral guardada correctamente.',
      id_calif: idCalif,
      boleta: detalleObj,
      puntaje: puntajeFinal
    };
  });
}

function guardarCalificacionExtra(d) {
  const a = admin(d.token);
  if (!d.id_usuario) throw new Error('ID de residente requerido');
  const actividad = String(d.actividad || '').trim().toLowerCase();
  if (!ACTIVIDADES_CALIF_VALIDAS.includes(actividad)) {
    throw new Error('Actividad inválida (' + ACTIVIDADES_CALIF_VALIDAS.join(', ') + ')');
  }
  if (d.puntaje === undefined || d.puntaje === null || String(d.puntaje).trim() === '') {
    throw new Error('El puntaje es obligatorio');
  }
  const puntaje = Number(d.puntaje);
  if (isNaN(puntaje) || !isFinite(puntaje) || puntaje < 0 || puntaje > 10) {
    throw new Error('El puntaje debe estar entre 0 y 10');
  }
  const peso = (d.peso !== undefined && d.peso !== null && String(d.peso).trim() !== '') ? Number(d.peso) : 1;
  if (isNaN(peso) || !isFinite(peso) || peso <= 0) {
    throw new Error('El peso debe ser un número mayor que 0');
  }
  const hoy = fechaHoyISO();
  const periodo = String(d.periodo || '').trim() || calcularCicloResidencia(hoy);
  let trimestre = String(d.trimestre || '').trim().toLowerCase();
  if (trimestre && !PERIODOS_TRIMESTRALES_VALIDOS.includes(trimestre)) {
    throw new Error('Trimestre inválido (junio, septiembre, noviembre, febrero)');
  }
  if (!trimestre) {
    const mes = Number(hoy.slice(5, 7)) || 11;
    trimestre = (mes >= 3 && mes <= 6) ? 'junio' : (mes >= 7 && mes <= 9) ? 'septiembre' : (mes >= 10 && mes <= 11) ? 'noviembre' : 'febrero';
  }
  const idRef = String(d.id_referencia || '').trim();
  const obs = String(d.observaciones || '').trim();
  const ahoraTS = fechaHoraActualISO();

  return conBloqueo(() => {
    const colsCal = ['id_calif', 'id_usuario', 'periodo', 'actividad', 'id_referencia', 'puntaje', 'peso'].concat(COLUMNAS_EXTRA_CALIFICACIONES);
    let idCalif = String(d.id_calif || '').trim();
    if (idCalif) {
      if (idCalif.indexOf('KROT-') === 0) {
        throw new Error('Las calificaciones de rotación (KROT-*) se editan desde el módulo de Rotaciones.');
      }
      if (idCalif.indexOf('KACT-') === 0) {
        throw new Error('Las calificaciones de actividades de coordinación (KACT-*) se gestionan desde el módulo de Actividades.');
      }
      const ex = filas('Calificaciones').find(x => x.id_calif === idCalif);
      if (!ex) throw new Error('Registro de calificación no encontrado');
      actualizar('Calificaciones', ex._fila, {
        id_usuario: d.id_usuario,
        periodo: periodo,
        trimestre: trimestre,
        actividad: actividad,
        id_referencia: idRef,
        puntaje: Number(puntaje.toFixed(2)),
        peso: Number(peso.toFixed(2)),
        observaciones: obs,
        actualizado_por: a.id_usuario,
        actualizado_en: ahoraTS
      });
    } else {
      idCalif = 'KEXT-' + Date.now();
      agregarFilaPorEncabezado('Calificaciones', colsCal, {
        id_calif: idCalif,
        id_usuario: d.id_usuario,
        periodo: periodo,
        trimestre: trimestre,
        actividad: actividad,
        id_referencia: idRef,
        puntaje: Number(puntaje.toFixed(2)),
        peso: Number(peso.toFixed(2)),
        observaciones: obs,
        detalle_json: '',
        actualizado_por: a.id_usuario,
        actualizado_en: ahoraTS
      });
    }

    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'calificaciones',
      ref_id: d.id_usuario,
      destinatario: d.id_usuario,
      titulo: 'Calificación registrada (' + actividad + ' · ' + trimestre + ')',
      mensaje: a.nombre + ' registró "' + actividad + '"' + (idRef ? ' (' + idRef + ')' : '') + ': ' + Number(puntaje.toFixed(2)) + '/10' + (obs ? ' · ' + obs : '.'),
      prioridad: 'normal',
      id_autor: a.id_usuario
    });

    return { mensaje: 'Calificación registrada.', id_calif: idCalif };
  });
}

function eliminarCalificacionExtra(d) {
  admin(d.token);
  const idCalif = String(d.id_calif || '').trim();
  if (!idCalif) throw new Error('ID de calificación requerido');
  if (idCalif.indexOf('KROT-') === 0) {
    throw new Error('Las calificaciones de rotación (KROT-*) se gestionan desde el módulo de Rotaciones.');
  }
  if (idCalif.indexOf('KACT-') === 0) {
    throw new Error('Las calificaciones de actividades de coordinación (KACT-*) se gestionan desde el módulo de Actividades.');
  }
  return conBloqueo(() => {
    const ex = filas('Calificaciones').find(x => x.id_calif === idCalif);
    if (!ex) throw new Error('Registro de calificación no encontrado');
    hoja('Calificaciones').deleteRow(ex._fila);
    delete _MEM_FILAS['Calificaciones'];
    return 'Calificación eliminada.';
  });
}

function registrarEvaluacion(d) {
  const a = admin(d.token);
  if (!d.id_usuario) throw new Error('ID de residente requerido');
  const periodos = ['junio', 'septiembre', 'noviembre', 'febrero'];
  const grados = ['R1', 'R2', 'R3'];
  const periodo = String(d.periodo || '').trim().toLowerCase();
  const grado = String(d.grado || '').trim().toUpperCase();
  if (!periodos.includes(periodo)) throw new Error('Periodo inválido (junio, septiembre, noviembre, febrero)');
  if (!grados.includes(grado)) throw new Error('Grado inválido (R1, R2, R3)');
  if (d.resultado === undefined || String(d.resultado).trim() === '') {
    throw new Error('El resultado es obligatorio');
  }
  const fechaAp = normalizarFechaISO(d.fecha_aplicacion) || fechaHoyISO();
  const cicloVal = String(d.ciclo || '').trim() || calcularCicloResidencia(fechaAp);
  return conBloqueo(() => {
    let idEval = String(d.id_eval || '').trim();
    const rowEv = {
      periodo: periodo,
      grado: grado,
      temas: d.temas || '',
      fecha_aplicacion: fechaAp,
      id_usuario: d.id_usuario,
      resultado: d.resultado,
      ciclo: cicloVal
    };
    if (idEval) {
      const ex = filas('Evaluaciones_trimestrales').find(x => x.id_eval === idEval);
      if (ex) {
        actualizar('Evaluaciones_trimestrales', ex._fila, rowEv);
      } else {
        agregarFilaPorEncabezado('Evaluaciones_trimestrales', ['id_eval', 'periodo', 'grado', 'temas', 'fecha_aplicacion', 'id_usuario', 'resultado', 'ciclo'], Object.assign({ id_eval: idEval }, rowEv));
      }
    } else {
      idEval = 'EV' + Date.now();
      agregarFilaPorEncabezado('Evaluaciones_trimestrales', ['id_eval', 'periodo', 'grado', 'temas', 'fecha_aplicacion', 'id_usuario', 'resultado', 'ciclo'], Object.assign({ id_eval: idEval }, rowEv));
    }
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'evaluaciones',
      ref_id: d.id_usuario,
      destinatario: d.id_usuario,
      titulo: 'Evaluación trimestral registrada (' + periodo + ' · ' + grado + ')',
      mensaje: a.nombre + ' registró tu calificación del periodo ' + periodo + ' (' + grado + '): ' + d.resultado + (d.temas ? ' · Temas: ' + d.temas : ''),
      prioridad: 'normal',
      id_autor: a.id_usuario
    });
    return { mensaje: 'Evaluación trimestral registrada.', id: idEval };
  });
}

function eliminarEvaluacion(d) {
  admin(d.token);
  if (!d.id_eval) throw new Error('ID de evaluación requerido');
  return conBloqueo(() => {
    const ev = filas('Evaluaciones_trimestrales').find(x => x.id_eval === d.id_eval);
    if (!ev) throw new Error('Evaluación no encontrada');
    hoja('Evaluaciones_trimestrales').deleteRow(ev._fila);
    delete _MEM_FILAS['Evaluaciones_trimestrales'];
    return 'Evaluación eliminada.';
  });
}

function registrarSancion(d) {
  const a = admin(d.token);
  if (!d.id_usuario) throw new Error('ID de residente requerido');
  const sancionesValidas = ['llamada de atención', 'extrañamiento', 'nota mala', 'expulsión'];
  const sancion = String(d.sancion || '').trim().toLowerCase();
  if (!sancionesValidas.includes(sancion)) throw new Error('Tipo de sanción no válido');

  return conBloqueo(() => {
    const previas = filas('Historial_disciplinario').filter(
      h => !esEjemplo(h.id_registro) && h.id_usuario === d.id_usuario && String(h.sancion || '').trim().toLowerCase() === sancion
    ).length;
    const numeroEnNivel = previas + 1;
    const idReg = 'HD' + Date.now();
    hoja('Historial_disciplinario').appendRow([
      idReg,
      d.id_usuario,
      d.fecha || fechaHoyISO(),
      d.id_revision || '',
      d.id_categoria || 'C07',
      sancion,
      numeroEnNivel,
      d.observacion || '',
      a.id_usuario
    ]);
    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'disciplina',
      ref_id: d.id_usuario,
      destinatario: d.id_usuario,
      titulo: 'Registro disciplinario: ' + sancion,
      mensaje: a.nombre + ' registró "' + sancion + '" (#' + numeroEnNivel + ') en tu expediente' + (d.observacion ? ' · ' + d.observacion : '.'),
      prioridad: 'urgente',
      id_autor: a.id_usuario
    });
    return { mensaje: 'Registro disciplinario guardado en el expediente.', id: idReg, numero_en_nivel: numeroEnNivel };
  });
}

function eliminarSancion(d) {
  admin(d.token);
  if (!d.id_registro) throw new Error('ID de registro requerido');
  return conBloqueo(() => {
    const reg = filas('Historial_disciplinario').find(x => x.id_registro === d.id_registro);
    if (!reg) throw new Error('Registro no encontrado');
    hoja('Historial_disciplinario').deleteRow(reg._fila);
    return 'Registro disciplinario eliminado.';
  });
}

/* ================================================================
   MÓDULO DE TESIS DE TITULACIÓN (FASE 4)
   Cumplimiento NOM-001-SSA-2023 · NOM-012-SSA3-2012 · NOM-004-SSA3-2012
   3 frentes obligatorios + candado ético + Drive por residente + avance real
================================================================ */
const FASES_TESIS_VALIDAS = [
  'elección de tema',
  'protocolo',
  'comités CI/CEI',
  'recolección y análisis',
  'redacción',
  'antiplagio y votos',
  'lista para defensa / titulada'
];

const FASES_TESIS_POST_COMITES = [
  'recolección y análisis',
  'redacción',
  'antiplagio y votos',
  'lista para defensa / titulada'
];

const DISENOS_TESIS = [
  'Cuasiexperimental de mejora continua (PHVA / PDSA)',
  'Lean Six Sigma / DMAIC',
  'Control Estadístico de Procesos (CEP)',
  'Observacional transversal',
  'Cohorte',
  'Casos y controles',
  'Ensayo clínico / experimental',
  'Revisión sistemática / metaanálisis',
  'Estudio cualitativo / mixto',
  'Otro'
];

const GUIAS_REPORTE_TESIS = [
  'SQUIRE 2.0',
  'STROBE',
  'CONSORT',
  'PRISMA',
  'CARE',
  'SRQR / COREQ',
  'Otra'
];

const NIVELES_RIESGO_RLGS = [
  { id: 'sin_riesgo', label: 'Sin riesgo (Art. 17 Fracc. I)', desc: 'Estudios documentales, retrospectivos o encuestas sin intervención ni identificación sensible.' },
  { id: 'riesgo_minimo', label: 'Riesgo mínimo (Art. 17 Fracc. II)', desc: 'Procedimientos comunes en exámenes físicos/psicológicos o intervención de mejora no invasiva.' },
  { id: 'riesgo_mayor', label: 'Riesgo mayor al mínimo (Art. 17 Fracc. III)', desc: 'Probabilidad de afectar al sujeto; requiere vigilancia estrecha y consentimiento informado formal.' }
];

const ESTATUS_DEFENSA_TESIS = [
  { id: 'sin_programar', label: 'Sin programar' },
  { id: 'programada', label: 'Programada' },
  { id: 'aprobada', label: 'Aprobada' },
  { id: 'aprobada_mencion', label: 'Aprobada con mención honorífica' },
  { id: 'reprogramada', label: 'Reprogramada / pendiente' }
];

const SECCIONES_TESIS_CATALOGO = [
  {
    key: 's1',
    num: 1,
    titulo: 'Páginas preliminares',
    desc_tesis: 'Portada oficial, firmas/votos, índices, Resumen español + Abstract inglés con 3–5 palabras clave DeCS/MeSH.',
    desc_articulo: 'Portada/datos de revista indexada, autores/afiliaciones, Resumen español + Abstract inglés con 3–5 palabras clave DeCS/MeSH.'
  },
  {
    key: 's2',
    num: 2,
    titulo: 'Marco teórico y antecedentes',
    desc_tesis: 'Sustento conceptual, normativa aplicable y revisión crítica de evidencia previa.',
    desc_articulo: 'Introducción y estado del arte orientado a la brecha de calidad o conocimiento.'
  },
  {
    key: 's3',
    num: 3,
    titulo: 'Planteamiento del problema (PICO/FINER) y justificación',
    desc_tesis: 'Pregunta estructurada PICO/FINER, magnitud, trascendencia, factibilidad y vulnerabilidad.',
    desc_articulo: 'Objetivo y justificación clínica/operativa (equivalente a cierre de Introducción).'
  },
  {
    key: 's4',
    num: 4,
    titulo: 'Hipótesis y objetivos (general y específicos)',
    desc_tesis: 'Objetivo general, específicos e hipótesis (o marcar "No aplica" si es estudio descriptivo con justificación).',
    desc_articulo: 'Objetivo principal y secundarios / hipótesis de estudio (o marcar "No aplica" con justificación).',
    permite_na_hipotesis: true
  },
  {
    key: 's5',
    num: 5,
    titulo: 'Material y métodos',
    desc_tesis: 'Diseño, sede, criterios, tamaño de muestra, operacionalización de variables, instrumentos, análisis estadístico y ética.',
    desc_articulo: 'Métodos conforme a guía de reporte (SQUIRE 2.0/STROBE/CONSORT/PRISMA), variables, análisis y consideraciones éticas.'
  },
  {
    key: 's6',
    num: 6,
    titulo: 'Resultados',
    desc_tesis: 'Texto narrativo, tablas y figuras (series de tiempo/gráficos SPC si es mejora continua).',
    desc_articulo: 'Resultados principales, tablas y figuras listas para publicación.'
  },
  {
    key: 's7',
    num: 7,
    titulo: 'Discusión',
    desc_tesis: 'Contraste con literatura, fortalezas, sesgos, limitaciones y validez externa.',
    desc_articulo: 'Interpretación, comparación con evidencia, fortalezas, sesgos y limitaciones.'
  },
  {
    key: 's8',
    num: 8,
    titulo: 'Conclusiones y recomendaciones operativas/clínicas',
    desc_tesis: 'Conclusiones alineadas a objetivos y recomendaciones accionables para la sede hospitalaria.',
    desc_articulo: 'Conclusiones concretas e implicaciones para la práctica y calidad clínica.'
  },
  {
    key: 's9',
    num: 9,
    titulo: 'Referencias bibliográficas',
    desc_tesis: 'Citas en formato Vancouver o APA 7 consistentes y vigentes.',
    desc_articulo: 'Referencias conforme a las instrucciones para autores de la revista (Vancouver / APA 7).'
  },
  {
    key: 's10',
    num: 10,
    titulo: 'Anexos',
    desc_tesis: 'Oficios CI/CEI, consentimiento/dispensa, instrumentos, autorización de uso de datos y cronograma.',
    desc_articulo: 'Material suplementario, aprobación CI/CEI, checklist de guía de reporte y formatos éticos.'
  }
];

const CATALOGO_DOCS_TESIS = [
  // Frente 1 — Ético y Regulatorio
  { clave: 'dictamen_ci', prefijo: 'F1-CI', frente: 1, titulo: 'Dictamen aprobatorio Comité de Investigación (CI)', obligatorio: true, candado_etico: true, multiple: false },
  { clave: 'dictamen_cei', prefijo: 'F1-CEI', frente: 1, titulo: 'Dictamen aprobatorio Comité de Ética en Investigación (CEI)', obligatorio: true, candado_etico: true, multiple: false },
  { clave: 'dictamen_cb', prefijo: 'F1-CB', frente: 1, titulo: 'Dictamen aprobatorio Comité de Bioseguridad (CB)', obligatorio: false, condicional: 'bioseguridad', candado_etico: true, multiple: false },
  { clave: 'consentimiento_dispensa', prefijo: 'F1-CONSENT', frente: 1, titulo: 'Consentimiento informado o Carta de dispensa ante CEI', obligatorio: true, candado_etico: true, multiple: false },
  { clave: 'declaratoria_nom004', prefijo: 'F1-NOM004', frente: 1, titulo: 'Carta compromiso de confidencialidad, anonimización (NOM-004) y no conflicto de interés', obligatorio: true, candado_etico: true, multiple: false },
  { clave: 'reporte_antiplagio', prefijo: 'F1-ANTIPLAGIO', frente: 1, titulo: 'Reporte oficial de originalidad (Antiplagio)', obligatorio: true, candado_etico: false, multiple: false },
  // Frente 2 — Estructura Documental y Drive
  { clave: 'protocolo_archivo', prefijo: 'F2-PROTOCOLO', frente: 2, titulo: 'Protocolo de investigación (PDF/DOCX)', obligatorio: true, multiple: false },
  { clave: 'manuscrito_final', prefijo: 'F2-MANUSCRITO', frente: 2, titulo: 'Manuscrito final de Tesis / Artículo completo (PDF/DOCX)', obligatorio: true, multiple: false },
  { clave: 'carta_aceptacion_articulo', prefijo: 'F2-ARTICULO', frente: 2, titulo: 'Carta oficial de aceptación o publicación como primer autor', obligatorio: false, condicional: 'articulo', multiple: false },
  { clave: 'avance_fase', prefijo: 'F2-AVANCE', frente: 2, titulo: 'Avance parcial / borrador formativo por fase', obligatorio: false, multiple: true },
  // Frente 3 — Liberación Académica y Defensa
  { clave: 'carta_conclusion_ci', prefijo: 'F3-CONCLUSION-CI', frente: 3, titulo: 'Carta de conclusión ante Comité de Investigación', obligatorio: true, multiple: false },
  { clave: 'liberacion_ensenanza', prefijo: 'F3-ENSENANZA', frente: 3, titulo: 'Constancia de liberación de Jefatura de Enseñanza', obligatorio: true, multiple: false },
  { clave: 'votos_aprobatorios', prefijo: 'F3-VOTOS', frente: 3, titulo: 'Votos aprobatorios firmados por sinodales / jurado', obligatorio: true, multiple: false },
  { clave: 'constancia_creditos', prefijo: 'F3-CREDITOS', frente: 3, titulo: 'Constancia de término / 100% de créditos', obligatorio: true, multiple: false },
  { clave: 'acta_examen_grado', prefijo: 'F3-ACTA-GRADO', frente: 3, titulo: 'Acta de examen profesional / defensa de grado', obligatorio: false, condicional: 'titulada', multiple: false },
  { clave: 'constancia_congreso', prefijo: 'F3-CONGRESO', frente: 3, titulo: 'Constancia de presentación en congreso o cartel científico', obligatorio: false, multiple: false },
  { clave: 'oficio_implementacion', prefijo: 'F3-IMPLEMENTACION', frente: 3, titulo: 'Oficio de implementación operativa del proyecto de mejora', obligatorio: false, multiple: false }
];

const COLUMNAS_TESIS_BASE = [
  'id_tesis',
  'id_usuario',
  'linea_investigacion',
  'fase',
  'avance_pct',
  'fecha_siguiente_entrega',
  'asesor',
  'observaciones',
  'titulo',
  'modalidad',
  'diseno_metodologico',
  'guia_reporte',
  'candado_etico_ok',
  'estatus_titulacion',
  'drive_folder_id',
  'drive_folder_url',
  'tesis_json',
  'actualizado_en',
  'actualizado_por'
];

function obtenerCatalogoTesis_() {
  return {
    fases: FASES_TESIS_VALIDAS,
    fases_post_comites: FASES_TESIS_POST_COMITES,
    disenos: DISENOS_TESIS,
    guias_reporte: GUIAS_REPORTE_TESIS,
    niveles_riesgo: NIVELES_RIESGO_RLGS,
    estatus_defensa: ESTATUS_DEFENSA_TESIS,
    secciones: SECCIONES_TESIS_CATALOGO,
    documentos: CATALOGO_DOCS_TESIS,
    umbral_antiplagio_default: 20
  };
}

function normalizarFaseTesis_(val) {
  const s = String(val || '').trim();
  const low = s.toLowerCase();
  if (low === 'definición' || low === 'definicion' || low === 'elección de tema' || low === 'eleccion de tema') return 'elección de tema';
  if (low === 'protocolo') return 'protocolo';
  if (low === 'comités ci/cei' || low === 'comites ci/cei' || low === 'ci/cei') return 'comités CI/CEI';
  if (low === 'recolección' || low === 'recoleccion' || low === 'análisis' || low === 'analisis' || low === 'recolección y análisis' || low === 'recoleccion y analisis') return 'recolección y análisis';
  if (low === 'redacción' || low === 'redaccion') return 'redacción';
  if (low === 'antiplagio y votos' || low === 'votos' || low === 'antiplagio') return 'antiplagio y votos';
  if (low === 'entregada' || low === 'lista para defensa / titulada' || low === 'lista para defensa' || low === 'titulada') return 'lista para defensa / titulada';
  if (FASES_TESIS_VALIDAS.includes(s)) return s;
  return 'elección de tema';
}

function crearEstructuraTesisJsonDefault_() {
  const secciones = {};
  SECCIONES_TESIS_CATALOGO.forEach(s => {
    secciones[s.key] = {
      completada: false,
      hipotesis_no_aplica: false,
      nota_residente: '',
      estatus_rev: 'pendiente',
      comentario_rev: '',
      revisado_por: '',
      revisado_nombre: '',
      revisado_en: ''
    };
  });
  return {
    modalidad: 'tradicional',
    diseno_metodologico: '',
    guia_reporte: '',
    revista_articulo: {
      revista: '',
      indexacion: '',
      estatus_editorial: '',
      doi_url: ''
    },
    director: {
      id_usuario: '',
      nombre: '',
      especialidad_cedula: '',
      adscripcion: ''
    },
    asesor_metodologico: {
      requerido: false,
      id_usuario: '',
      nombre: '',
      especialidad_cedula: '',
      adscripcion: ''
    },
    frente1: {
      ci_folio: '',
      ci_fecha: '',
      cei_folio: '',
      cei_fecha: '',
      bioseguridad_aplica: false,
      cb_folio: '',
      cb_fecha: '',
      nivel_riesgo: '',
      justificacion_riesgo: '',
      checklist_nom004: {
        confidencialidad: false,
        anonimizacion: false,
        sin_conflicto: false,
        financiamiento_declarado: false
      },
      financiamiento_detalle: '',
      antiplagio: {
        porcentaje: null,
        umbral_max: 20,
        herramienta: '',
        fecha: ''
      }
    },
    secciones: secciones,
    frente3: {
      defensa_fecha: '',
      defensa_estatus: 'sin_programar',
      sinodales: '',
      resultado_nota: ''
    },
    documentos: [],
    historial_revisiones: []
  };
}

function parsearTesisJson_(raw) {
  const base = crearEstructuraTesisJsonDefault_();
  if (!raw) return base;
  let parsed = null;
  if (typeof raw === 'object') {
    parsed = raw;
  } else {
    try { parsed = JSON.parse(String(raw)); } catch (_) { parsed = null; }
  }
  if (!parsed || typeof parsed !== 'object') return base;

  base.modalidad = String(parsed.modalidad || 'tradicional').trim().toLowerCase() === 'articulo' ? 'articulo' : 'tradicional';
  base.diseno_metodologico = String(parsed.diseno_metodologico || '').trim();
  base.guia_reporte = String(parsed.guia_reporte || '').trim();
  if (parsed.revista_articulo && typeof parsed.revista_articulo === 'object') {
    base.revista_articulo = {
      revista: String(parsed.revista_articulo.revista || '').trim(),
      indexacion: String(parsed.revista_articulo.indexacion || '').trim(),
      estatus_editorial: String(parsed.revista_articulo.estatus_editorial || '').trim(),
      doi_url: String(parsed.revista_articulo.doi_url || '').trim()
    };
  }
  if (parsed.director && typeof parsed.director === 'object') {
    base.director = {
      id_usuario: String(parsed.director.id_usuario || '').trim(),
      nombre: String(parsed.director.nombre || '').trim(),
      especialidad_cedula: String(parsed.director.especialidad_cedula || '').trim(),
      adscripcion: String(parsed.director.adscripcion || '').trim()
    };
  }
  if (parsed.asesor_metodologico && typeof parsed.asesor_metodologico === 'object') {
    base.asesor_metodologico = {
      requerido: Boolean(parsed.asesor_metodologico.requerido),
      id_usuario: String(parsed.asesor_metodologico.id_usuario || '').trim(),
      nombre: String(parsed.asesor_metodologico.nombre || '').trim(),
      especialidad_cedula: String(parsed.asesor_metodologico.especialidad_cedula || '').trim(),
      adscripcion: String(parsed.asesor_metodologico.adscripcion || '').trim()
    };
  }
  if (parsed.frente1 && typeof parsed.frente1 === 'object') {
    const f1 = parsed.frente1;
    const chk = (f1.checklist_nom004 && typeof f1.checklist_nom004 === 'object') ? f1.checklist_nom004 : {};
    const ap = (f1.antiplagio && typeof f1.antiplagio === 'object') ? f1.antiplagio : {};
    const pctRaw = ap.porcentaje;
    const pctVal = (pctRaw !== '' && pctRaw !== null && pctRaw !== undefined && !isNaN(Number(pctRaw))) ? Number(pctRaw) : null;
    const umbRaw = ap.umbral_max;
    const umbVal = (umbRaw !== '' && umbRaw !== null && umbRaw !== undefined && !isNaN(Number(umbRaw)) && Number(umbRaw) > 0 && Number(umbRaw) <= 100) ? Number(umbRaw) : 20;
    base.frente1 = {
      ci_folio: String(f1.ci_folio || '').trim(),
      ci_fecha: normalizarFechaISO(f1.ci_fecha || ''),
      cei_folio: String(f1.cei_folio || '').trim(),
      cei_fecha: normalizarFechaISO(f1.cei_fecha || ''),
      bioseguridad_aplica: Boolean(f1.bioseguridad_aplica),
      cb_folio: String(f1.cb_folio || '').trim(),
      cb_fecha: normalizarFechaISO(f1.cb_fecha || ''),
      nivel_riesgo: ['sin_riesgo', 'riesgo_minimo', 'riesgo_mayor'].includes(String(f1.nivel_riesgo || '').trim()) ? String(f1.nivel_riesgo).trim() : '',
      justificacion_riesgo: String(f1.justificacion_riesgo || '').trim(),
      checklist_nom004: {
        confidencialidad: Boolean(chk.confidencialidad),
        anonimizacion: Boolean(chk.anonimizacion),
        sin_conflicto: Boolean(chk.sin_conflicto),
        financiamiento_declarado: Boolean(chk.financiamiento_declarado)
      },
      financiamiento_detalle: String(f1.financiamiento_detalle || '').trim(),
      antiplagio: {
        porcentaje: pctVal,
        umbral_max: umbVal,
        herramienta: String(ap.herramienta || '').trim(),
        fecha: normalizarFechaISO(ap.fecha || '')
      }
    };
  }
  if (parsed.secciones && typeof parsed.secciones === 'object') {
    SECCIONES_TESIS_CATALOGO.forEach(s => {
      const pSec = parsed.secciones[s.key];
      if (pSec && typeof pSec === 'object') {
        const est = String(pSec.estatus_rev || 'pendiente').trim().toLowerCase();
        base.secciones[s.key] = {
          completada: Boolean(pSec.completada),
          hipotesis_no_aplica: s.permite_na_hipotesis ? Boolean(pSec.hipotesis_no_aplica) : false,
          nota_residente: String(pSec.nota_residente || '').trim(),
          estatus_rev: ['pendiente', 'en_revision', 'aprobado', 'correccion'].includes(est) ? est : 'pendiente',
          comentario_rev: String(pSec.comentario_rev || '').trim(),
          revisado_por: String(pSec.revisado_por || '').trim(),
          revisado_nombre: String(pSec.revisado_nombre || '').trim(),
          revisado_en: String(pSec.revisado_en || '').trim()
        };
      }
    });
  }
  if (parsed.frente3 && typeof parsed.frente3 === 'object') {
    const f3 = parsed.frente3;
    const estDef = String(f3.defensa_estatus || 'sin_programar').trim();
    base.frente3 = {
      defensa_fecha: normalizarFechaISO(f3.defensa_fecha || ''),
      defensa_estatus: ESTATUS_DEFENSA_TESIS.some(x => x.id === estDef) ? estDef : 'sin_programar',
      sinodales: String(f3.sinodales || '').trim(),
      resultado_nota: String(f3.resultado_nota || '').trim()
    };
  }
  if (Array.isArray(parsed.documentos)) {
    base.documentos = parsed.documentos.filter(doc => doc && typeof doc === 'object' && doc.clave_doc).map(doc => {
      const est = String(doc.estatus_rev || 'en_revision').trim().toLowerCase();
      return {
        id_doc: String(doc.id_doc || ('TDOC-' + Date.now())),
        clave_doc: String(doc.clave_doc),
        titulo: String(doc.titulo || doc.nombre_archivo || doc.clave_doc),
        nombre_archivo: String(doc.nombre_archivo || doc.titulo || 'documento'),
        url: String(doc.url || ''),
        drive_file_id: String(doc.drive_file_id || ''),
        fecha: String(doc.fecha || ''),
        subido_por: String(doc.subido_por || ''),
        subido_nombre: String(doc.subido_nombre || ''),
        comentario: String(doc.comentario || ''),
        estatus_rev: ['pendiente', 'en_revision', 'aprobado', 'correccion'].includes(est) ? est : 'en_revision',
        comentario_rev: String(doc.comentario_rev || ''),
        revisado_por: String(doc.revisado_por || ''),
        revisado_nombre: String(doc.revisado_nombre || ''),
        revisado_en: String(doc.revisado_en || '')
      };
    });
  }
  if (Array.isArray(parsed.historial_revisiones)) {
    base.historial_revisiones = parsed.historial_revisiones.slice(0, 120);
  }
  return base;
}

function esAsesorTesis_(usuario, rowTesis, tj) {
  if (!usuario) return false;
  const uid = String(usuario.id_usuario || usuario.id || '').trim();
  if (!uid) return false;
  if (rowTesis && String(rowTesis.asesor || '').trim() === uid) return true;
  if (tj && tj.director && String(tj.director.id_usuario || '').trim() === uid) return true;
  if (tj && tj.asesor_metodologico && String(tj.asesor_metodologico.id_usuario || '').trim() === uid) return true;
  return false;
}

function obtenerOCrearCarpetaTesisResidente_(usuarioObj, folderIdExistente) {
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  if (folderIdExistente) {
    try {
      const fExist = DriveApp.getFolderById(String(folderIdExistente));
      if (fExist) return { folder: fExist, id: fExist.getId(), url: fExist.getUrl() };
    } catch (_) {}
  }
  const raizTesis = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_TESIS);
  const gradoLbl = String((usuarioObj && (usuarioObj.grado || usuarioObj.rol)) || 'Residente').replace(/[\\/:*?"<>|]/g, '_').trim();
  const nomLbl = String((usuarioObj && usuarioObj.nombre) || 'Residente').replace(/[\\/:*?"<>|]/g, '_').trim();
  const nombreSub = gradoLbl + ' - ' + nomLbl;
  const carpRes = obtenerOCrearCarpetaDrive(raizTesis, nombreSub);
  return { folder: carpRes, id: carpRes.getId(), url: carpRes.getUrl() };
}

function evaluarResumenTesis_(rowTesis, tj, usuarioObj, hoyISO) {
  const hoy = hoyISO || fechaHoyISO();
  const docs = (tj && Array.isArray(tj.documentos)) ? tj.documentos : [];
  const docPorClave = {};
  docs.forEach(d => {
    if (d.clave_doc !== 'avance_fase' && !docPorClave[d.clave_doc]) docPorClave[d.clave_doc] = d;
  });
  const docValido = clave => {
    const d = docPorClave[clave];
    return Boolean(d && d.url && d.estatus_rev !== 'correccion');
  };
  const docAprobado = clave => {
    const d = docPorClave[clave];
    return Boolean(d && d.url && d.estatus_rev === 'aprobado');
  };

  const titulo = String((rowTesis && rowTesis.titulo) || '').trim();
  const linea = String((rowTesis && rowTesis.linea_investigacion) || '').trim();
  const modalidad = tj.modalidad || 'tradicional';
  const diseno = String(tj.diseno_metodologico || (rowTesis && rowTesis.diseno_metodologico) || '').trim();
  const guia = String(tj.guia_reporte || (rowTesis && rowTesis.guia_reporte) || '').trim();
  const fechaSig = normalizarFechaISO((rowTesis && rowTesis.fecha_siguiente_entrega) || '');
  const estatusTitRow = String((rowTesis && rowTesis.estatus_titulacion) || '').trim().toLowerCase();

  // Contabilizadores reales por frente
  let baseTotal = 0, baseCumpl = 0, baseAprob = 0;
  let f1Total = 0, f1Cumpl = 0, f1Aprob = 0;
  let f2Total = 0, f2Cumpl = 0, f2Aprob = 0;
  let f3Total = 0, f3Cumpl = 0, f3Aprob = 0;
  const faltantesBase = [];
  const faltantesCandado = [];
  const faltantesF1 = [];
  const faltantesF2 = [];
  const faltantesF3 = [];

  // BASE: Ficha técnica
  baseTotal++;
  const fichaOk = Boolean(titulo && linea && modalidad && diseno && guia);
  if (fichaOk) { baseCumpl++; baseAprob++; }
  else faltantesBase.push('Ficha general completa (título, línea, modalidad, diseño y guía de reporte)');

  // BASE: Director de tesis
  baseTotal++;
  const dirOk = Boolean(tj.director.nombre && tj.director.especialidad_cedula && tj.director.adscripcion);
  if (dirOk) { baseCumpl++; baseAprob++; }
  else faltantesBase.push('Datos completos del Director de Tesis (nombre, especialidad/cédula y adscripción)');

  // BASE condicional: Asesor metodológico
  if (tj.asesor_metodologico.requerido) {
    baseTotal++;
    const amOk = Boolean(tj.asesor_metodologico.nombre && tj.asesor_metodologico.especialidad_cedula && tj.asesor_metodologico.adscripcion);
    if (amOk) { baseCumpl++; baseAprob++; }
    else faltantesBase.push('Datos completos del Asesor Metodológico / Estadístico');
  }

  // FRENTE 1 — Candado Ético previo a trabajo de campo
  f1Total++;
  const ciOk = Boolean(tj.frente1.ci_folio && docValido('dictamen_ci'));
  if (ciOk) { f1Cumpl++; if (docAprobado('dictamen_ci')) f1Aprob++; }
  else {
    const det = !tj.frente1.ci_folio ? 'folio' : (docPorClave.dictamen_ci && docPorClave.dictamen_ci.estatus_rev === 'correccion' ? 'corrección' : 'PDF');
    const lbl = 'Dictamen aprobatorio Comité de Investigación CI (' + det + ')';
    faltantesCandado.push(lbl); faltantesF1.push(lbl);
  }

  f1Total++;
  const ceiOk = Boolean(tj.frente1.cei_folio && docValido('dictamen_cei'));
  if (ceiOk) { f1Cumpl++; if (docAprobado('dictamen_cei')) f1Aprob++; }
  else {
    const det = !tj.frente1.cei_folio ? 'folio' : (docPorClave.dictamen_cei && docPorClave.dictamen_cei.estatus_rev === 'correccion' ? 'corrección' : 'PDF');
    const lbl = 'Dictamen aprobatorio Comité de Ética en Investigación CEI (' + det + ')';
    faltantesCandado.push(lbl); faltantesF1.push(lbl);
  }

  if (tj.frente1.bioseguridad_aplica) {
    f1Total++;
    const cbOk = Boolean(tj.frente1.cb_folio && docValido('dictamen_cb'));
    if (cbOk) { f1Cumpl++; if (docAprobado('dictamen_cb')) f1Aprob++; }
    else {
      const lbl = 'Dictamen Comité de Bioseguridad CB (folio + PDF)';
      faltantesCandado.push(lbl); faltantesF1.push(lbl);
    }
  }

  f1Total++;
  const riesgoOk = Boolean(
    ['sin_riesgo', 'riesgo_minimo', 'riesgo_mayor'].includes(tj.frente1.nivel_riesgo) &&
    tj.frente1.justificacion_riesgo
  );
  if (riesgoOk) { f1Cumpl++; f1Aprob++; }
  else {
    const lbl = 'Clasificación del nivel de riesgo Art. 17 RLGS con justificación';
    faltantesCandado.push(lbl); faltantesF1.push(lbl);
  }

  f1Total++;
  const consentOk = docValido('consentimiento_dispensa');
  if (consentOk) { f1Cumpl++; if (docAprobado('consentimiento_dispensa')) f1Aprob++; }
  else {
    const lbl = 'Consentimiento informado o Carta de dispensa ante CEI (PDF)';
    faltantesCandado.push(lbl); faltantesF1.push(lbl);
  }

  f1Total++;
  const chk = tj.frente1.checklist_nom004;
  const chkOk = Boolean(chk.confidencialidad && chk.anonimizacion && chk.sin_conflicto && chk.financiamiento_declarado);
  const nomOk = Boolean(chkOk && docValido('declaratoria_nom004'));
  if (nomOk) { f1Cumpl++; if (docAprobado('declaratoria_nom004')) f1Aprob++; }
  else {
    const lbl = !chkOk
      ? 'Checklist completo de confidencialidad, anonimización NOM-004, conflicto de interés y financiamiento'
      : 'Carta declaratoria firmada NOM-004 / conflicto de interés (PDF)';
    faltantesCandado.push(lbl); faltantesF1.push(lbl);
  }

  const candadoEticoOk = faltantesCandado.length === 0;

  // FRENTE 1 — Antiplagio (bloquea defensa/titulación, NO recolección)
  f1Total++;
  const apPct = tj.frente1.antiplagio.porcentaje;
  const apUmbral = Number(tj.frente1.antiplagio.umbral_max || 20);
  const apTienePct = apPct !== null && apPct !== '' && !isNaN(Number(apPct)) && Number(apPct) >= 0;
  const antiplagioExcedido = Boolean(apTienePct && Number(apPct) > apUmbral);
  const antiplagioOk = Boolean(apTienePct && Number(apPct) <= apUmbral && docValido('reporte_antiplagio'));
  if (antiplagioOk) { f1Cumpl++; if (docAprobado('reporte_antiplagio')) f1Aprob++; }
  else {
    const lbl = antiplagioExcedido
      ? ('Similitud antiplagio (' + Number(apPct) + '%) supera el umbral permitido (≤ ' + apUmbral + '%)')
      : (!apTienePct ? 'Porcentaje y reporte PDF de antiplagio (≤ ' + apUmbral + '%)' : 'Reporte PDF oficial de antiplagio');
    faltantesF1.push(lbl);
  }

  // FRENTE 2 — Protocolo + 10 secciones + Manuscrito final (+ Carta artículo si aplica)
  f2Total++;
  if (docValido('protocolo_archivo')) { f2Cumpl++; if (docAprobado('protocolo_archivo')) f2Aprob++; }
  else faltantesF2.push('Protocolo de investigación (PDF/DOCX en Drive)');

  let seccionesCumpl = 0;
  let seccionesAprob = 0;
  let seccionesEnRevision = 0;
  let seccionesEnCorreccion = 0;
  SECCIONES_TESIS_CATALOGO.forEach(s => {
    f2Total++;
    const sec = tj.secciones[s.key] || {};
    const naHipOk = Boolean(s.permite_na_hipotesis && sec.hipotesis_no_aplica && String(sec.nota_residente || '').trim());
    const secCompleta = Boolean(sec.completada || naHipOk);
    if (sec.estatus_rev === 'en_revision') seccionesEnRevision++;
    if (sec.estatus_rev === 'correccion') seccionesEnCorreccion++;
    if (secCompleta && sec.estatus_rev !== 'correccion') {
      f2Cumpl++; seccionesCumpl++;
      if (sec.estatus_rev === 'aprobado') { f2Aprob++; seccionesAprob++; }
    } else {
      faltantesF2.push('Sección ' + s.num + ': ' + s.titulo + (sec.estatus_rev === 'correccion' ? ' (en corrección)' : ''));
    }
  });

  f2Total++;
  if (docValido('manuscrito_final')) { f2Cumpl++; if (docAprobado('manuscrito_final')) f2Aprob++; }
  else faltantesF2.push(modalidad === 'articulo' ? 'Manuscrito completo del artículo científico (PDF/DOCX)' : 'Manuscrito final de Tesis (PDF/DOCX)');

  if (modalidad === 'articulo') {
    f2Total++;
    const artOk = Boolean(docValido('carta_aceptacion_articulo') && tj.revista_articulo.revista);
    if (artOk) { f2Cumpl++; if (docAprobado('carta_aceptacion_articulo')) f2Aprob++; }
    else faltantesF2.push('Carta de aceptación/publicación como 1er autor y nombre de revista indexada');
  }

  // FRENTE 3 — Liberación académica y defensa
  const f3Docs = [
    ['carta_conclusion_ci', 'Carta de conclusión ante Comité de Investigación'],
    ['liberacion_ensenanza', 'Constancia de liberación de Jefatura de Enseñanza'],
    ['votos_aprobatorios', 'Votos aprobatorios firmados por sinodales/jurado'],
    ['constancia_creditos', 'Constancia de término / 100% de créditos']
  ];
  f3Docs.forEach(pair => {
    f3Total++;
    if (docValido(pair[0])) { f3Cumpl++; if (docAprobado(pair[0])) f3Aprob++; }
    else faltantesF3.push(pair[1] + ' (PDF)');
  });

  f3Total++;
  const defOk = Boolean(tj.frente3.defensa_fecha && ['programada', 'aprobada', 'aprobada_mencion'].includes(tj.frente3.defensa_estatus));
  if (defOk) { f3Cumpl++; f3Aprob++; }
  else faltantesF3.push('Fecha y estatus de defensa de grado');

  // Totales y porcentajes reales
  const total = baseTotal + f1Total + f2Total + f3Total;
  const cumplidos = baseCumpl + f1Cumpl + f2Cumpl + f3Cumpl;
  const aprobados = baseAprob + f1Aprob + f2Aprob + f3Aprob;
  const avancePct = total > 0 ? Math.round((cumplidos / total) * 100) : 0;
  const aprobadosPct = total > 0 ? Math.round((aprobados / total) * 100) : 0;
  const faltantesTotales = faltantesBase.concat(faltantesF1, faltantesF2, faltantesF3);

  const docsObligEnRev = CATALOGO_DOCS_TESIS.filter(c => {
    const aplica = c.obligatorio || (c.condicional === 'bioseguridad' && tj.frente1.bioseguridad_aplica) || (c.condicional === 'articulo' && modalidad === 'articulo');
    if (!aplica) return false;
    const d = docPorClave[c.clave];
    return Boolean(d && d.estatus_rev === 'en_revision');
  }).length;
  const docsEnRevision = docs.filter(d => d.estatus_rev === 'en_revision').length;
  const docsEnCorreccion = docs.filter(d => d.estatus_rev === 'correccion').length;
  const itemsEnCorreccion = docsEnCorreccion + seccionesEnCorreccion;
  const actaAprobada = docAprobado('acta_examen_grado');
  const actaSubidaValida = docValido('acta_examen_grado');
  const tieneActaGrado = Boolean(docPorClave.acta_examen_grado && docPorClave.acta_examen_grado.url);

  const defensaAprobada = ['aprobada', 'aprobada_mencion'].includes(tj.frente3.defensa_estatus);
  const esTitulada = estatusTitRow === 'titulada' && faltantesTotales.length === 0 && defensaAprobada && actaSubidaValida;
  const entregaVencida = Boolean(fechaSig && fechaSig < hoy && !esTitulada);

  const rolRes = String((usuarioObj && usuarioObj.rol) || '').trim();
  let semaforo = 'en_proceso';
  let semaforoLabel = 'En proceso';
  if (esTitulada) {
    semaforo = 'titulada';
    semaforoLabel = 'Titulada';
  } else if (faltantesTotales.length === 0 && itemsEnCorreccion === 0 && docsObligEnRev === 0 && seccionesEnRevision === 0) {
    semaforo = 'lista_defensa';
    semaforoLabel = 'Lista para titulación';
  } else if (faltantesTotales.length === 0 && itemsEnCorreccion === 0 && (docsObligEnRev > 0 || seccionesEnRevision > 0)) {
    semaforo = 'en_revision_final';
    semaforoLabel = 'En revisión final';
  } else if (entregaVencida || itemsEnCorreccion > 0 || antiplagioExcedido || (rolRes === 'R3' && (!candadoEticoOk || avancePct < 50))) {
    semaforo = 'en_riesgo';
    semaforoLabel = entregaVencida ? 'Atrasada / En riesgo' : (antiplagioExcedido ? 'Similitud excedida' : 'En riesgo / Requiere ajuste');
  } else if (cumplidos === 0 && !titulo) {
    semaforo = 'sin_iniciar';
    semaforoLabel = 'Sin iniciar';
  }

  return {
    total,
    cumplidos,
    aprobados,
    avance_pct: avancePct,
    aprobados_pct: aprobadosPct,
    pct_base: baseTotal ? Math.round((baseCumpl / baseTotal) * 100) : 0,
    pct_frente1: f1Total ? Math.round((f1Cumpl / f1Total) * 100) : 0,
    pct_frente2: f2Total ? Math.round((f2Cumpl / f2Total) * 100) : 0,
    pct_frente3: f3Total ? Math.round((f3Cumpl / f3Total) * 100) : 0,
    secciones_cumplidas: seccionesCumpl,
    secciones_aprobadas: seccionesAprob,
    secciones_en_revision: seccionesEnRevision,
    secciones_en_correccion: seccionesEnCorreccion,
    docs_en_revision: docsEnRevision,
    docs_oblig_en_revision: docsObligEnRev,
    docs_en_correccion: docsEnCorreccion,
    items_en_correccion: itemsEnCorreccion,
    candado_etico_ok: candadoEticoOk,
    ci_cei_ok: Boolean(ciOk && ceiOk),
    antiplagio_ok: antiplagioOk,
    antiplagio_excedido: antiplagioExcedido,
    antiplagio_umbral: apUmbral,
    tiene_acta_grado: tieneActaGrado,
    acta_aprobada: actaAprobada,
    entrega_vencida: entregaVencida,
    faltantes_base: faltantesBase,
    faltantes_candado_etico: faltantesCandado,
    faltantes_frente1: faltantesF1,
    faltantes_frente2: faltantesF2,
    faltantes_frente3: faltantesF3,
    faltantes_totales: faltantesTotales,
    estatus_titulacion: esTitulada ? 'titulada' : (semaforo === 'lista_defensa' ? 'lista_defensa' : 'en_proceso'),
    semaforo,
    semaforo_label: semaforoLabel
  };
}

function construirObjetoTesis_(residenteUsr, rowTesis, mapaUsuarios, hoyISO, viewerUsr) {
  const tj = parsearTesisJson_(rowTesis && rowTesis.tesis_json);
  if (rowTesis) {
    if (!tj.diseno_metodologico && rowTesis.diseno_metodologico) tj.diseno_metodologico = String(rowTesis.diseno_metodologico);
    if (!tj.guia_reporte && rowTesis.guia_reporte) tj.guia_reporte = String(rowTesis.guia_reporte);
    if (rowTesis.modalidad && ['tradicional', 'articulo'].includes(String(rowTesis.modalidad).trim().toLowerCase())) {
      tj.modalidad = String(rowTesis.modalidad).trim().toLowerCase();
    }
    if (!tj.director.nombre && rowTesis.asesor) {
      const uAs = mapaUsuarios[rowTesis.asesor];
      if (uAs) {
        tj.director.id_usuario = uAs.id;
        tj.director.nombre = uAs.nombre;
      } else {
        tj.director.nombre = String(rowTesis.asesor);
      }
    }
  }
  const fase = rowTesis ? normalizarFaseTesis_(rowTesis.fase) : 'elección de tema';
  const resumen = evaluarResumenTesis_(rowTesis || {}, tj, residenteUsr, hoyISO);
  const viewerId = viewerUsr ? (viewerUsr.id_usuario || viewerUsr.id) : '';
  const esAsesor = viewerUsr ? esAsesorTesis_(viewerUsr, rowTesis, tj) : false;

  return {
    id_tesis: (rowTesis && rowTesis.id_tesis) || '',
    id_usuario: residenteUsr.id,
    nombre_residente: residenteUsr.nombre,
    rol_residente: residenteUsr.rol,
    grado_residente: residenteUsr.grado || residenteUsr.rol,
    foto_residente: residenteUsr.foto_perfil || '',
    estado_usuario: residenteUsr.estado || 'activo',
    titulo: String((rowTesis && rowTesis.titulo) || '').trim(),
    linea_investigacion: String((rowTesis && rowTesis.linea_investigacion) || '').trim(),
    modalidad: tj.modalidad,
    diseno_metodologico: tj.diseno_metodologico,
    guia_reporte: tj.guia_reporte,
    fase: fase,
    avance_pct: resumen.avance_pct,
    fecha_siguiente_entrega: normalizarFechaISO((rowTesis && rowTesis.fecha_siguiente_entrega) || ''),
    asesor: String((rowTesis && rowTesis.asesor) || tj.director.id_usuario || tj.director.nombre || '').trim(),
    observaciones: String((rowTesis && rowTesis.observaciones) || '').trim(),
    candado_etico_ok: resumen.candado_etico_ok,
    estatus_titulacion: resumen.estatus_titulacion,
    drive_folder_id: String((rowTesis && rowTesis.drive_folder_id) || '').trim(),
    drive_folder_url: String((rowTesis && rowTesis.drive_folder_url) || '').trim(),
    actualizado_en: String((rowTesis && rowTesis.actualizado_en) || '').trim(),
    actualizado_por: String((rowTesis && rowTesis.actualizado_por) || '').trim(),
    es_propia: viewerId === residenteUsr.id,
    es_asesor: esAsesor,
    detalle: tj,
    resumen: resumen
  };
}

function obtenerTesisTablero_(u, todosUsuarios, hoyISO) {
  if (!u || u.rol === 'rotante') return [];
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const hTesis = hoja('Tesis');
  const rowsTesis = hTesis ? filas('Tesis').filter(r => !esEjemplo(r.id_tesis) && r.id_usuario) : [];
  const rowPorUsuario = {};
  rowsTesis.forEach(r => { rowPorUsuario[String(r.id_usuario)] = r; });

  const mapaUsuarios = {};
  todosUsuarios.forEach(x => { mapaUsuarios[x.id] = x; });

  const residentes = todosUsuarios
    .filter(x => RESIDENTE_ROLES.includes(x.rol) && (x.estado === 'activo' || Boolean(rowPorUsuario[x.id])))
    .sort((a, b) => {
      const ord = { R3: 0, R2: 1, R1: 2 };
      const oa = ord[a.rol] !== undefined ? ord[a.rol] : 9;
      const ob = ord[b.rol] !== undefined ? ord[b.rol] : 9;
      if (oa !== ob) return oa - ob;
      return String(a.nombre || '').localeCompare(String(b.nombre || ''));
    });

  const result = [];
  residentes.forEach(res => {
    const row = rowPorUsuario[res.id] || null;
    const obj = construirObjetoTesis_(res, row, mapaUsuarios, hoyISO, u);
    if (esAdmin || res.id === u.id_usuario || obj.es_asesor) {
      result.push(obj);
    }
  });
  return result;
}

function verificarAccesoTesis_(u) {
  if (u.rol === 'rotante') {
    throw new Error('Los médicos rotantes no tienen acceso al módulo de Tesis.');
  }
}

function buscarOInicializarFilaTesis_(targetId, fieldsBase, u) {
  const existente = hoja('Tesis') ? filas('Tesis').find(r => !esEjemplo(r.id_tesis) && String(r.id_usuario) === String(targetId)) : null;
  if (existente) return existente;
  const idTesis = 'TES-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100);
  const tjDefault = crearEstructuraTesisJsonDefault_();
  const payload = Object.assign({
    id_tesis: idTesis,
    id_usuario: targetId,
    linea_investigacion: '',
    fase: 'elección de tema',
    avance_pct: 0,
    fecha_siguiente_entrega: '',
    asesor: '',
    observaciones: '',
    titulo: '',
    modalidad: 'tradicional',
    diseno_metodologico: '',
    guia_reporte: '',
    candado_etico_ok: 'no',
    estatus_titulacion: 'en_proceso',
    drive_folder_id: '',
    drive_folder_url: '',
    tesis_json: JSON.stringify(tjDefault),
    actualizado_en: fechaHoraActualISO(),
    actualizado_por: u ? u.id_usuario : ''
  }, fieldsBase || {});
  agregarFilaPorEncabezado('Tesis', COLUMNAS_TESIS_BASE, payload);
  delete _MEM_FILAS['Tesis'];
  return filas('Tesis').find(r => r.id_tesis === idTesis);
}

function guardarTesis(d) {
  const u = sesion(d.token);
  verificarAccesoTesis_(u);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const targetId = String(d.id_usuario || u.id_usuario).trim();

  return conBloqueo(() => {
    const targetUser = filas('Usuarios').find(x => !esEjemplo(x.id_usuario) && x.id_usuario === targetId);
    if (!targetUser) throw new Error('Residente no encontrado.');
    if (!RESIDENTE_ROLES.includes(targetUser.rol) && !esAdmin) {
      throw new Error('Solo los residentes (R1–R3) pueden registrar tesis de titulación.');
    }

    const rowPrev = hoja('Tesis') ? filas('Tesis').find(r => !esEjemplo(r.id_tesis) && String(r.id_usuario) === targetId) : null;
    const tj = parsearTesisJson_(rowPrev && rowPrev.tesis_json);
    const esAsesor = esAsesorTesis_(u, rowPrev, tj);
    if (!esAdmin && targetId !== u.id_usuario && !esAsesor) {
      throw new Error('Sin permiso para editar la tesis de otro residente.');
    }
    const esRevisor = esAdmin || (esAsesor && targetId !== u.id_usuario);

    // 1. Campos base (merge parcial)
    const titulo = d.titulo !== undefined ? String(d.titulo || '').trim() : String((rowPrev && rowPrev.titulo) || '').trim();
    const linea = d.linea_investigacion !== undefined ? String(d.linea_investigacion || '').trim() : String((rowPrev && rowPrev.linea_investigacion) || '').trim();
    const fechaSig = d.fecha_siguiente_entrega !== undefined ? normalizarFechaISO(d.fecha_siguiente_entrega) : normalizarFechaISO((rowPrev && rowPrev.fecha_siguiente_entrega) || '');
    const obs = d.observaciones !== undefined ? String(d.observaciones || '').trim() : String((rowPrev && rowPrev.observaciones) || '').trim();
    const modalidad = d.modalidad !== undefined
      ? (String(d.modalidad || '').trim().toLowerCase() === 'articulo' ? 'articulo' : 'tradicional')
      : tj.modalidad;
    const diseno = d.diseno_metodologico !== undefined ? String(d.diseno_metodologico || '').trim() : tj.diseno_metodologico;
    const guia = d.guia_reporte !== undefined ? String(d.guia_reporte || '').trim() : tj.guia_reporte;
    tj.modalidad = modalidad;
    tj.diseno_metodologico = diseno;
    tj.guia_reporte = guia;

    if (d.revista_articulo && typeof d.revista_articulo === 'object') {
      tj.revista_articulo = {
        revista: d.revista_articulo.revista !== undefined ? String(d.revista_articulo.revista || '').trim() : tj.revista_articulo.revista,
        indexacion: d.revista_articulo.indexacion !== undefined ? String(d.revista_articulo.indexacion || '').trim() : tj.revista_articulo.indexacion,
        estatus_editorial: d.revista_articulo.estatus_editorial !== undefined ? String(d.revista_articulo.estatus_editorial || '').trim() : tj.revista_articulo.estatus_editorial,
        doi_url: d.revista_articulo.doi_url !== undefined ? String(d.revista_articulo.doi_url || '').trim() : tj.revista_articulo.doi_url
      };
    }

    if (d.director && typeof d.director === 'object') {
      tj.director = {
        id_usuario: d.director.id_usuario !== undefined ? String(d.director.id_usuario || '').trim() : tj.director.id_usuario,
        nombre: d.director.nombre !== undefined ? String(d.director.nombre || '').trim() : tj.director.nombre,
        especialidad_cedula: d.director.especialidad_cedula !== undefined ? String(d.director.especialidad_cedula || '').trim() : tj.director.especialidad_cedula,
        adscripcion: d.director.adscripcion !== undefined ? String(d.director.adscripcion || '').trim() : tj.director.adscripcion
      };
    }
    if (d.asesor_metodologico && typeof d.asesor_metodologico === 'object') {
      tj.asesor_metodologico = {
        requerido: d.asesor_metodologico.requerido !== undefined ? Boolean(d.asesor_metodologico.requerido) : tj.asesor_metodologico.requerido,
        id_usuario: d.asesor_metodologico.id_usuario !== undefined ? String(d.asesor_metodologico.id_usuario || '').trim() : tj.asesor_metodologico.id_usuario,
        nombre: d.asesor_metodologico.nombre !== undefined ? String(d.asesor_metodologico.nombre || '').trim() : tj.asesor_metodologico.nombre,
        especialidad_cedula: d.asesor_metodologico.especialidad_cedula !== undefined ? String(d.asesor_metodologico.especialidad_cedula || '').trim() : tj.asesor_metodologico.especialidad_cedula,
        adscripcion: d.asesor_metodologico.adscripcion !== undefined ? String(d.asesor_metodologico.adscripcion || '').trim() : tj.asesor_metodologico.adscripcion
      };
    }

    // 2. Frente 1 — Ética y Regulatorio
    if (d.frente1 && typeof d.frente1 === 'object') {
      const f1 = d.frente1;
      if (f1.ci_folio !== undefined) tj.frente1.ci_folio = String(f1.ci_folio || '').trim();
      if (f1.ci_fecha !== undefined) tj.frente1.ci_fecha = normalizarFechaISO(f1.ci_fecha);
      if (f1.cei_folio !== undefined) tj.frente1.cei_folio = String(f1.cei_folio || '').trim();
      if (f1.cei_fecha !== undefined) tj.frente1.cei_fecha = normalizarFechaISO(f1.cei_fecha);
      if (f1.bioseguridad_aplica !== undefined) tj.frente1.bioseguridad_aplica = Boolean(f1.bioseguridad_aplica);
      if (f1.cb_folio !== undefined) tj.frente1.cb_folio = String(f1.cb_folio || '').trim();
      if (f1.cb_fecha !== undefined) tj.frente1.cb_fecha = normalizarFechaISO(f1.cb_fecha);
      if (f1.nivel_riesgo !== undefined) {
        const nr = String(f1.nivel_riesgo || '').trim();
        tj.frente1.nivel_riesgo = ['sin_riesgo', 'riesgo_minimo', 'riesgo_mayor'].includes(nr) ? nr : '';
      }
      if (f1.justificacion_riesgo !== undefined) tj.frente1.justificacion_riesgo = String(f1.justificacion_riesgo || '').trim();
      if (f1.checklist_nom004 && typeof f1.checklist_nom004 === 'object') {
        const c = f1.checklist_nom004;
        if (c.confidencialidad !== undefined) tj.frente1.checklist_nom004.confidencialidad = Boolean(c.confidencialidad);
        if (c.anonimizacion !== undefined) tj.frente1.checklist_nom004.anonimizacion = Boolean(c.anonimizacion);
        if (c.sin_conflicto !== undefined) tj.frente1.checklist_nom004.sin_conflicto = Boolean(c.sin_conflicto);
        if (c.financiamiento_declarado !== undefined) tj.frente1.checklist_nom004.financiamiento_declarado = Boolean(c.financiamiento_declarado);
      }
      if (f1.financiamiento_detalle !== undefined) tj.frente1.financiamiento_detalle = String(f1.financiamiento_detalle || '').trim();
      if (f1.antiplagio && typeof f1.antiplagio === 'object') {
        const ap = f1.antiplagio;
        if (ap.porcentaje !== undefined) {
          if (ap.porcentaje === '' || ap.porcentaje === null) {
            tj.frente1.antiplagio.porcentaje = null;
          } else {
            const pNum = Number(ap.porcentaje);
            if (isNaN(pNum) || pNum < 0 || pNum > 100) throw new Error('El porcentaje de similitud antiplagio debe estar entre 0 y 100.');
            tj.frente1.antiplagio.porcentaje = pNum;
          }
        }
        // Solo coordinación/asesor puede cambiar el umbral máximo permitido
        if (ap.umbral_max !== undefined && esAdmin) {
          const uNum = Number(ap.umbral_max);
          if (isNaN(uNum) || uNum <= 0 || uNum > 100) throw new Error('El umbral máximo de antiplagio debe ser entre 1 y 100%.');
          tj.frente1.antiplagio.umbral_max = uNum;
        }
        if (ap.herramienta !== undefined) tj.frente1.antiplagio.herramienta = String(ap.herramienta || '').trim();
        if (ap.fecha !== undefined) tj.frente1.antiplagio.fecha = normalizarFechaISO(ap.fecha);
      }
    }

    // 3. Frente 2 — 10 secciones (sin auto-aprobación del residente)
    if (d.secciones && typeof d.secciones === 'object') {
      SECCIONES_TESIS_CATALOGO.forEach(s => {
        const inc = d.secciones[s.key];
        if (!inc || typeof inc !== 'object') return;
        const cur = tj.secciones[s.key];
        const prevComp = cur.completada;
        const prevNota = cur.nota_residente;
        const prevNA = cur.hipotesis_no_aplica;
        if (inc.completada !== undefined) cur.completada = Boolean(inc.completada);
        if (s.permite_na_hipotesis && inc.hipotesis_no_aplica !== undefined) {
          cur.hipotesis_no_aplica = Boolean(inc.hipotesis_no_aplica);
        }
        if (inc.nota_residente !== undefined) cur.nota_residente = String(inc.nota_residente || '').trim();

        const cambioContenido = (cur.completada !== prevComp) || (cur.nota_residente !== prevNota) || (cur.hipotesis_no_aplica !== prevNA);
        const cumpleAhora = cur.completada || (s.permite_na_hipotesis && cur.hipotesis_no_aplica && cur.nota_residente !== '');

        if (!esRevisor) {
          // El residente nunca puede auto-aprobarse
          if (!cumpleAhora) {
            cur.estatus_rev = 'pendiente';
          } else if (cur.estatus_rev === 'pendiente' || (cur.estatus_rev === 'correccion' && (cambioContenido || inc.reenviar))) {
            cur.estatus_rev = 'en_revision';
          }
        } else if (inc.estatus_rev && ['pendiente', 'en_revision', 'aprobado', 'correccion'].includes(String(inc.estatus_rev))) {
          cur.estatus_rev = String(inc.estatus_rev);
          cur.revisado_por = u.id_usuario;
          cur.revisado_nombre = u.nombre;
          cur.revisado_en = fechaHoraActualISO();
        }
      });
    }

    // 4. Frente 3 — Defensa de grado
    if (d.frente3 && typeof d.frente3 === 'object') {
      const f3 = d.frente3;
      if (f3.defensa_fecha !== undefined) tj.frente3.defensa_fecha = normalizarFechaISO(f3.defensa_fecha);
      if (f3.defensa_estatus !== undefined) {
        const est = String(f3.defensa_estatus || '').trim();
        if (ESTATUS_DEFENSA_TESIS.some(x => x.id === est)) {
          if (!esAdmin && ['aprobada', 'aprobada_mencion'].includes(est)) {
            throw new Error('Solo la coordinación puede registrar el resultado oficial aprobado de la defensa.');
          }
          tj.frente3.defensa_estatus = est;
        }
      }
      if (f3.sinodales !== undefined) tj.frente3.sinodales = String(f3.sinodales || '').trim();
      if (f3.resultado_nota !== undefined) tj.frente3.resultado_nota = String(f3.resultado_nota || '').trim();
    }

    // Carpeta Drive (se crea al guardar o cuando se solicita)
    let folderId = String((rowPrev && rowPrev.drive_folder_id) || '').trim();
    let folderUrl = String((rowPrev && rowPrev.drive_folder_url) || '').trim();
    if ((!folderId || !folderUrl) && d.crear_carpeta_drive !== false && typeof DriveApp !== 'undefined') {
      const carp = obtenerOCrearCarpetaTesisResidente_(targetUser, folderId);
      folderId = carp.id;
      folderUrl = carp.url;
    }

    // Evaluación real ANTES de validar candados de fase
    const estatusPrev = String((rowPrev && rowPrev.estatus_titulacion) || '').trim().toLowerCase();
    const rowEval = {
      titulo,
      linea_investigacion: linea,
      modalidad,
      diseno_metodologico: diseno,
      guia_reporte: guia,
      fecha_siguiente_entrega: fechaSig,
      estatus_titulacion: estatusPrev
    };
    const hoy = fechaHoyISO();
    const resumenPre = evaluarResumenTesis_(rowEval, tj, targetUser, hoy);

    // 5. Validar transición de fase y candados normativos
    const faseFinal = d.fase !== undefined ? normalizarFaseTesis_(d.fase) : (rowPrev ? normalizarFaseTesis_(rowPrev.fase) : 'elección de tema');
    if (FASES_TESIS_POST_COMITES.includes(faseFinal) && !resumenPre.candado_etico_ok) {
      throw new Error('CANDADO ÉTICO (NOM-012-SSA3-2012): Antes de pasar a "' + faseFinal + '" debes completar: ' + resumenPre.faltantes_candado_etico.join(', ') + '.');
    }
    if (faseFinal === 'lista para defensa / titulada') {
      if (resumenPre.faltantes_totales.length > 0 || resumenPre.items_en_correccion > 0) {
        const msgPend = resumenPre.faltantes_totales.slice(0, 6).join('; ');
        throw new Error('No es posible pasar a "lista para defensa / titulada" mientras existan requisitos pendientes o en corrección: ' + msgPend + (resumenPre.faltantes_totales.length > 6 ? ' (y ' + (resumenPre.faltantes_totales.length - 6) + ' más).' : '.'));
      }
      if (!esRevisor && resumenPre.aprobados < resumenPre.total) {
        throw new Error('Todos los requisitos obligatorios deben estar aprobados por coordinación/asesor antes de pasar a "lista para defensa / titulada".');
      }
    }

    let estatusTitFinal = estatusPrev === 'titulada' ? 'titulada' : 'en_proceso';
    if (d.marcar_titulada === true) {
      if (!esAdmin) throw new Error('Solo la coordinación puede marcar una tesis como Titulada.');
      if (resumenPre.faltantes_totales.length > 0 || resumenPre.items_en_correccion > 0) {
        throw new Error('No se puede marcar como Titulada: faltan requisitos obligatorios por cumplir o aprobar.');
      }
      if (!['aprobada', 'aprobada_mencion'].includes(tj.frente3.defensa_estatus)) {
        throw new Error('Registra primero la defensa de grado como "Aprobada" o "Aprobada con mención honorífica".');
      }
      if (!tj.documentos.some(x => x.clave_doc === 'acta_examen_grado' && x.url && x.estatus_rev !== 'correccion')) {
        throw new Error('Sube primero el Acta de examen profesional / defensa de grado (Frente 3) para marcar como Titulada.');
      }
      estatusTitFinal = 'titulada';
    } else if (d.marcar_titulada === false && esAdmin) {
      estatusTitFinal = 'en_proceso';
    }

    rowEval.estatus_titulacion = estatusTitFinal;
    const resumenFinal = evaluarResumenTesis_(rowEval, tj, targetUser, hoy);
    const asesorCol = tj.director.id_usuario || tj.director.nombre || String((rowPrev && rowPrev.asesor) || '');
    const ahoraTS = fechaHoraActualISO();

    const campos = {
      linea_investigacion: linea,
      fase: faseFinal,
      avance_pct: resumenFinal.avance_pct,
      fecha_siguiente_entrega: fechaSig,
      asesor: asesorCol,
      observaciones: obs,
      titulo: titulo,
      modalidad: modalidad,
      diseno_metodologico: diseno,
      guia_reporte: guia,
      candado_etico_ok: resumenFinal.candado_etico_ok ? 'sí' : 'no',
      estatus_titulacion: estatusTitFinal === 'titulada' ? 'titulada' : resumenFinal.estatus_titulacion,
      drive_folder_id: folderId,
      drive_folder_url: folderUrl,
      tesis_json: JSON.stringify(tj),
      actualizado_en: ahoraTS,
      actualizado_por: u.id_usuario
    };

    let idTesis;
    if (rowPrev) {
      actualizar('Tesis', rowPrev._fila, campos);
      idTesis = rowPrev.id_tesis;
    } else {
      idTesis = 'TES-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100);
      agregarFilaPorEncabezado('Tesis', COLUMNAS_TESIS_BASE, Object.assign({ id_tesis: idTesis, id_usuario: targetId }, campos));
      delete _MEM_FILAS['Tesis'];
    }

    return {
      mensaje: 'Cambios de tesis guardados correctamente (avance real: ' + resumenFinal.avance_pct + '%).',
      id_tesis: idTesis,
      fase: faseFinal,
      avance_pct: resumenFinal.avance_pct,
      candado_etico_ok: resumenFinal.candado_etico_ok,
      drive_folder_url: folderUrl,
      estatus_titulacion: campos.estatus_titulacion,
      resumen: resumenFinal
    };
  });
}

function crearCarpetaTesis(d) {
  const u = sesion(d.token);
  verificarAccesoTesis_(u);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const targetId = String(d.id_usuario || u.id_usuario).trim();

  return conBloqueo(() => {
    const targetUser = filas('Usuarios').find(x => !esEjemplo(x.id_usuario) && x.id_usuario === targetId);
    if (!targetUser) throw new Error('Residente no encontrado.');
    const rowPrev = hoja('Tesis') ? filas('Tesis').find(r => !esEjemplo(r.id_tesis) && String(r.id_usuario) === targetId) : null;
    const tj = parsearTesisJson_(rowPrev && rowPrev.tesis_json);
    if (!esAdmin && targetId !== u.id_usuario && !esAsesorTesis_(u, rowPrev, tj)) {
      throw new Error('Sin permiso para crear la carpeta Drive de esta tesis.');
    }
    const carp = obtenerOCrearCarpetaTesisResidente_(targetUser, rowPrev && rowPrev.drive_folder_id);
    const campos = {
      drive_folder_id: carp.id,
      drive_folder_url: carp.url,
      actualizado_en: fechaHoraActualISO(),
      actualizado_por: u.id_usuario
    };
    if (rowPrev) {
      actualizar('Tesis', rowPrev._fila, campos);
    } else {
      buscarOInicializarFilaTesis_(targetId, campos, u);
    }
    return { mensaje: 'Carpeta de Tesis lista en Google Drive.', drive_folder_id: carp.id, drive_folder_url: carp.url };
  });
}

function subirDocumentoTesis(d) {
  const u = sesion(d.token);
  verificarAccesoTesis_(u);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const targetId = String(d.id_usuario || u.id_usuario).trim();
  const claveDoc = String(d.clave_doc || '').trim();
  const catDoc = CATALOGO_DOCS_TESIS.find(x => x.clave === claveDoc);
  if (!catDoc) throw new Error('Tipo de documento de tesis no válido: ' + claveDoc);

  return conBloqueo(() => {
    const targetUser = filas('Usuarios').find(x => !esEjemplo(x.id_usuario) && x.id_usuario === targetId);
    if (!targetUser) throw new Error('Residente no encontrado.');

    let rowPrev = hoja('Tesis') ? filas('Tesis').find(r => !esEjemplo(r.id_tesis) && String(r.id_usuario) === targetId) : null;
    const tj = parsearTesisJson_(rowPrev && rowPrev.tesis_json);
    const esAsesor = esAsesorTesis_(u, rowPrev, tj);
    if (!esAdmin && targetId !== u.id_usuario && !esAsesor) {
      throw new Error('Sin permiso para subir documentos a esta tesis.');
    }
    const esRevisor = esAdmin || (esAsesor && targetId !== u.id_usuario);

    if (!catDoc.multiple && tj.documentos.some(x => x.clave_doc === claveDoc)) {
      throw new Error('Ya existe un archivo registrado en este requisito. Elimínalo primero para subir una nueva versión.');
    }

    let folderId = String((rowPrev && rowPrev.drive_folder_id) || '').trim();
    let folderUrl = String((rowPrev && rowPrev.drive_folder_url) || '').trim();
    let urlFinal = String(d.url || '').trim();
    let driveFileId = '';
    let nombreArch = String(d.archivo_nombre || d.titulo || catDoc.titulo).trim();

    if (d.archivo_base64) {
      const carp = obtenerOCrearCarpetaTesisResidente_(targetUser, folderId);
      folderId = carp.id;
      folderUrl = carp.url;
      const bytes = Utilities.base64Decode(String(d.archivo_base64));
      const cleanName = String(nombreArch || (claveDoc + '.pdf')).replace(/[\\/:*?"<>|]/g, '_');
      const finalFileName = '[' + catDoc.prefijo + '] ' + cleanName;
      const blob = Utilities.newBlob(bytes, d.archivo_mime || 'application/octet-stream', finalFileName);
      const archivo = carp.folder.createFile(blob);
      try {
        archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (_) {}
      driveFileId = archivo.getId();
      urlFinal = archivo.getUrl();
      nombreArch = cleanName;
    } else if (urlFinal && !/^https?:\/\//i.test(urlFinal)) {
      throw new Error('El enlace externo debe iniciar con https:// o http://');
    }

    if (!urlFinal) throw new Error('Adjunta un archivo (PDF/DOCX) o pega un enlace válido.');

    // Guardar folio o porcentaje opcional si viene junto con la carga del archivo
    if (d.folio !== undefined && String(d.folio || '').trim() !== '') {
      if (claveDoc === 'dictamen_ci') tj.frente1.ci_folio = String(d.folio).trim();
      if (claveDoc === 'dictamen_cei') tj.frente1.cei_folio = String(d.folio).trim();
      if (claveDoc === 'dictamen_cb') tj.frente1.cb_folio = String(d.folio).trim();
    }
    if (d.fecha_dictamen) {
      if (claveDoc === 'dictamen_ci') tj.frente1.ci_fecha = normalizarFechaISO(d.fecha_dictamen);
      if (claveDoc === 'dictamen_cei') tj.frente1.cei_fecha = normalizarFechaISO(d.fecha_dictamen);
      if (claveDoc === 'dictamen_cb') tj.frente1.cb_fecha = normalizarFechaISO(d.fecha_dictamen);
    }
    if (claveDoc === 'reporte_antiplagio' && d.porcentaje !== undefined && d.porcentaje !== '') {
      const pNum = Number(d.porcentaje);
      if (isNaN(pNum) || pNum < 0 || pNum > 100) throw new Error('El porcentaje de similitud antiplagio debe estar entre 0 y 100.');
      tj.frente1.antiplagio.porcentaje = pNum;
      tj.frente1.antiplagio.fecha = fechaHoyISO();
    }

    const ahoraTS = fechaHoraActualISO();
    const docObj = {
      id_doc: 'TDOC-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100),
      clave_doc: claveDoc,
      titulo: String(d.titulo || catDoc.titulo).trim(),
      nombre_archivo: nombreArch,
      url: urlFinal,
      drive_file_id: driveFileId,
      fecha: ahoraTS,
      subido_por: u.id_usuario,
      subido_nombre: u.nombre,
      comentario: String(d.comentario || '').trim(),
      estatus_rev: esRevisor ? 'aprobado' : 'en_revision',
      comentario_rev: '',
      revisado_por: esRevisor ? u.id_usuario : '',
      revisado_nombre: esRevisor ? u.nombre : '',
      revisado_en: esRevisor ? ahoraTS : ''
    };
    tj.documentos.push(docObj);

    if (!rowPrev) {
      rowPrev = buscarOInicializarFilaTesis_(targetId, { drive_folder_id: folderId, drive_folder_url: folderUrl }, u);
    }
    const rowEval = {
      titulo: rowPrev.titulo,
      linea_investigacion: rowPrev.linea_investigacion,
      modalidad: tj.modalidad,
      diseno_metodologico: tj.diseno_metodologico,
      guia_reporte: tj.guia_reporte,
      fecha_siguiente_entrega: rowPrev.fecha_siguiente_entrega,
      estatus_titulacion: rowPrev.estatus_titulacion
    };
    const resumen = evaluarResumenTesis_(rowEval, tj, targetUser, fechaHoyISO());

    actualizar('Tesis', rowPrev._fila, {
      avance_pct: resumen.avance_pct,
      candado_etico_ok: resumen.candado_etico_ok ? 'sí' : 'no',
      estatus_titulacion: resumen.estatus_titulacion,
      drive_folder_id: folderId,
      drive_folder_url: folderUrl,
      tesis_json: JSON.stringify(tj),
      actualizado_en: ahoraTS,
      actualizado_por: u.id_usuario
    });

    if (esRevisor) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'tesis',
        ref_id: targetId,
        destinatario: targetId,
        titulo: 'Documento agregado a tu Tesis: ' + catDoc.titulo,
        mensaje: u.nombre + ' cargó y aprobó "' + nombreArch + '" en tu expediente de Tesis.',
        prioridad: 'normal',
        id_autor: u.id_usuario
      });
    } else {
      const destNotif = ['coordinacion'];
      if (tj.director.id_usuario && tj.director.id_usuario !== u.id_usuario) destNotif.push(tj.director.id_usuario);
      if (tj.asesor_metodologico.id_usuario && tj.asesor_metodologico.id_usuario !== u.id_usuario) destNotif.push(tj.asesor_metodologico.id_usuario);
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'tesis',
        ref_id: targetId,
        destinatario: destNotif,
        titulo: 'Tesis · Nueva entrega: ' + catDoc.titulo,
        mensaje: u.nombre + ' subió "' + nombreArch + '" (' + catDoc.titulo + ') para revisión en el módulo de Tesis.',
        prioridad: 'normal',
        id_autor: u.id_usuario
      });
    }

    return {
      mensaje: 'Archivo subido correctamente a Drive.',
      documento: docObj,
      drive_folder_url: folderUrl,
      avance_pct: resumen.avance_pct,
      resumen: resumen
    };
  });
}

function eliminarDocumentoTesis(d) {
  const u = sesion(d.token);
  verificarAccesoTesis_(u);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const targetId = String(d.id_usuario || u.id_usuario).trim();
  const idDoc = String(d.id_doc || '').trim();
  const claveDoc = String(d.clave_doc || '').trim();
  if (!idDoc && !claveDoc) throw new Error('Identificador de documento requerido.');

  return conBloqueo(() => {
    const targetUser = filas('Usuarios').find(x => !esEjemplo(x.id_usuario) && x.id_usuario === targetId);
    if (!targetUser) throw new Error('Residente no encontrado.');
    const rowPrev = hoja('Tesis') ? filas('Tesis').find(r => !esEjemplo(r.id_tesis) && String(r.id_usuario) === targetId) : null;
    if (!rowPrev) throw new Error('Registro de tesis no encontrado.');
    const tj = parsearTesisJson_(rowPrev.tesis_json);
    const esAsesor = esAsesorTesis_(u, rowPrev, tj);
    if (!esAdmin && targetId !== u.id_usuario && !esAsesor) {
      throw new Error('Sin permiso para eliminar documentos de esta tesis.');
    }
    if (String(rowPrev.estatus_titulacion || '').toLowerCase() === 'titulada' && !esAdmin) {
      throw new Error('No puedes eliminar documentos de una tesis titulada. Contacta a coordinación.');
    }

    const doc = tj.documentos.find(x => (idDoc && x.id_doc === idDoc) || (!idDoc && claveDoc && x.clave_doc === claveDoc));
    if (!doc) throw new Error('Documento no encontrado en la tesis.');

    if (doc.drive_file_id && typeof DriveApp !== 'undefined') {
      try { DriveApp.getFileById(doc.drive_file_id).setTrashed(true); } catch (_) {}
    }
    tj.documentos = tj.documentos.filter(x => x.id_doc !== doc.id_doc);

    const rowEval = {
      titulo: rowPrev.titulo,
      linea_investigacion: rowPrev.linea_investigacion,
      modalidad: tj.modalidad,
      diseno_metodologico: tj.diseno_metodologico,
      guia_reporte: tj.guia_reporte,
      fecha_siguiente_entrega: rowPrev.fecha_siguiente_entrega,
      estatus_titulacion: rowPrev.estatus_titulacion
    };
    const resumen = evaluarResumenTesis_(rowEval, tj, targetUser, fechaHoyISO());

    actualizar('Tesis', rowPrev._fila, {
      avance_pct: resumen.avance_pct,
      candado_etico_ok: resumen.candado_etico_ok ? 'sí' : 'no',
      estatus_titulacion: resumen.estatus_titulacion,
      tesis_json: JSON.stringify(tj),
      actualizado_en: fechaHoraActualISO(),
      actualizado_por: u.id_usuario
    });

    return {
      mensaje: 'Documento eliminado. Ya puedes subir una nueva versión.',
      avance_pct: resumen.avance_pct,
      resumen: resumen
    };
  });
}

function revisarElementoTesis(d) {
  const u = sesion(d.token);
  verificarAccesoTesis_(u);
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const targetId = String(d.id_usuario || '').trim();
  if (!targetId) throw new Error('ID de residente requerido.');
  const tipo = String(d.tipo || 'general').trim().toLowerCase(); // 'documento' | 'seccion' | 'general'
  const decision = String(d.decision || 'aprobado').trim().toLowerCase(); // 'aprobado' | 'correccion'
  if (!['aprobado', 'correccion'].includes(decision)) throw new Error('Decisión inválida (usa aprobado o correccion).');
  const comentario = String(d.comentario || '').trim();
  if (decision === 'correccion' && !comentario) {
    throw new Error('Describe los comentarios o correcciones solicitadas.');
  }

  return conBloqueo(() => {
    const targetUser = filas('Usuarios').find(x => !esEjemplo(x.id_usuario) && x.id_usuario === targetId);
    if (!targetUser) throw new Error('Residente no encontrado.');
    const rowPrev = hoja('Tesis') ? filas('Tesis').find(r => !esEjemplo(r.id_tesis) && String(r.id_usuario) === targetId) : null;
    if (!rowPrev) throw new Error('El residente aún no tiene registro de Tesis.');
    const tj = parsearTesisJson_(rowPrev.tesis_json);
    const esAsesor = esAsesorTesis_(u, rowPrev, tj);
    if (!esAdmin && !(esAsesor && targetId !== u.id_usuario)) {
      throw new Error('Solo el Profesor Titular, Adjuntos o el Asesor asignado pueden revisar y aprobar tesis.');
    }

    const ahoraTS = fechaHoraActualISO();
    let refLabel = 'Revisión general';

    if (tipo === 'documento') {
      const idDoc = String(d.id_doc || '').trim();
      const claveDoc = String(d.clave_doc || '').trim();
      const doc = tj.documentos.find(x => (idDoc && x.id_doc === idDoc) || (!idDoc && claveDoc && x.clave_doc === claveDoc));
      if (!doc) throw new Error('Documento de tesis no encontrado.');
      doc.estatus_rev = decision;
      doc.comentario_rev = comentario;
      doc.revisado_por = u.id_usuario;
      doc.revisado_nombre = u.nombre;
      doc.revisado_en = ahoraTS;
      refLabel = doc.titulo || doc.clave_doc;
    } else if (tipo === 'seccion') {
      const secKey = String(d.seccion_key || '').trim();
      if (secKey === 'todas_completadas') {
        let marcadas = 0;
        SECCIONES_TESIS_CATALOGO.forEach(s => {
          const sec = tj.secciones[s.key];
          const naOk = s.permite_na_hipotesis && sec.hipotesis_no_aplica && String(sec.nota_residente || '').trim();
          if (sec.completada || naOk) {
            sec.estatus_rev = decision;
            sec.comentario_rev = comentario;
            sec.revisado_por = u.id_usuario;
            sec.revisado_nombre = u.nombre;
            sec.revisado_en = ahoraTS;
            marcadas++;
          }
        });
        if (!marcadas) throw new Error('No hay secciones marcadas como completadas para revisar.');
        refLabel = marcadas + ' sección(es) completadas';
      } else {
        const sDef = SECCIONES_TESIS_CATALOGO.find(s => s.key === secKey);
        if (!sDef) throw new Error('Sección no válida: ' + secKey);
        const sec = tj.secciones[secKey];
        sec.estatus_rev = decision;
        sec.comentario_rev = comentario;
        sec.revisado_por = u.id_usuario;
        sec.revisado_nombre = u.nombre;
        sec.revisado_en = ahoraTS;
        refLabel = 'Sección ' + sDef.num + ' · ' + sDef.titulo;
      }
    } else {
      refLabel = 'Retroalimentación general';
    }

    tj.historial_revisiones.unshift({
      id: 'TREV-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100),
      fecha: ahoraTS,
      tipo: tipo,
      referencia: refLabel,
      decision: decision,
      comentario: comentario,
      revisor_id: u.id_usuario,
      revisor_nombre: u.nombre,
      revisor_rol: u.rol
    });
    if (tj.historial_revisiones.length > 120) tj.historial_revisiones = tj.historial_revisiones.slice(0, 120);

    const fechaSigFinal = d.fecha_siguiente_entrega !== undefined && d.fecha_siguiente_entrega !== ''
      ? normalizarFechaISO(d.fecha_siguiente_entrega)
      : normalizarFechaISO(rowPrev.fecha_siguiente_entrega || '');

    const rowEval = {
      titulo: rowPrev.titulo,
      linea_investigacion: rowPrev.linea_investigacion,
      modalidad: tj.modalidad,
      diseno_metodologico: tj.diseno_metodologico,
      guia_reporte: tj.guia_reporte,
      fecha_siguiente_entrega: fechaSigFinal,
      estatus_titulacion: rowPrev.estatus_titulacion
    };
    const resumen = evaluarResumenTesis_(rowEval, tj, targetUser, fechaHoyISO());

    actualizar('Tesis', rowPrev._fila, {
      avance_pct: resumen.avance_pct,
      candado_etico_ok: resumen.candado_etico_ok ? 'sí' : 'no',
      estatus_titulacion: resumen.estatus_titulacion,
      fecha_siguiente_entrega: fechaSigFinal,
      observaciones: comentario || String(rowPrev.observaciones || ''),
      tesis_json: JSON.stringify(tj),
      actualizado_en: ahoraTS,
      actualizado_por: u.id_usuario
    });

    const tituloAviso = decision === 'correccion'
      ? ('Correcciones en Tesis: ' + refLabel)
      : ('Tesis aprobada: ' + refLabel);
    const msgAviso = u.nombre + (decision === 'correccion' ? ' solicitó correcciones en ' : ' aprobó ') +
      refLabel + (comentario ? ' · Comentario: ' + comentario : '.') +
      (fechaSigFinal && d.fecha_siguiente_entrega ? ' · Siguiente entrega: ' + fechaSigFinal : '');

    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'tesis',
      ref_id: targetId,
      destinatario: targetId,
      titulo: tituloAviso,
      mensaje: msgAviso,
      prioridad: decision === 'correccion' ? 'urgente' : 'normal',
      id_autor: u.id_usuario
    });

    return {
      mensaje: decision === 'correccion' ? 'Correcciones enviadas y notificadas al residente.' : 'Elemento aprobado y notificado al residente.',
      avance_pct: resumen.avance_pct,
      resumen: resumen
    };
  });
}

/* ================================================================
   MÓDULO: ACTIVIDADES DE LA COORDINACIÓN (Eventos_coordinacion)
   Participan todos los usuarios vigentes: titular, adjunto, R1-R3 y rotante.
   Sincroniza KACT-<id_evento>-<id_usuario> (actividad: 'tarea') en Calificaciones
   para R1-R3 y rotantes cuando es_calificable === 'sí'.
================================================================ */
const CATEGORIAS_ACTIVIDAD_COORD = [
  'Comité',
  'Auditoría/Recorrido',
  'Comisión especial',
  'Tarea académica',
  'Proyecto institucional',
  'Sesión extraordinaria',
  'Otro'
];
const ESTATUS_ACTIVIDAD_COORD = ['planeado', 'en curso', 'realizado'];
const ESTATUS_PART_ACTIVIDAD_COORD = ['pendiente', 'entregada', 'calificada', 'no entregada'];
const ESTATUS_ACCION_ACTIVIDAD_COORD = ['solicitada', 'en curso', 'cumplida'];
const COLS_EVENTOS_COORD = [
  'id_evento',
  'nombre',
  'fecha',
  'responsable',
  'estatus',
  'tareas',
  'categoria',
  'fecha_limite',
  'ciclo',
  'trimestre',
  'es_calificable',
  'usa_drive',
  'carpeta_drive_id',
  'carpeta_drive_url',
  'detalle_json'
];
const ROLES_BOLETA_ACT_COORD = ['R1', 'R2', 'R3', 'rotante'];

function esValorSi_(val, defaultVal) {
  if (val === undefined || val === null || String(val).trim() === '') return Boolean(defaultVal);
  if (val === true) return true;
  if (val === false) return false;
  const s = String(val).trim().toLowerCase();
  if (['sí', 'si', 'true', '1', 'yes', 's'].includes(s)) return true;
  if (['no', 'false', '0', 'n'].includes(s)) return false;
  return Boolean(defaultVal);
}

function trimestrePorFecha_(fechaISO) {
  const f = normalizarFechaISO(fechaISO) || fechaHoyISO();
  const m = Number(String(f).slice(5, 7)) || 11;
  if (m >= 3 && m <= 6) return 'junio';
  if (m >= 7 && m <= 9) return 'septiembre';
  if (m >= 10 && m <= 11) return 'noviembre';
  return 'febrero';
}

function parsearDetalleActividadCoord_(raw) {
  const base = { grupos: [], involucrados: [], acciones: [], actualizado_por: '', actualizado_en: '' };
  if (!raw) return base;
  if (typeof raw === 'object') {
    return {
      grupos: Array.isArray(raw.grupos) ? raw.grupos : [],
      involucrados: Array.isArray(raw.involucrados) ? raw.involucrados : [],
      acciones: Array.isArray(raw.acciones) ? raw.acciones : [],
      actualizado_por: String(raw.actualizado_por || ''),
      actualizado_en: String(raw.actualizado_en || '')
    };
  }
  try {
    const parsed = JSON.parse(String(raw));
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      grupos: Array.isArray(parsed.grupos) ? parsed.grupos : [],
      involucrados: Array.isArray(parsed.involucrados) ? parsed.involucrados : [],
      acciones: Array.isArray(parsed.acciones) ? parsed.acciones : [],
      actualizado_por: String(parsed.actualizado_por || ''),
      actualizado_en: String(parsed.actualizado_en || '')
    };
  } catch (_) {
    return base;
  }
}

function normalizarAccionesActividadCoord_(accionesIn, usuariosActivos, prevAcciones, actorId) {
  if (!Array.isArray(accionesIn)) return Array.isArray(prevAcciones) ? prevAcciones : [];
  const activosMap = {};
  (usuariosActivos || []).forEach(u => {
    if (String(u.estado || '').trim().toLowerCase() === 'activo') activosMap[u.id_usuario] = u;
  });
  const prevMap = {};
  (prevAcciones || []).forEach(a => {
    if (a && a.id) prevMap[a.id] = a;
  });
  const ahoraTS = fechaHoraActualISO();
  const res = [];
  accionesIn.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const titulo = String(item.titulo || item.descripcion || '').trim();
    if (!titulo) return;
    const idRaw = String(item.id || item.id_accion || '').trim();
    const prev = idRaw && prevMap[idRaw] ? prevMap[idRaw] : null;
    const idRespRaw = String(item.id_responsable || '').trim();
    const idResp = (idRespRaw && activosMap[idRespRaw]) ? idRespRaw : (prev && prev.id_responsable && activosMap[prev.id_responsable] ? prev.id_responsable : '');
    const estRaw = String(item.estatus || (prev ? prev.estatus : 'solicitada')).trim().toLowerCase();
    const estatus = ESTATUS_ACCION_ACTIVIDAD_COORD.includes(estRaw) ? estRaw : 'solicitada';
    res.push({
      id: idRaw || ('ACC-' + Date.now() + '-' + idx + '-' + Math.floor(Math.random() * 900 + 100)),
      titulo: titulo,
      id_responsable: idResp,
      estatus: estatus,
      actualizado_por: (prev && prev.estatus === estatus && prev.titulo === titulo && prev.id_responsable === idResp)
        ? (prev.actualizado_por || actorId || '')
        : (actorId || ''),
      actualizado_en: (prev && prev.estatus === estatus && prev.titulo === titulo && prev.id_responsable === idResp)
        ? (prev.actualizado_en || ahoraTS)
        : ahoraTS
    });
  });
  return res;
}

function crearParticipanteVacioCoord_(idUsuario) {
  return {
    id_usuario: idUsuario,
    estatus: 'pendiente',
    archivo_id: '',
    archivo_nombre: '',
    archivo_url: '',
    archivo_mime: '',
    comentario_entrega: '',
    subido_en: '',
    calificacion: null,
    observaciones: '',
    calificado_por: '',
    calificado_en: ''
  };
}

function resolverInvolucradosActivosCoord_(gruposIn, personasIn, usuariosActivos, prevInvolucrados) {
  const tokensGrupoRaw = parsearDestinatarios(gruposIn);
  const personasRaw = parsearDestinatarios(personasIn);
  const gruposNorm = [];
  const idsSet = {};
  const prevMap = {};
  (prevInvolucrados || []).forEach(p => {
    if (p && p.id_usuario) prevMap[p.id_usuario] = p;
  });

  const activosMap = {};
  (usuariosActivos || []).forEach(usr => {
    if (String(usr.estado || '').trim().toLowerCase() === 'activo') {
      activosMap[usr.id_usuario] = usr;
    }
  });

  const tokensGrupoValidos = ['todos', 'coordinacion', 'residentes', 'r1', 'r2', 'r3', 'rotante'];
  tokensGrupoRaw.forEach(tok => {
    const tl = String(tok || '').trim().toLowerCase();
    if (!tl) return;
    if (tokensGrupoValidos.includes(tl)) {
      const canonical = tl === 'r1' ? 'R1' : (tl === 'r2' ? 'R2' : (tl === 'r3' ? 'R3' : tl));
      if (!gruposNorm.includes(canonical)) gruposNorm.push(canonical);
    } else if (activosMap[tok]) {
      idsSet[tok] = true;
    }
  });

  (usuariosActivos || []).forEach(usr => {
    if (String(usr.estado || '').trim().toLowerCase() !== 'activo') return;
    if (gruposNorm.length && destinatarioCoincideUsuario(gruposNorm, usr)) {
      idsSet[usr.id_usuario] = true;
    }
  });

  personasRaw.forEach(pid => {
    if (activosMap[pid]) idsSet[pid] = true;
  });

  const idsOrdenados = Object.keys(idsSet);
  const involucrados = idsOrdenados.map(id => {
    const prev = prevMap[id];
    if (prev) {
      return Object.assign(crearParticipanteVacioCoord_(id), prev, { id_usuario: id });
    }
    return crearParticipanteVacioCoord_(id);
  });
  const removidos = (prevInvolucrados || [])
    .map(p => p && p.id_usuario)
    .filter(id => id && !idsSet[id]);
  const nuevos = idsOrdenados.filter(id => !prevMap[id]);

  return { grupos: gruposNorm, involucrados, removidos, nuevos, ids: idsOrdenados };
}

function obtenerOCrearCarpetaActividadCoord_(actObj) {
  if (typeof DriveApp === 'undefined') return { id: '', url: '', folder: null };
  try {
    if (actObj.carpeta_drive_id) {
      try {
        const existing = DriveApp.getFolderById(actObj.carpeta_drive_id);
        return { id: existing.getId(), url: existing.getUrl(), folder: existing };
      } catch (_) { /* crear nuevamente si fue movida o eliminada */ }
    }
    const raiz = obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_ACTIVIDADES_COORD);
    const ciclo = String(actObj.ciclo || '').trim() || calcularCicloResidencia(actObj.fecha_limite || actObj.fecha || fechaHoyISO());
    const carpCiclo = obtenerOCrearCarpetaDrive(raiz, 'Ciclo ' + ciclo);
    const tituloClean = String(actObj.nombre || 'Actividad').replace(/[\\/:*?"<>|]/g, '_').slice(0, 60).trim() || 'Actividad';
    const nombreSub = tituloClean + ' (' + actObj.id_evento + ')';
    const carpAct = obtenerOCrearCarpetaDrive(carpCiclo, nombreSub);
    try {
      carpAct.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (_) {}
    return { id: carpAct.getId(), url: carpAct.getUrl(), folder: carpAct };
  } catch (_) {
    return { id: '', url: '', folder: null };
  }
}

function limpiarCalifActividadCoord_(idEvento, idUsuarioOpcional) {
  if (!idEvento || !hoja('Calificaciones')) return 0;
  const hCal = hoja('Calificaciones');
  const pref = 'KACT-' + idEvento + '-';
  const targetExact = idUsuarioOpcional ? (pref + idUsuarioOpcional) : '';
  const aBorrar = filas('Calificaciones')
    .filter(x => {
      const id = String(x.id_calif || '').trim();
      return targetExact ? (id === targetExact) : (id.indexOf(pref) === 0);
    })
    .sort((a, b) => b._fila - a._fila);
  aBorrar.forEach(item => hCal.deleteRow(item._fila));
  if (aBorrar.length) delete _MEM_FILAS['Calificaciones'];
  return aBorrar.length;
}

function sincronizarCalifActividadCoord_(actObj, partObj, usuarioPart, actor) {
  if (!hoja('Calificaciones') || !actObj || !partObj || !partObj.id_usuario) return false;
  const esCalif = String(actObj.es_calificable || '').trim().toLowerCase() === 'sí';
  const rolPart = usuarioPart ? String(usuarioPart.rol || '').trim() : '';
  const llevaBoleta = ROLES_BOLETA_ACT_COORD.includes(rolPart);
  const rawNota = partObj.calificacion;
  const tieneNota = rawNota !== null && rawNota !== undefined && String(rawNota).trim() !== '' && !isNaN(Number(rawNota));

  if (!esCalif || !llevaBoleta || !tieneNota) {
    limpiarCalifActividadCoord_(actObj.id_evento, partObj.id_usuario);
    return false;
  }

  const puntaje = Number(Number(rawNota).toFixed(2));
  const idCalif = 'KACT-' + actObj.id_evento + '-' + partObj.id_usuario;
  const obsTxt = String(actObj.nombre || 'Actividad') + (partObj.observaciones ? ' · ' + String(partObj.observaciones).trim() : '');
  const ahoraTS = fechaHoraActualISO();
  const colsCal = ['id_calif', 'id_usuario', 'periodo', 'actividad', 'id_referencia', 'puntaje', 'peso'].concat(COLUMNAS_EXTRA_CALIFICACIONES);
  const ex = filas('Calificaciones').find(x => String(x.id_calif || '').trim() === idCalif);
  const payload = {
    id_calif: idCalif,
    id_usuario: partObj.id_usuario,
    periodo: String(actObj.ciclo || '').trim() || calcularCicloResidencia(actObj.fecha_limite || actObj.fecha || fechaHoyISO()),
    trimestre: String(actObj.trimestre || '').trim().toLowerCase() || trimestrePorFecha_(actObj.fecha_limite || actObj.fecha || fechaHoyISO()),
    actividad: 'tarea',
    id_referencia: actObj.id_evento,
    puntaje: puntaje,
    peso: 1,
    observaciones: obsTxt,
    detalle_json: '',
    actualizado_por: (actor && actor.id_usuario) || '',
    actualizado_en: ahoraTS
  };
  if (ex) {
    actualizar('Calificaciones', ex._fila, payload);
  } else {
    agregarFilaPorEncabezado('Calificaciones', colsCal, payload);
  }
  return true;
}

function construirActividadCoordObj_(row, mapaUsuarios, hoyISO, viewerUsr) {
  const esAdminViewer = viewerUsr && ADMIN_ROLES.includes(viewerUsr.rol);
  const viewerId = viewerUsr ? viewerUsr.id_usuario : '';
  const det = parsearDetalleActividadCoord_(row.detalle_json);
  const fecha = normalizarFechaISO(row.fecha);
  const fechaLimite = normalizarFechaISO(row.fecha_limite);
  const ciclo = String(row.ciclo || '').trim() || calcularCicloResidencia(fechaLimite || fecha || hoyISO);
  const trimestre = String(row.trimestre || '').trim().toLowerCase() || trimestrePorFecha_(fechaLimite || fecha || hoyISO);
  const estatus = ESTATUS_ACTIVIDAD_COORD.includes(String(row.estatus || '').trim().toLowerCase())
    ? String(row.estatus || '').trim().toLowerCase()
    : 'planeado';
  const esCalificable = esValorSi_(row.es_calificable, true) ? 'sí' : 'no';
  const usaDrive = esValorSi_(row.usa_drive, false) ? 'sí' : 'no';

  const involucradosEnriq = det.involucrados.map(p => {
    const uInfo = mapaUsuarios[p.id_usuario] || null;
    const califNum = (p.calificacion !== null && p.calificacion !== undefined && String(p.calificacion).trim() !== '' && !isNaN(Number(p.calificacion)))
      ? Number(p.calificacion)
      : null;
    const estP = ESTATUS_PART_ACTIVIDAD_COORD.includes(String(p.estatus || '').trim().toLowerCase())
      ? String(p.estatus || '').trim().toLowerCase()
      : 'pendiente';
    return {
      id_usuario: p.id_usuario,
      nombre: uInfo ? uInfo.nombre : p.id_usuario,
      rol: uInfo ? uInfo.rol : '',
      grado: uInfo ? (uInfo.grado || uInfo.rol) : '',
      estado_usuario: uInfo ? (uInfo.estado || '') : '',
      estatus: estP,
      archivo_id: p.archivo_id || '',
      archivo_nombre: p.archivo_nombre || '',
      archivo_url: p.archivo_url || '',
      archivo_mime: p.archivo_mime || '',
      comentario_entrega: p.comentario_entrega || '',
      subido_en: p.subido_en || '',
      calificacion: califNum,
      observaciones: p.observaciones || '',
      calificado_por: p.calificado_por || '',
      nombre_califica: (p.calificado_por && mapaUsuarios[p.calificado_por]) ? mapaUsuarios[p.calificado_por].nombre : '',
      calificado_en: p.calificado_en || ''
    };
  });

  const accionesEnriq = (det.acciones || []).map(acc => {
    const rInfo = (acc.id_responsable && mapaUsuarios[acc.id_responsable]) ? mapaUsuarios[acc.id_responsable] : null;
    const estAcc = ESTATUS_ACCION_ACTIVIDAD_COORD.includes(String(acc.estatus || '').trim().toLowerCase())
      ? String(acc.estatus || '').trim().toLowerCase()
      : 'solicitada';
    return {
      id: String(acc.id || '').trim(),
      titulo: String(acc.titulo || '').trim(),
      id_responsable: String(acc.id_responsable || '').trim(),
      nombre_responsable: rInfo ? rInfo.nombre : (acc.id_responsable ? acc.id_responsable : 'Sin asignar'),
      rol_responsable: rInfo ? (rInfo.rol || '') : '',
      estatus: estAcc,
      es_mia: Boolean(viewerId && acc.id_responsable === viewerId),
      actualizado_por: acc.actualizado_por || '',
      actualizado_en: acc.actualizado_en || ''
    };
  }).filter(acc => acc.titulo);

  const miPart = involucradosEnriq.find(p => p.id_usuario === viewerId) || null;
  const tengoAccion = accionesEnriq.some(acc => acc.es_mia);
  if (!esAdminViewer && !miPart && !tengoAccion) return null;

  let diffDias = null;
  if (fechaLimite) {
    const dLim = new Date(fechaLimite + 'T12:00:00Z');
    const dHoy = new Date(hoyISO + 'T12:00:00Z');
    if (!isNaN(dLim.getTime()) && !isNaN(dHoy.getTime())) {
      diffDias = Math.round((dLim.getTime() - dHoy.getTime()) / 86400000);
    }
  }
  const vencida = estatus !== 'realizado' && diffDias !== null && diffDias < 0;
  const porVencer = estatus !== 'realizado' && diffDias !== null && diffDias >= 0 && diffDias <= 3;

  const accSolic = accionesEnriq.filter(x => x.estatus === 'solicitada').length;
  const accCurso = accionesEnriq.filter(x => x.estatus === 'en curso').length;
  const accCumpl = accionesEnriq.filter(x => x.estatus === 'cumplida').length;

  const resumen = {
    total_involucrados: involucradosEnriq.length,
    pendientes: involucradosEnriq.filter(p => p.estatus === 'pendiente').length,
    entregadas: involucradosEnriq.filter(p => Boolean(p.archivo_url || p.archivo_id) || p.estatus === 'entregada' || p.estatus === 'calificada').length,
    por_revisar: involucradosEnriq.filter(p => p.estatus === 'entregada').length,
    calificadas: involucradosEnriq.filter(p => p.calificacion !== null || p.estatus === 'calificada').length,
    sin_calificar: esCalificable === 'sí'
      ? involucradosEnriq.filter(p => p.calificacion === null && p.estatus !== 'no entregada').length
      : 0,
    no_entregadas: involucradosEnriq.filter(p => p.estatus === 'no entregada').length,
    total_acciones: accionesEnriq.length,
    acciones_solicitadas: accSolic,
    acciones_en_curso: accCurso,
    acciones_cumplidas: accCumpl,
    avance_acciones_pct: accionesEnriq.length ? Math.round((accCumpl / accionesEnriq.length) * 100) : 0
  };

  const respInfo = mapaUsuarios[row.responsable] || null;
  const etqGrupos = det.grupos.length ? formatearEtiquetaDestinatario(det.grupos.join(','), mapaUsuarios) : '';

  return {
    id_evento: String(row.id_evento || '').trim(),
    nombre: String(row.nombre || '').trim(),
    categoria: String(row.categoria || '').trim() || 'Otro',
    descripcion: String(row.tareas || '').trim(),
    fecha: fecha,
    fecha_limite: fechaLimite,
    ciclo: ciclo,
    trimestre: trimestre,
    responsable: String(row.responsable || '').trim(),
    nombre_responsable: respInfo ? respInfo.nombre : (row.responsable || ''),
    estatus: estatus,
    es_calificable: esCalificable,
    usa_drive: usaDrive,
    carpeta_drive_id: String(row.carpeta_drive_id || '').trim(),
    carpeta_drive_url: String(row.carpeta_drive_url || '').trim(),
    grupos: det.grupos,
    grupos_label: etqGrupos,
    involucrados: esAdminViewer ? involucradosEnriq : (miPart ? [miPart] : []),
    mi_participacion: miPart,
    acciones: accionesEnriq,
    vencida: vencida,
    por_vencer: porVencer,
    dias_restantes: diffDias,
    resumen: resumen,
    actualizado_por: det.actualizado_por || '',
    actualizado_en: det.actualizado_en || ''
  };
}

function obtenerActividadesCoordTablero_(u, mapaUsuarios, hoyISO) {
  if (!hoja('Eventos_coordinacion')) return [];
  const lista = filas('Eventos_coordinacion')
    .filter(r => r.id_evento && !esEjemplo(r.id_evento))
    .map(r => construirActividadCoordObj_(r, mapaUsuarios, hoyISO, u))
    .filter(Boolean);
  lista.sort((a, b) => {
    const aDone = a.estatus === 'realizado' ? 1 : 0;
    const bDone = b.estatus === 'realizado' ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    const fa = a.fecha_limite || a.fecha || '9999-12-31';
    const fb = b.fecha_limite || b.fecha || '9999-12-31';
    if (aDone === 0 && fa !== fb) return fa.localeCompare(fb);
    return fb.localeCompare(fa);
  });
  return lista;
}

function guardarActividadCoordinacion(d) {
  const a = admin(d.token);
  const nombre = String(d.nombre || d.titulo || '').trim();
  if (!nombre) throw new Error('El título de la actividad es obligatorio.');
  const categoria = String(d.categoria || '').trim() || 'Otro';
  const descripcion = String(d.descripcion !== undefined ? d.descripcion : (d.tareas || '')).trim();
  const hoy = fechaHoyISO();
  const fecha = normalizarFechaISO(d.fecha || '') || hoy;
  const fechaLimite = normalizarFechaISO(d.fecha_limite || '');
  if (fechaLimite && fecha && fechaLimite < fecha) {
    throw new Error('La fecha límite no puede ser anterior a la fecha de inicio.');
  }
  const refFecha = fechaLimite || fecha || hoy;
  const ciclo = String(d.ciclo || '').trim() || calcularCicloResidencia(refFecha);
  let trimestre = String(d.trimestre || '').trim().toLowerCase();
  if (trimestre && !PERIODOS_TRIMESTRALES_VALIDOS.includes(trimestre)) {
    throw new Error('Trimestre inválido (junio, septiembre, noviembre, febrero)');
  }
  if (!trimestre) trimestre = trimestrePorFecha_(refFecha);

  const estatusRaw = String(d.estatus || 'planeado').trim().toLowerCase();
  const estatus = ESTATUS_ACTIVIDAD_COORD.includes(estatusRaw) ? estatusRaw : 'planeado';
  const esCalificable = esValorSi_(d.es_calificable, true) ? 'sí' : 'no';
  const usaDrive = esValorSi_(d.usa_drive, false) ? 'sí' : 'no';

  return conBloqueo(() => {
    const usuariosTodos = filas('Usuarios');
    const mapaUsuarios = {};
    usuariosTodos.forEach(x => { mapaUsuarios[x.id_usuario] = x; });
    const usuariosActivos = usuariosTodos.filter(x => String(x.estado || '').trim().toLowerCase() === 'activo');

    const idEdit = String(d.id_evento || '').trim();
    const existente = idEdit ? filas('Eventos_coordinacion').find(x => String(x.id_evento || '').trim() === idEdit) : null;
    if (idEdit && !existente) throw new Error('Actividad no encontrada.');

    const detPrev = existente ? parsearDetalleActividadCoord_(existente.detalle_json) : { grupos: [], involucrados: [], acciones: [] };
    const accionesNorm = d.acciones !== undefined
      ? normalizarAccionesActividadCoord_(d.acciones, usuariosActivos, detPrev.acciones, a.id_usuario)
      : (detPrev.acciones || []);

    const gruposIn = d.grupos !== undefined ? d.grupos : (existente ? detPrev.grupos : []);
    const personasBase = d.personas !== undefined ? d.personas : (d.involucrados !== undefined ? d.involucrados : (existente ? detPrev.involucrados.map(p => p.id_usuario) : []));
    const personasList = parsearDestinatarios(personasBase);
    accionesNorm.forEach(acc => {
      if (acc.id_responsable && !personasList.includes(acc.id_responsable)) {
        personasList.push(acc.id_responsable);
      }
    });

    const resInv = resolverInvolucradosActivosCoord_(gruposIn, personasList, usuariosActivos, detPrev.involucrados);
    if (!resInv.involucrados.length) {
      throw new Error('Selecciona al menos un grupo o usuario vigente (estado activo) involucrado.');
    }

    const idEvento = existente
      ? String(existente.id_evento).trim()
      : ('ACT-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100));

    let carpetaId = existente ? String(existente.carpeta_drive_id || '').trim() : '';
    let carpetaUrl = existente ? String(existente.carpeta_drive_url || '').trim() : '';
    if (usaDrive === 'sí' && (!carpetaId || !carpetaUrl)) {
      const carp = obtenerOCrearCarpetaActividadCoord_({
        id_evento: idEvento,
        nombre: nombre,
        fecha: fecha,
        fecha_limite: fechaLimite,
        ciclo: ciclo,
        carpeta_drive_id: carpetaId
      });
      if (carp.id) carpetaId = carp.id;
      if (carp.url) carpetaUrl = carp.url;
    }

    const ahoraTS = fechaHoraActualISO();
    const detObj = {
      grupos: resInv.grupos,
      involucrados: resInv.involucrados,
      acciones: accionesNorm,
      actualizado_por: a.id_usuario,
      actualizado_en: ahoraTS
    };

    const rowData = {
      id_evento: idEvento,
      nombre: nombre,
      fecha: fecha,
      responsable: (existente && existente.responsable) ? existente.responsable : a.id_usuario,
      estatus: estatus,
      tareas: descripcion,
      categoria: categoria,
      fecha_limite: fechaLimite,
      ciclo: ciclo,
      trimestre: trimestre,
      es_calificable: esCalificable,
      usa_drive: usaDrive,
      carpeta_drive_id: carpetaId,
      carpeta_drive_url: carpetaUrl,
      detalle_json: JSON.stringify(detObj)
    };

    if (existente) {
      actualizar('Eventos_coordinacion', existente._fila, rowData);
    } else {
      agregarFilaPorEncabezado('Eventos_coordinacion', COLS_EVENTOS_COORD, rowData);
    }

    // Limpiar KACT-* de participantes removidos
    resInv.removidos.forEach(uidRem => limpiarCalifActividadCoord_(idEvento, uidRem));

    // Re-sincronizar KACT-* si cambió calificable, ciclo, trimestre o título
    if (existente) {
      resInv.involucrados.forEach(part => {
        if (part.calificacion !== null && part.calificacion !== undefined && String(part.calificacion).trim() !== '') {
          sincronizarCalifActividadCoord_(rowData, part, mapaUsuarios[part.id_usuario], a);
        }
      });
    }

    // Avisos automáticos (modulo: 'actividades')
    const debenNotifIds = !existente
      ? (d.notificar === false ? [] : resInv.ids)
      : (d.notificar === true ? resInv.ids : (d.notificar === false ? [] : resInv.nuevos));

    if (debenNotifIds.length) {
      const etqBase = !existente ? 'Nueva actividad asignada: ' : 'Actividad actualizada / asignada: ';
      const msg = a.nombre + ' asignó la actividad "' + nombre + '" (' + categoria + ')' +
        (fechaLimite ? ' · Fecha límite: ' + fechaLimite : '') +
        (usaDrive === 'sí' ? ' · Requiere evidencia en Drive.' : '.') +
        (descripcion ? ' ' + descripcion : '');
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'actividades',
        ref_id: idEvento,
        destinatario: debenNotifIds,
        titulo: etqBase + nombre,
        mensaje: msg,
        prioridad: d.prioridad === 'urgente' ? 'urgente' : 'normal',
        id_autor: a.id_usuario
      });
    }

    const objResp = construirActividadCoordObj_(rowData, mapaUsuarios, hoy, a);
    return {
      mensaje: existente ? 'Actividad actualizada correctamente.' : 'Actividad creada y avisos enviados.',
      id_evento: idEvento,
      actividad: objResp,
      nuevos_notificados: debenNotifIds.length
    };
  });
}

function eliminarActividadCoordinacion(d) {
  admin(d.token);
  const idEvento = String(d.id_evento || '').trim();
  if (!idEvento) throw new Error('ID de actividad requerido.');
  return conBloqueo(() => {
    const ex = filas('Eventos_coordinacion').find(x => String(x.id_evento || '').trim() === idEvento);
    if (!ex) throw new Error('Actividad no encontrada.');
    hoja('Eventos_coordinacion').deleteRow(ex._fila);
    delete _MEM_FILAS['Eventos_coordinacion'];
    const borradasCalif = limpiarCalifActividadCoord_(idEvento);
    return {
      mensaje: 'Actividad eliminada' + (borradasCalif ? ' y ' + borradasCalif + ' calificación(es) KACT-* limpiada(s).' : '.'),
      id_evento: idEvento,
      calificaciones_eliminadas: borradasCalif
    };
  });
}

function subirEvidenciaActividadCoord(d) {
  const u = sesion(d.token);
  if (String(u.estado || '').trim().toLowerCase() !== 'activo') {
    throw new Error('Tu cuenta debe estar vigente (activa) para subir evidencia.');
  }
  const idEvento = String(d.id_evento || '').trim();
  if (!idEvento) throw new Error('ID de actividad requerido.');

  return conBloqueo(() => {
    const ex = filas('Eventos_coordinacion').find(x => String(x.id_evento || '').trim() === idEvento);
    if (!ex) throw new Error('Actividad no encontrada.');
    if (!esValorSi_(ex.usa_drive, false)) {
      throw new Error('Esta actividad no tiene habilitada la carga de evidencias en Drive.');
    }
    const det = parsearDetalleActividadCoord_(ex.detalle_json);
    const part = det.involucrados.find(p => p.id_usuario === u.id_usuario);
    if (!part) {
      throw new Error('Solo los participantes involucrados en esta actividad pueden subir evidencia.');
    }
    if (part.archivo_url || part.archivo_id) {
      throw new Error('Ya subiste tu evidencia para esta actividad. Elimínala primero si deseas subir un archivo nuevo.');
    }

    let urlFinal = String(d.url || '').trim();
    let nombreArchivo = String(d.archivo_nombre || d.nombre_archivo || '').trim();
    let mimeArchivo = String(d.archivo_mime || '').trim();
    let driveFileId = '';

    let carpetaId = String(ex.carpeta_drive_id || '').trim();
    let carpetaUrl = String(ex.carpeta_drive_url || '').trim();

    if (d.archivo_base64) {
      if (typeof DriveApp === 'undefined') {
        throw new Error('DriveApp no está disponible en este entorno.');
      }
      const carp = obtenerOCrearCarpetaActividadCoord_({
        id_evento: idEvento,
        nombre: ex.nombre,
        fecha: normalizarFechaISO(ex.fecha),
        fecha_limite: normalizarFechaISO(ex.fecha_limite),
        ciclo: String(ex.ciclo || '').trim(),
        carpeta_drive_id: carpetaId
      });
      if (carp.id) carpetaId = carp.id;
      if (carp.url) carpetaUrl = carp.url;
      const bytes = Utilities.base64Decode(String(d.archivo_base64));
      const prefUsr = String(u.nombre || u.id_usuario).replace(/[\\/:*?"<>|]/g, '_').slice(0, 35);
      const cleanName = String(nombreArchivo || 'evidencia.pdf').replace(/[\\/:*?"<>|]/g, '_');
      const finalFileName = '[' + prefUsr + '] ' + cleanName;
      const blob = Utilities.newBlob(bytes, mimeArchivo || 'application/octet-stream', finalFileName);
      const archivo = carp.folder
        ? carp.folder.createFile(blob)
        : obtenerOCrearCarpetaDrive(obtenerCarpetaRaizTablero(), CARPETA_DRIVE_ACTIVIDADES_COORD).createFile(blob);
      try {
        archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (_) {}
      driveFileId = archivo.getId();
      urlFinal = archivo.getUrl();
      nombreArchivo = cleanName;
    } else if (urlFinal) {
      if (!/^https?:\/\//i.test(urlFinal)) {
        throw new Error('Ingresa un enlace válido que inicie con https://');
      }
      if (!nombreArchivo) nombreArchivo = 'Enlace de evidencia';
      if (!mimeArchivo) mimeArchivo = 'text/url';
    }

    if (!urlFinal) {
      throw new Error('Adjunta un archivo o pega un enlace válido de Google Drive / Docs.');
    }

    const ahoraTS = fechaHoraActualISO();
    part.archivo_id = driveFileId;
    part.archivo_nombre = nombreArchivo || 'Evidencia';
    part.archivo_url = urlFinal;
    part.archivo_mime = mimeArchivo;
    part.comentario_entrega = String(d.comentario || d.comentario_entrega || '').trim();
    part.subido_en = ahoraTS;
    if (part.estatus === 'pendiente' || part.estatus === 'no entregada') {
      part.estatus = 'entregada';
    }
    det.actualizado_por = u.id_usuario;
    det.actualizado_en = ahoraTS;

    const patch = {
      carpeta_drive_id: carpetaId,
      carpeta_drive_url: carpetaUrl,
      detalle_json: JSON.stringify(det)
    };
    actualizar('Eventos_coordinacion', ex._fila, patch);

    registrarAvisoSistema({
      tipo: 'sistema',
      modulo: 'actividades',
      ref_id: idEvento,
      destinatario: 'coordinacion',
      titulo: 'Evidencia subida: ' + ex.nombre,
      mensaje: u.nombre + ' subió "' + part.archivo_nombre + '" en la actividad "' + ex.nombre + '"' + (part.comentario_entrega ? ' · ' + part.comentario_entrega : '.'),
      prioridad: 'normal',
      id_autor: u.id_usuario
    });

    return {
      mensaje: 'Evidencia subida correctamente.',
      participacion: part,
      carpeta_drive_url: carpetaUrl
    };
  });
}

function eliminarEvidenciaActividadCoord(d) {
  const u = sesion(d.token);
  const idEvento = String(d.id_evento || '').trim();
  if (!idEvento) throw new Error('ID de actividad requerido.');
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const targetUid = (esAdmin && d.id_usuario) ? String(d.id_usuario).trim() : u.id_usuario;

  return conBloqueo(() => {
    const ex = filas('Eventos_coordinacion').find(x => String(x.id_evento || '').trim() === idEvento);
    if (!ex) throw new Error('Actividad no encontrada.');
    const det = parsearDetalleActividadCoord_(ex.detalle_json);
    const part = det.involucrados.find(p => p.id_usuario === targetUid);
    if (!part) throw new Error('Participante no encontrado en esta actividad.');
    if (!esAdmin && part.id_usuario !== u.id_usuario) {
      throw new Error('Solo puedes eliminar tu propia evidencia.');
    }
    if (!part.archivo_id && !part.archivo_url) {
      throw new Error('No hay evidencia registrada para eliminar.');
    }

    const oldFileId = part.archivo_id;
    if (oldFileId && typeof DriveApp !== 'undefined') {
      try {
        DriveApp.getFileById(oldFileId).setTrashed(true);
      } catch (_) {}
    }

    part.archivo_id = '';
    part.archivo_nombre = '';
    part.archivo_url = '';
    part.archivo_mime = '';
    part.comentario_entrega = '';
    part.subido_en = '';
    if (part.estatus === 'entregada' && (part.calificacion === null || part.calificacion === undefined || String(part.calificacion).trim() === '')) {
      part.estatus = 'pendiente';
    }
    det.actualizado_por = u.id_usuario;
    det.actualizado_en = fechaHoraActualISO();

    actualizar('Eventos_coordinacion', ex._fila, { detalle_json: JSON.stringify(det) });

    return {
      mensaje: 'Evidencia eliminada' + (oldFileId ? ' y enviada a la papelera de Drive.' : '.'),
      participacion: part
    };
  });
}

function calificarParticipanteActividadCoord(d) {
  const a = admin(d.token);
  const idEvento = String(d.id_evento || '').trim();
  if (!idEvento) throw new Error('ID de actividad requerido.');

  const listaEval = Array.isArray(d.evaluaciones) && d.evaluaciones.length
    ? d.evaluaciones
    : [{
        id_usuario: d.id_usuario,
        estatus: d.estatus,
        calificacion: d.calificacion,
        observaciones: d.observaciones
      }];

  return conBloqueo(() => {
    const ex = filas('Eventos_coordinacion').find(x => String(x.id_evento || '').trim() === idEvento);
    if (!ex) throw new Error('Actividad no encontrada.');
    const esCalif = esValorSi_(ex.es_calificable, true);
    const det = parsearDetalleActividadCoord_(ex.detalle_json);
    const usuariosMap = {};
    filas('Usuarios').forEach(x => { usuariosMap[x.id_usuario] = x; });
    const ahoraTS = fechaHoraActualISO();

    const actMeta = {
      id_evento: idEvento,
      nombre: String(ex.nombre || '').trim(),
      fecha: normalizarFechaISO(ex.fecha),
      fecha_limite: normalizarFechaISO(ex.fecha_limite),
      ciclo: String(ex.ciclo || '').trim() || calcularCicloResidencia(normalizarFechaISO(ex.fecha_limite || ex.fecha) || fechaHoyISO()),
      trimestre: String(ex.trimestre || '').trim().toLowerCase() || trimestrePorFecha_(normalizarFechaISO(ex.fecha_limite || ex.fecha) || fechaHoyISO()),
      es_calificable: esCalif ? 'sí' : 'no'
    };

    const actualizados = [];
    const avisosPendientes = [];

    listaEval.forEach(item => {
      const uid = String((item && item.id_usuario) || '').trim();
      if (!uid) throw new Error('ID de participante requerido.');
      const part = det.involucrados.find(p => p.id_usuario === uid);
      if (!part) throw new Error('Participante no encontrado en la actividad: ' + uid);

      const prevNota = (part.calificacion !== null && part.calificacion !== undefined && String(part.calificacion).trim() !== '') ? Number(part.calificacion) : null;
      const prevObs = String(part.observaciones || '').trim();
      const prevEst = String(part.estatus || 'pendiente').trim().toLowerCase();

      let nuevaNota = prevNota;
      if (item.calificacion !== undefined) {
        const raw = item.calificacion;
        if (raw === null || String(raw).trim() === '') {
          nuevaNota = null;
        } else {
          if (!esCalif) {
            throw new Error('Esta actividad no es calificable; no se puede asignar calificación numérica.');
          }
          const num = Number(raw);
          if (isNaN(num) || !isFinite(num) || num < 1 || num > 10) {
            throw new Error('La calificación debe estar en la escala institucional de 1 a 10.');
          }
          nuevaNota = Number(num.toFixed(2));
        }
      }

      let nuevoEst = String(item.estatus !== undefined ? item.estatus : prevEst).trim().toLowerCase();
      if (!ESTATUS_PART_ACTIVIDAD_COORD.includes(nuevoEst)) {
        nuevoEst = nuevaNota !== null ? 'calificada' : ((part.archivo_url || part.archivo_id) ? 'entregada' : 'pendiente');
      }
      if (nuevaNota !== null && nuevoEst !== 'no entregada') {
        nuevoEst = 'calificada';
      } else if (nuevaNota === null && nuevoEst === 'calificada') {
        nuevoEst = (part.archivo_url || part.archivo_id) ? 'entregada' : 'pendiente';
      }

      const nuevaObs = item.observaciones !== undefined ? String(item.observaciones || '').trim() : prevObs;

      part.calificacion = nuevaNota;
      part.estatus = nuevoEst;
      part.observaciones = nuevaObs;
      part.calificado_por = a.id_usuario;
      part.calificado_en = ahoraTS;

      const sincKact = sincronizarCalifActividadCoord_(actMeta, part, usuariosMap[uid], a);
      actualizados.push({ id_usuario: uid, estatus: nuevoEst, calificacion: nuevaNota, sincronizado_kact: sincKact });

      const cambioAlgo = (prevNota !== nuevaNota) || (prevObs !== nuevaObs) || (prevEst !== nuevoEst);
      if (cambioAlgo && d.notificar !== false && uid !== a.id_usuario) {
        avisosPendientes.push({
          uid,
          nota: nuevaNota,
          est: nuevoEst,
          obs: nuevaObs
        });
      }
    });

    det.actualizado_por = a.id_usuario;
    det.actualizado_en = ahoraTS;
    actualizar('Eventos_coordinacion', ex._fila, { detalle_json: JSON.stringify(det) });

    avisosPendientes.forEach(av => {
      const msg = a.nombre + ' actualizó tu evaluación en "' + actMeta.nombre + '": ' +
        (av.nota !== null ? av.nota + '/10' : ('estatus ' + av.est)) +
        (av.obs ? ' · ' + av.obs : '.');
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'actividades',
        ref_id: idEvento,
        destinatario: av.uid,
        titulo: av.nota !== null ? ('Calificación registrada: ' + actMeta.nombre) : ('Revisión de actividad: ' + actMeta.nombre),
        mensaje: msg,
        prioridad: (av.nota !== null && av.nota < 8) || av.est === 'no entregada' ? 'urgente' : 'normal',
        id_autor: a.id_usuario
      });
    });

    return {
      mensaje: actualizados.length === 1 ? 'Evaluación guardada correctamente.' : (actualizados.length + ' evaluaciones guardadas correctamente.'),
      actualizados: actualizados
    };
  });
}

function guardarAccionActividadCoord(d) {
  const u = sesion(d.token);
  if (String(u.estado || '').trim().toLowerCase() !== 'activo') {
    throw new Error('Tu cuenta debe estar vigente (activa) para actualizar acciones.');
  }
  const idEvento = String(d.id_evento || '').trim();
  if (!idEvento) throw new Error('ID de actividad requerido.');
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const idAccion = String(d.id_accion || d.id || '').trim();
  const esEliminar = Boolean(d.eliminar);

  return conBloqueo(() => {
    const ex = filas('Eventos_coordinacion').find(x => String(x.id_evento || '').trim() === idEvento);
    if (!ex) throw new Error('Actividad no encontrada.');
    const det = parsearDetalleActividadCoord_(ex.detalle_json);
    if (!Array.isArray(det.acciones)) det.acciones = [];
    const usuariosTodos = filas('Usuarios');
    const activosMap = {};
    usuariosTodos.forEach(x => {
      if (String(x.estado || '').trim().toLowerCase() === 'activo') activosMap[x.id_usuario] = x;
    });
    const ahoraTS = fechaHoraActualISO();

    if (esEliminar) {
      if (!esAdmin) throw new Error('Solo coordinación puede eliminar acciones del desglose.');
      if (!idAccion) throw new Error('ID de acción requerido.');
      const antes = det.acciones.length;
      det.acciones = det.acciones.filter(a => a.id !== idAccion);
      if (det.acciones.length === antes) throw new Error('Acción no encontrada.');
      det.actualizado_por = u.id_usuario;
      det.actualizado_en = ahoraTS;
      actualizar('Eventos_coordinacion', ex._fila, { detalle_json: JSON.stringify(det) });
      return { mensaje: 'Acción eliminada del desglose.', acciones: det.acciones };
    }

    if (idAccion) {
      const acc = det.acciones.find(a => a.id === idAccion);
      if (!acc) throw new Error('Acción no encontrada.');
      const esResponsable = acc.id_responsable === u.id_usuario;
      if (!esAdmin && !esResponsable) {
        throw new Error('Solo el responsable asignado o coordinación pueden actualizar esta acción.');
      }
      const prevEst = acc.estatus;
      const prevResp = acc.id_responsable;

      if (esAdmin) {
        if (d.titulo !== undefined) {
          const tit = String(d.titulo || '').trim();
          if (!tit) throw new Error('El texto de la acción es obligatorio.');
          acc.titulo = tit;
        }
        if (d.id_responsable !== undefined) {
          const rId = String(d.id_responsable || '').trim();
          if (rId && !activosMap[rId]) {
            throw new Error('El responsable debe ser un usuario vigente (estado activo).');
          }
          acc.id_responsable = rId;
          if (rId && !det.involucrados.some(p => p.id_usuario === rId)) {
            det.involucrados.push(crearParticipanteVacioCoord_(rId));
          }
        }
      }

      if (d.estatus !== undefined) {
        const estNew = String(d.estatus || '').trim().toLowerCase();
        if (!ESTATUS_ACCION_ACTIVIDAD_COORD.includes(estNew)) {
          throw new Error('Estatus de acción inválido (solicitada, en curso, cumplida).');
        }
        acc.estatus = estNew;
      }
      acc.actualizado_por = u.id_usuario;
      acc.actualizado_en = ahoraTS;
      det.actualizado_por = u.id_usuario;
      det.actualizado_en = ahoraTS;

      actualizar('Eventos_coordinacion', ex._fila, { detalle_json: JSON.stringify(det) });

      // Si el responsable marcó cumplida, avisar a coordinación
      if (!esAdmin && prevEst !== 'cumplida' && acc.estatus === 'cumplida') {
        registrarAvisoSistema({
          tipo: 'sistema',
          modulo: 'actividades',
          ref_id: idEvento,
          destinatario: 'coordinacion',
          titulo: 'Acción cumplida: ' + ex.nombre,
          mensaje: u.nombre + ' marcó como cumplida la acción "' + acc.titulo + '" en "' + ex.nombre + '".',
          prioridad: 'normal',
          id_autor: u.id_usuario
        });
      } else if (esAdmin && acc.id_responsable && acc.id_responsable !== prevResp && acc.id_responsable !== u.id_usuario) {
        registrarAvisoSistema({
          tipo: 'sistema',
          modulo: 'actividades',
          ref_id: idEvento,
          destinatario: acc.id_responsable,
          titulo: 'Acción asignada: ' + ex.nombre,
          mensaje: u.nombre + ' te asignó la acción "' + acc.titulo + '" en la actividad "' + ex.nombre + '".',
          prioridad: 'normal',
          id_autor: u.id_usuario
        });
      }

      return { mensaje: 'Acción actualizada.', accion: acc, acciones: det.acciones };
    }

    // Alta de nueva acción dentro de la actividad (solo coordinación)
    if (!esAdmin) throw new Error('Solo coordinación puede agregar acciones al desglose.');
    const tituloNew = String(d.titulo || '').trim();
    if (!tituloNew) throw new Error('Escribe la descripción de la acción.');
    const rIdNew = String(d.id_responsable || '').trim();
    if (rIdNew && !activosMap[rIdNew]) {
      throw new Error('El responsable debe ser un usuario vigente (estado activo).');
    }
    const estRawNew = String(d.estatus || 'solicitada').trim().toLowerCase();
    const estNew = ESTATUS_ACCION_ACTIVIDAD_COORD.includes(estRawNew) ? estRawNew : 'solicitada';
    const nuevaAcc = {
      id: 'ACC-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100),
      titulo: tituloNew,
      id_responsable: rIdNew,
      estatus: estNew,
      actualizado_por: u.id_usuario,
      actualizado_en: ahoraTS
    };
    det.acciones.push(nuevaAcc);
    if (rIdNew && !det.involucrados.some(p => p.id_usuario === rIdNew)) {
      det.involucrados.push(crearParticipanteVacioCoord_(rIdNew));
    }
    det.actualizado_por = u.id_usuario;
    det.actualizado_en = ahoraTS;

    actualizar('Eventos_coordinacion', ex._fila, { detalle_json: JSON.stringify(det) });

    if (rIdNew && rIdNew !== u.id_usuario && d.notificar !== false) {
      registrarAvisoSistema({
        tipo: 'sistema',
        modulo: 'actividades',
        ref_id: idEvento,
        destinatario: rIdNew,
        titulo: 'Acción asignada: ' + ex.nombre,
        mensaje: u.nombre + ' te asignó la acción "' + nuevaAcc.titulo + '" (' + nuevaAcc.estatus + ') en "' + ex.nombre + '".',
        prioridad: 'normal',
        id_autor: u.id_usuario
      });
    }

    return { mensaje: 'Acción agregada al desglose.', accion: nuevaAcc, acciones: det.acciones };
  });
}

/* ================================================================
   NOTIFICACIONES PUSH — FIREBASE CLOUD MESSAGING (FCM HTTP v1)
   Requiere propiedad del script: FCM_SERVICE_ACCOUNT (JSON cuenta de servicio)
================================================================ */
function asegurarHojaPush() {
  const ss = SpreadsheetApp.getActive();
  let h = ss.getSheetByName('DispositivosPush');
  if (!h) {
    h = ss.insertSheet('DispositivosPush');
    h.appendRow(['id_usuario', 'token_fcm', 'plataforma', 'actualizado_en']);
  }
  return h;
}

function registrarTokenPush(d) {
  const u = sesion(d.token);
  const tok = String(d.token_fcm || '').trim();
  if (!tok || tok.length < 20) throw new Error('Token Push inválido');
  const plat = String(d.plataforma || 'web').trim().slice(0, 80);
  const ahora = fechaHoraActualISO();

  return conBloqueo(() => {
    const h = asegurarHojaPush();
    const existentes = filas('DispositivosPush');
    const match = existentes.find(x => String(x.token_fcm || '').trim() === tok);
    if (match) {
      actualizar('DispositivosPush', match._fila, {
        id_usuario: u.id_usuario,
        plataforma: plat,
        actualizado_en: ahora
      });
    } else {
      h.appendRow([u.id_usuario, tok, plat, ahora]);
    }
    return { registrado: true, mensaje: 'Dispositivo vinculado a notificaciones Push.' };
  });
}

function eliminarTokenPush(d) {
  const tok = String(d.token_fcm || '').trim();
  if (!tok) return { eliminado: false };
  return conBloqueo(() => {
    const h = hoja('DispositivosPush');
    if (!h) return { eliminado: false };
    const lista = filas('DispositivosPush').filter(x => String(x.token_fcm || '').trim() === tok);
    for (let i = lista.length - 1; i >= 0; i--) {
      h.deleteRow(lista[i]._fila);
    }
    return { eliminado: lista.length > 0 };
  });
}

function b64UrlJson_(obj) {
  const bytes = Utilities.newBlob(JSON.stringify(obj)).getBytes();
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function obtenerAccesoFCM() {
  if (typeof PropertiesService === 'undefined' || typeof UrlFetchApp === 'undefined') return null;
  const raw = PropertiesService.getScriptProperties().getProperty('FCM_SERVICE_ACCOUNT');
  if (!raw) return null;

  let sa;
  try {
    sa = JSON.parse(raw);
  } catch (err) {
    console.error('FCM_SERVICE_ACCOUNT JSON inválido: ' + err.message);
    return null;
  }
  if (!sa || !sa.client_email || !sa.private_key || !sa.project_id) return null;

  const cache = CacheService.getScriptCache();
  const cachedTok = cache.get('fcm_oauth_tok_v1');
  if (cachedTok) return { accessToken: cachedTok, projectId: sa.project_id };

  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 3600;
  const headerB64 = b64UrlJson_({ alg: 'RS256', typ: 'JWT' });
  const claimB64 = b64UrlJson_({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: tokenUri,
    iat: iat,
    exp: exp
  });
  const signingInput = headerB64 + '.' + claimB64;
  const privateKey = String(sa.private_key).replace(/\\n/g, '\n');
  const sigBytes = Utilities.computeRsaSha256Signature(signingInput, privateKey);
  const sigB64 = Utilities.base64EncodeWebSafe(sigBytes).replace(/=+$/, '');
  const jwt = signingInput + '.' + sigB64;

  const resp = UrlFetchApp.fetch(tokenUri, {
    method: 'post',
    payload: {
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    },
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) {
    console.error('Error OAuth FCM (' + resp.getResponseCode() + '): ' + resp.getContentText());
    return null;
  }
  const body = JSON.parse(resp.getContentText() || '{}');
  if (!body.access_token) return null;
  cache.put('fcm_oauth_tok_v1', body.access_token, 3000);
  return { accessToken: body.access_token, projectId: sa.project_id };
}

function contarAvisosSinEnteradoUsuario(usr) {
  try {
    const todos = filas('Avisos').filter(a => !esEjemplo(a.id_aviso) && !String(a.id_padre || '').trim());
    let cnt = 0;
    todos.forEach(a => {
      if (!usuarioPuedeVerAviso(a, usr)) return;
      if (a.id_autor === usr.id_usuario) return;
      const ent = parsearEnterados(a.enterados_json);
      if (!ent.some(x => (x.id || x.id_usuario) === usr.id_usuario)) cnt++;
    });
    return cnt;
  } catch (_) {
    return 1;
  }
}

function enviarPushAviso(destFinal, autorId, titulo, mensaje, avisoId, padre) {
  try {
    const hPush = hoja('DispositivosPush');
    if (!hPush) return 0;
    const dispRows = filas('DispositivosPush').filter(x => String(x.token_fcm || '').trim());
    if (!dispRows.length) return 0;

    const usuariosActivos = filas('Usuarios').filter(x => !esEjemplo(x.id_usuario) && x.estado === 'activo');
    const tokensDest = parsearDestinatarios(destFinal);
    const destUsrMap = {};
    usuariosActivos.forEach(usr => {
      const esAutoDirecto = tokensDest.includes(usr.id_usuario);
      if (usr.id_usuario === autorId && !esAutoDirecto) return;
      const esAutorPadre = padre && padre.id_autor && padre.id_autor !== 'SISTEMA' && usr.id_usuario === padre.id_autor;
      if (esAutorPadre || destinatarioCoincideUsuario(tokensDest, usr)) {
        destUsrMap[usr.id_usuario] = usr;
      }
    });

    const targets = dispRows.filter(r => Boolean(destUsrMap[r.id_usuario]));
    if (!targets.length) return 0;

    const auth = obtenerAccesoFCM();
    if (!auth) return 0;

    const url = 'https://fcm.googleapis.com/v1/projects/' + encodeURIComponent(auth.projectId) + '/messages:send';
    const badgePorUsr = {};
    const invalidFilas = [];
    let enviados = 0;

    targets.forEach(t => {
      const uid = t.id_usuario;
      if (badgePorUsr[uid] === undefined) {
        badgePorUsr[uid] = Math.max(1, contarAvisosSinEnteradoUsuario(destUsrMap[uid]));
      }
      const payload = {
        message: {
          token: String(t.token_fcm).trim(),
          data: {
            title: String(titulo || 'Tablero Calidad · ISSSTE León').slice(0, 120),
            body: String(mensaje || 'Tienes una nueva notificación.').slice(0, 220),
            avisoId: String(avisoId || ''),
            badge: String(badgePorUsr[uid])
          },
          webpush: {
            headers: {
              Urgency: 'high',
              TTL: '86400'
            }
          }
        }
      };
      try {
        const resp = UrlFetchApp.fetch(url, {
          method: 'post',
          contentType: 'application/json',
          headers: { Authorization: 'Bearer ' + auth.accessToken },
          payload: JSON.stringify(payload),
          muteHttpExceptions: true
        });
        const code = resp.getResponseCode();
        if (code === 200) {
          enviados++;
        } else {
          const txt = resp.getContentText() || '';
          if (code === 404 || txt.indexOf('UNREGISTERED') !== -1 || txt.indexOf('INVALID_ARGUMENT') !== -1) {
            invalidFilas.push(t._fila);
          } else {
            console.error('FCM error (' + code + '): ' + txt);
          }
        }
      } catch (errSend) {
        console.error('FCM fetch error: ' + errSend.message);
      }
    });

    if (invalidFilas.length) {
      invalidFilas.sort((a, b) => b - a).forEach(f => {
        try { hPush.deleteRow(f); } catch (_) {}
      });
    }
    return enviados;
  } catch (err) {
    console.error('Error en enviarPushAviso: ' + err.message);
    return 0;
  }
}

function probarPush(d) {
  const u = sesion(d.token);
  const auth = obtenerAccesoFCM();
  if (!auth) {
    throw new Error('Falta configurar la propiedad FCM_SERVICE_ACCOUNT en Apps Script (o el JSON es inválido).');
  }
  const hPush = hoja('DispositivosPush');
  const misDisp = hPush
    ? filas('DispositivosPush').filter(x => x.id_usuario === u.id_usuario && String(x.token_fcm || '').trim())
    : [];
  if (!misDisp.length) {
    throw new Error('No hay dispositivos registrados para tu cuenta en DispositivosPush.');
  }
  const n = enviarPushAviso(
    u.id_usuario,
    'SISTEMA',
    'Prueba Push · Tablero Calidad',
    'Conexión Firebase activa para ' + u.nombre + ' (' + fechaHoraActualISO() + ').',
    '',
    null
  );
  if (n < 1) {
    throw new Error('Firebase no pudo entregar la notificación a tus dispositivos registrados (revisa permisos o vuelve a activar notificaciones).');
  }
  return { enviados: n, mensaje: 'Notificación Push de prueba enviada a ' + n + ' dispositivo(s).' };
}

/* ---------- MÓDULO HERRAMIENTAS (BIBLIOTECA Y RECURSOS) ---------- */
const COLUMNAS_RECURSOS_HERR = [
  'id_recurso', 'tipo', 'titulo', 'url', 'grado_destino',
  'carpeta_id', 'descripcion', 'etiquetas', 'destacado', 'origen',
  'formato', 'drive_file_id', 'nombre_archivo', 'subido_por',
  'subido_por_nombre', 'actualizado_en'
];

const TIPOS_HERRAMIENTA = ['norma', 'formato', 'guía', 'reglamento', 'manual', 'infografía', 'enlace', 'libro', 'minuta', 'otro'];
const VISIBILIDAD_HERRAMIENTA = ['todos', 'R1', 'R2', 'R3', 'rotante', 'coordinacion'];
const ICONOS_HERRAMIENTA = ['building', 'grad', 'shield', 'book', 'doc', 'link', 'folder', 'star', 'chart', 'award', 'cal', 'list'];
const COLORES_HERRAMIENTA = ['cl0', 'cl1', 'cl2', 'cl3', 'ok', 'bad'];

const CARPETAS_HERRAMIENTAS_DEFAULT = [
  { id: 'issste', nombre: 'Documentos ISSSTE', descripcion: 'Normativa institucional, lineamientos, reglamentos y oficios.', icono: 'building', color: 'cl0', orden: 1, drive_folder_id: '', drive_folder_url: '' },
  { id: 'residencia', nombre: 'Documentos de la Residencia', descripcion: 'Programa operativo, temarios, guías, rúbricas y manuales.', icono: 'grad', color: 'cl1', orden: 2, drive_folder_id: '', drive_folder_url: '' },
  { id: 'same', nombre: 'Documentos SAME', descripcion: 'Protocolos, bitácoras, roles y formatos de SAME y guardias.', icono: 'shield', color: 'cl2', orden: 3, drive_folder_id: '', drive_folder_url: '' },
  { id: 'normas', nombre: 'Normas y Guías Clínicas (NOM / GPC)', descripcion: 'NOM-001, NOM-004, NOM-012, AESP y seguridad del paciente.', icono: 'book', color: 'ok', orden: 4, drive_folder_id: '', drive_folder_url: '' },
  { id: 'formatos', nombre: 'Formatos y Plantillas', descripcion: 'Formatos descargables, presentaciones y listas de cotejo.', icono: 'doc', color: 'cl3', orden: 5, drive_folder_id: '', drive_folder_url: '' },
  { id: 'enlaces', nombre: 'Enlaces y Recursos Útiles', descripcion: 'Plataformas, portales institucionales, bibliografía y calculadoras.', icono: 'link', color: 'bad', orden: 6, drive_folder_id: '', drive_folder_url: '' }
];

function colorDefaultCarpetaHerr_(id, idx) {
  const def = CARPETAS_HERRAMIENTAS_DEFAULT.find(c => c.id === String(id || '').trim());
  if (def && def.color) return def.color;
  return COLORES_HERRAMIENTA[(Number(idx) || 0) % COLORES_HERRAMIENTA.length];
}

function slugCarpetaHerramienta_(texto) {
  let s = String(texto || '').toLowerCase().trim();
  if (typeof s.normalize === 'function') {
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  s = s.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32);
  return s || ('carpeta_' + Date.now().toString(36));
}

function limpiarNombreDriveHerr_(texto) {
  return String(texto || 'Herramienta').replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 90) || 'Herramienta';
}

function extraerUrlRecursoHerr_(raw) {
  let u = String(raw || '').trim();
  if (!u) return '';
  const iframeSrc = u.match(/src\s*=\s*["'](https?:\/\/[^"']+)["']/i);
  if (iframeSrc && iframeSrc[1]) u = iframeSrc[1].trim();
  u = u.replace(/&amp;/gi, '&');
  if (/^www\./i.test(u)) u = 'https://' + u;
  return u;
}

function normalizarTipoHerramienta_(val) {
  const s = String(val || '').trim().toLowerCase();
  if (s === 'guia') return 'guía';
  if (s === 'infografia') return 'infografía';
  if (TIPOS_HERRAMIENTA.includes(s)) return s;
  return 'otro';
}

function normalizarVisibilidadHerramienta_(val, esAdmin) {
  const raw = String(val || 'todos').trim();
  const low = raw.toLowerCase();
  let res = 'todos';
  if (low === 'r1') res = 'R1';
  else if (low === 'r2') res = 'R2';
  else if (low === 'r3') res = 'R3';
  else if (low === 'rotante') res = 'rotante';
  else if (low === 'coordinacion' || low === 'coordinación') res = 'coordinacion';
  else if (low === 'todos' || !low) res = 'todos';
  if (!esAdmin && res === 'coordinacion') {
    throw new Error('Solo coordinación puede restringir documentos a visibilidad exclusiva de coordinación.');
  }
  return res;
}

function inferirMimeHerramienta_(nombre, mime) {
  const m = String(mime || '').trim();
  if (m && m !== 'application/octet-stream') return m;
  const ext = String(nombre || '').toLowerCase().split('.').pop();
  const mapa = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    csv: 'text/csv',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    odp: 'application/vnd.oasis.opendocument.presentation',
    odt: 'application/vnd.oasis.opendocument.text',
    ods: 'application/vnd.oasis.opendocument.spreadsheet',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    svg: 'image/svg+xml',
    txt: 'text/plain',
    zip: 'application/zip'
  };
  return mapa[ext] || 'application/octet-stream';
}

function inferirFormatoHerramienta_(nombre, url, origen, tipo) {
  const nm = String(nombre || '').toLowerCase();
  const u = String(url || '').toLowerCase();
  const src = nm || u.split('?')[0];
  const extMatch = src.match(/\.([a-z0-9]{2,5})$/);
  if (extMatch) {
    const ext = extMatch[1];
    if (ext === 'pdf') return 'PDF';
    if (ext === 'doc' || ext === 'docx' || ext === 'odt') return 'DOCX';
    if (ext === 'xls' || ext === 'xlsx' || ext === 'ods' || ext === 'csv') return ext === 'csv' ? 'CSV' : 'XLSX';
    if (ext === 'ppt' || ext === 'pptx' || ext === 'odp') return 'PPTX';
    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) return 'IMG';
    if (ext === 'zip') return 'ZIP';
  }
  if (/docs\.google\.com\/document\//i.test(u)) return 'DOCS';
  if (/docs\.google\.com\/spreadsheets\//i.test(u)) return 'SHEETS';
  if (/docs\.google\.com\/presentation\//i.test(u)) return 'SLIDES';
  if (/canva\.com\/design\//i.test(u)) return 'CANVA';
  if (/drive\.google\.com\//i.test(u)) return 'DRIVE';
  if (String(origen || '').toLowerCase() === 'drive') return 'ARCHIVO';
  if (String(tipo || '').toLowerCase() === 'enlace') return 'ENLACE';
  return 'ENLACE';
}

function obtenerCarpetasHerramientas_() {
  const def = () => CARPETAS_HERRAMIENTAS_DEFAULT.map(c => Object.assign({}, c));
  try {
    if (!hoja('Config')) return def();
    const row = filas('Config').find(x => String(x.parametro || '').trim() === 'herramientas_carpetas_json');
    if (!row || !String(row.valor || '').trim()) return def();
    const parsed = JSON.parse(String(row.valor));
    if (!Array.isArray(parsed) || !parsed.length) return def();
    return parsed
      .filter(c => c && (c.id || c.nombre))
      .map((c, idx) => {
        const cid = String(c.id || slugCarpetaHerramienta_(c.nombre)).trim();
        const colIn = String(c.color || '').trim();
        return {
          id: cid,
          nombre: String(c.nombre || c.id || 'Carpeta').trim(),
          descripcion: String(c.descripcion || '').trim(),
          icono: ICONOS_HERRAMIENTA.includes(String(c.icono || '').trim()) ? String(c.icono).trim() : 'folder',
          color: COLORES_HERRAMIENTA.includes(colIn) ? colIn : colorDefaultCarpetaHerr_(cid, idx),
          orden: Number(c.orden) || (idx + 1),
          drive_folder_id: String(c.drive_folder_id || '').trim(),
          drive_folder_url: String(c.drive_folder_url || '').trim()
        };
      })
      .sort((a, b) => (a.orden - b.orden) || a.nombre.localeCompare(b.nombre, 'es'));
  } catch (_) {
    return def();
  }
}

function guardarCarpetasHerramientas_(carpetas) {
  const ordenadas = (carpetas || [])
    .slice()
    .sort((a, b) => (Number(a.orden || 999) - Number(b.orden || 999)) || String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es'))
    .map((c, idx) => {
      const cid = String(c.id || '').trim();
      const colIn = String(c.color || '').trim();
      return {
        id: cid,
        nombre: String(c.nombre || '').trim(),
        descripcion: String(c.descripcion || '').trim(),
        icono: ICONOS_HERRAMIENTA.includes(String(c.icono || '').trim()) ? String(c.icono).trim() : 'folder',
        color: COLORES_HERRAMIENTA.includes(colIn) ? colIn : colorDefaultCarpetaHerr_(cid, idx),
        orden: idx + 1,
        drive_folder_id: String(c.drive_folder_id || '').trim(),
        drive_folder_url: String(c.drive_folder_url || '').trim()
      };
    });
  guardarConfigParametro(
    'herramientas_carpetas_json',
    JSON.stringify(ordenadas),
    'Catálogo de carpetas del módulo Herramientas (biblioteca y documentos de apoyo)'
  );
  return ordenadas;
}

function recursoVisibleParaUsuario_(r, u) {
  if (!r || !u) return false;
  if (ADMIN_ROLES.includes(u.rol)) return true;
  if (String(r.subido_por || '').trim() && String(r.subido_por).trim() === String(u.id_usuario || '').trim()) {
    return true;
  }
  const gd = String(r.grado_destino || 'todos').trim().toLowerCase();
  if (gd === 'coordinacion' || gd === 'coordinación') return false;
  if (!gd || gd === 'todos') return true;
  return gd === String(u.rol || '').trim().toLowerCase();
}

function formatearRecursoHerramienta_(r, carpetas) {
  const carpDef = (carpetas && carpetas.length) ? carpetas[0].id : 'enlaces';
  const cidRaw = String(r.carpeta_id || '').trim();
  const carpMatch = (carpetas || []).find(c => c.id === cidRaw);
  const carpetaId = carpMatch ? carpMatch.id : (cidRaw || carpDef);
  const origen = String(r.origen || '').trim().toLowerCase() === 'drive' || String(r.drive_file_id || '').trim()
    ? 'drive'
    : 'enlace';
  const destRaw = String(r.destacado || '').trim().toLowerCase();
  const destacado = (destRaw === 'sí' || destRaw === 'si' || destRaw === 'true' || destRaw === '1') ? 'Sí' : 'No';
  const formato = String(r.formato || '').trim() || inferirFormatoHerramienta_(r.nombre_archivo, r.url, origen, r.tipo);
  return {
    id: r.id_recurso,
    id_recurso: r.id_recurso,
    tipo: normalizarTipoHerramienta_(r.tipo),
    titulo: String(r.titulo || '').trim(),
    url: String(r.url || '').trim(),
    grado_destino: String(r.grado_destino || 'todos').trim() || 'todos',
    carpeta_id: carpetaId,
    descripcion: String(r.descripcion || '').trim(),
    etiquetas: String(r.etiquetas || '').trim(),
    destacado: destacado,
    origen: origen,
    formato: formato,
    drive_file_id: String(r.drive_file_id || '').trim(),
    nombre_archivo: String(r.nombre_archivo || '').trim(),
    subido_por: String(r.subido_por || '').trim(),
    subido_por_nombre: String(r.subido_por_nombre || '').trim(),
    actualizado_en: String(r.actualizado_en || '').trim()
  };
}

function obtenerCarpetaDriveHerramienta_(carpetaObj, carpetasLista) {
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  const existingId = String((carpetaObj && carpetaObj.drive_folder_id) || '').trim();
  if (existingId) {
    try {
      const f = DriveApp.getFolderById(existingId);
      if (f && (typeof f.isTrashed !== 'function' || !f.isTrashed())) {
        return f;
      }
    } catch (_) {}
  }
  const raiz = obtenerCarpetaRaizTablero();
  const herrRaiz = obtenerOCrearCarpetaDrive(raiz, CARPETA_DRIVE_HERRAMIENTAS);
  const sub = obtenerOCrearCarpetaDrive(herrRaiz, limpiarNombreDriveHerr_(carpetaObj.nombre || carpetaObj.id));
  try {
    sub.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (_) {}
  carpetaObj.drive_folder_id = sub.getId();
  carpetaObj.drive_folder_url = sub.getUrl();
  if (Array.isArray(carpetasLista)) {
    guardarCarpetasHerramientas_(carpetasLista);
  }
  return sub;
}

function puedeEditarHerramientasUsuario_(u) {
  return Boolean(u && (ADMIN_ROLES.includes(u.rol) || RESIDENTE_ROLES.includes(u.rol)));
}

function guardarCarpetaHerramienta(d) {
  const u = sesion(d.token);
  if (!ADMIN_ROLES.includes(u.rol)) {
    throw new Error('Solo coordinación (Titular o Adjuntos) puede crear o editar carpetas.');
  }
  const nombre = String(d.nombre || '').trim();
  if (!nombre) throw new Error('Escribe el nombre de la carpeta.');
  const descripcion = String(d.descripcion || '').trim();
  const iconoIn = String(d.icono || 'folder').trim();
  const icono = ICONOS_HERRAMIENTA.includes(iconoIn) ? iconoIn : 'folder';
  const colorIn = String(d.color || '').trim();
  const colorValido = COLORES_HERRAMIENTA.includes(colorIn) ? colorIn : '';

  return conBloqueo(() => {
    const carpetas = obtenerCarpetasHerramientas_();
    const idEdit = String(d.id || '').trim();
    let target = null;
    if (idEdit) {
      target = carpetas.find(c => c.id === idEdit);
      if (!target) throw new Error('Carpeta no encontrada.');
      const cambioNombre = target.nombre !== nombre;
      target.nombre = nombre;
      target.descripcion = descripcion;
      target.icono = icono;
      if (colorValido) target.color = colorValido;
      if (d.orden !== undefined && d.orden !== '' && !isNaN(Number(d.orden))) {
        target.orden = Number(d.orden);
      }
      if (cambioNombre && target.drive_folder_id && typeof DriveApp !== 'undefined') {
        try {
          const fDrv = DriveApp.getFolderById(target.drive_folder_id);
          if (fDrv && typeof fDrv.setName === 'function') {
            fDrv.setName(limpiarNombreDriveHerr_(nombre));
          }
        } catch (_) {}
      }
    } else {
      let nuevoId = slugCarpetaHerramienta_(nombre);
      let suf = 2;
      while (carpetas.some(c => c.id === nuevoId)) {
        nuevoId = slugCarpetaHerramienta_(nombre).slice(0, 28) + '_' + (suf++);
      }
      const ordenNuevo = (d.orden !== undefined && d.orden !== '' && !isNaN(Number(d.orden)))
        ? Number(d.orden)
        : (carpetas.length + 1);
      target = {
        id: nuevoId,
        nombre: nombre,
        descripcion: descripcion,
        icono: icono,
        color: colorValido || colorDefaultCarpetaHerr_(nuevoId, carpetas.length),
        orden: ordenNuevo,
        drive_folder_id: '',
        drive_folder_url: ''
      };
      carpetas.push(target);
    }
    const guardadas = guardarCarpetasHerramientas_(carpetas);
    const out = guardadas.find(c => c.id === target.id) || target;
    return {
      carpeta: out,
      herramientas_carpetas: guardadas,
      mensaje: idEdit ? 'Carpeta actualizada.' : 'Carpeta creada.'
    };
  });
}

function eliminarCarpetaHerramienta(d) {
  const u = sesion(d.token);
  if (!ADMIN_ROLES.includes(u.rol)) {
    throw new Error('Solo coordinación puede eliminar carpetas.');
  }
  const idDel = String(d.id || '').trim();
  if (!idDel) throw new Error('ID de carpeta requerido.');

  return conBloqueo(() => {
    const carpetas = obtenerCarpetasHerramientas_();
    if (carpetas.length <= 1) {
      throw new Error('Debe permanecer al menos una carpeta en Herramientas.');
    }
    const idx = carpetas.findIndex(c => c.id === idDel);
    if (idx === -1) throw new Error('Carpeta no encontrada.');

    const recursosEnCarp = hoja('Recursos')
      ? filas('Recursos').filter(r => !esEjemplo(r.id_recurso) && String(r.carpeta_id || '').trim() === idDel)
      : [];
    const destinoId = String(d.mover_a_carpeta_id || '').trim();

    if (recursosEnCarp.length > 0) {
      if (!destinoId || destinoId === idDel || !carpetas.some(c => c.id === destinoId)) {
        throw new Error('Esta carpeta contiene ' + recursosEnCarp.length + ' recurso(s). Elige una carpeta destino para moverlos antes de eliminarla.');
      }
      asegurarHojaConEncabezados('Recursos', COLUMNAS_RECURSOS_HERR);
      recursosEnCarp.forEach(r => {
        actualizar('Recursos', r._fila, { carpeta_id: destinoId });
      });
    }

    carpetas.splice(idx, 1);
    const guardadas = guardarCarpetasHerramientas_(carpetas);
    return {
      herramientas_carpetas: guardadas,
      movidos: recursosEnCarp.length,
      mensaje: recursosEnCarp.length
        ? 'Carpeta eliminada y ' + recursosEnCarp.length + ' recurso(s) movidos.'
        : 'Carpeta eliminada.'
    };
  });
}

function habilitarCarpetaDriveHerramienta(d) {
  const u = sesion(d.token);
  if (!ADMIN_ROLES.includes(u.rol)) {
    throw new Error('Solo coordinación puede habilitar carpetas en Google Drive.');
  }
  const carpId = String(d.id || d.carpeta_id || '').trim();
  if (!carpId) throw new Error('ID de carpeta requerido.');

  return conBloqueo(() => {
    const carpetas = obtenerCarpetasHerramientas_();
    const carp = carpetas.find(c => c.id === carpId);
    if (!carp) throw new Error('Carpeta no encontrada.');
    const folder = obtenerCarpetaDriveHerramienta_(carp, carpetas);
    return {
      carpeta: carp,
      drive_folder_id: folder.getId(),
      drive_folder_url: folder.getUrl(),
      herramientas_carpetas: carpetas,
      mensaje: 'Carpeta de Google Drive habilitada.'
    };
  });
}

function iniciarSubidaHerramientaDrive(d) {
  const u = sesion(d.token);
  if (!puedeEditarHerramientasUsuario_(u)) {
    throw new Error('Tu rol solo tiene permiso de consulta en Herramientas.');
  }
  if (typeof DriveApp === 'undefined') {
    throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
  }
  const carpId = String(d.carpeta_id || '').trim();
  const carpetas = obtenerCarpetasHerramientas_();
  const carp = carpetas.find(c => c.id === carpId);
  if (!carp) throw new Error('Selecciona una carpeta válida.');

  const totalBytes = Number(d.archivo_tamano || 0);
  if (!isFinite(totalBytes) || totalBytes <= 0 || Math.floor(totalBytes) !== totalBytes) {
    throw new Error('Tamaño de archivo inválido para subida por bloques.');
  }
  const maxBytes = 500 * 1024 * 1024;
  if (totalBytes > maxBytes) {
    throw new Error('El archivo excede el límite máximo permitido de 500 MB. Súbelo directamente a Google Drive y pega el enlace.');
  }

  const cleanName = limpiarNombreDriveHerr_(d.nombre_archivo || d.archivo_nombre || 'herramienta.pdf');
  const mimeType = inferirMimeHerramienta_(cleanName, d.archivo_mime);
  const subFolder = obtenerCarpetaDriveHerramienta_(carp, carpetas);

  const oauthToken = ScriptApp.getOAuthToken();
  const initUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,webViewLink';
  const resp = UrlFetchApp.fetch(initUrl, {
    method: 'post',
    contentType: 'application/json; charset=UTF-8',
    headers: {
      Authorization: 'Bearer ' + oauthToken,
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(totalBytes)
    },
    payload: JSON.stringify({
      name: cleanName,
      parents: [subFolder.getId()],
      mimeType: mimeType
    }),
    muteHttpExceptions: true
  });

  const code = resp.getResponseCode();
  if (code !== 200 && code !== 201) {
    const bodyTxt = String(resp.getContentText() || '').slice(0, 240);
    if (code === 403 && /has not been used|disabled|accessNotConfigured/i.test(bodyTxt)) {
      throw new Error('Google Drive API v3 aún no está habilitada en Apps Script. Ejecuta desplegar-backend.bat en tu PC para publicar appsscript.json.');
    }
    throw new Error('No se pudo iniciar la subida resumible a Google Drive (HTTP ' + code + '): ' + bodyTxt);
  }

  const uploadUrl = String(obtenerHeaderCI(resp.getHeaders(), 'Location') || '').trim();
  if (!uploadUrl) {
    throw new Error('Google Drive no devolvió la URL de sesión resumible (Location).');
  }

  const uploadId = Utilities.getUuid();
  const sess = {
    uploadUrl: uploadUrl,
    userId: u.id_usuario,
    modulo: 'herramientas',
    carpetaId: carp.id,
    cleanName: cleanName,
    nombreFinal: cleanName,
    mimeType: mimeType,
    totalBytes: totalBytes
  };
  CacheService.getScriptCache().put('drv_up_' + uploadId, JSON.stringify(sess), 21600);

  return {
    upload_id: uploadId,
    chunk_size: 4194304,
    nombre: cleanName
  };
}

function guardarRecursoHerramienta(d) {
  const u = sesion(d.token);
  if (!puedeEditarHerramientasUsuario_(u)) {
    throw new Error('Tu rol solo tiene permiso de consulta en Herramientas.');
  }
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const titulo = String(d.titulo || '').trim();
  if (!titulo) throw new Error('Escribe un título para el recurso.');
  const tipo = normalizarTipoHerramienta_(d.tipo);
  const gradoDestino = normalizarVisibilidadHerramienta_(d.grado_destino || 'todos', esAdmin);
  const descripcion = String(d.descripcion || '').trim();
  const etiquetas = String(d.etiquetas || '').trim();

  return conBloqueo(() => {
    asegurarHojaConEncabezados('Recursos', COLUMNAS_RECURSOS_HERR);
    const carpetas = obtenerCarpetasHerramientas_();
    const carpIdReq = String(d.carpeta_id || '').trim();
    const carp = carpetas.find(c => c.id === carpIdReq);
    if (!carp) throw new Error('Selecciona una carpeta válida.');

    const idEdit = String(d.id_recurso || d.id || '').trim();
    const todosRec = filas('Recursos');
    let ex = null;
    if (idEdit) {
      ex = todosRec.find(x => String(x.id_recurso || '').trim() === idEdit && !esEjemplo(x.id_recurso));
      if (!ex) throw new Error('Recurso no encontrado.');
      if (!esAdmin && String(ex.subido_por || '').trim() !== u.id_usuario) {
        throw new Error('Solo puedes editar los recursos que tú subiste.');
      }
    }

    const oldDriveId = ex ? String(ex.drive_file_id || '').trim() : '';
    let urlFinal = ex ? String(ex.url || '').trim() : '';
    let origenFinal = ex ? (String(ex.origen || '').trim().toLowerCase() === 'drive' || oldDriveId ? 'drive' : 'enlace') : 'enlace';
    let driveFileIdFinal = oldDriveId;
    let nombreArchivoFinal = ex ? String(ex.nombre_archivo || '').trim() : '';
    let formatoFinal = ex ? String(ex.formato || '').trim() : '';

    if (d.archivo_base64) {
      if (typeof DriveApp === 'undefined') {
        throw new Error('DriveApp no está disponible en este entorno. Autoriza permisos de Google Drive en Apps Script.');
      }
      const bytes = Utilities.base64Decode(String(d.archivo_base64));
      if (bytes.length > 15 * 1024 * 1024) {
        throw new Error('El archivo excede 15 MB para subida directa. Usa la subida por bloques o pega el enlace de Drive.');
      }
      const cleanName = limpiarNombreDriveHerr_(d.nombre_archivo || d.archivo_nombre || 'herramienta.pdf');
      const mimeFinal = inferirMimeHerramienta_(cleanName, d.archivo_mime);
      const subFolder = obtenerCarpetaDriveHerramienta_(carp, carpetas);
      const archivo = subFolder.createFile(Utilities.newBlob(bytes, mimeFinal, cleanName));
      try {
        archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (_) {}
      driveFileIdFinal = archivo.getId();
      urlFinal = archivo.getUrl();
      origenFinal = 'drive';
      nombreArchivoFinal = cleanName;
      formatoFinal = inferirFormatoHerramienta_(cleanName, urlFinal, 'drive', tipo);
    } else if (String(d.origen || '').trim().toLowerCase() === 'drive' && String(d.drive_file_id || '').trim()) {
      driveFileIdFinal = String(d.drive_file_id).trim();
      urlFinal = extraerUrlRecursoHerr_(d.url) || ('https://drive.google.com/file/d/' + driveFileIdFinal + '/view');
      origenFinal = 'drive';
      nombreArchivoFinal = String(d.nombre_archivo || d.archivo_nombre || nombreArchivoFinal || titulo).trim();
      formatoFinal = inferirFormatoHerramienta_(nombreArchivoFinal, urlFinal, 'drive', tipo);
    } else if (d.url !== undefined && String(d.url || '').trim()) {
      const cleanUrl = extraerUrlRecursoHerr_(d.url);
      if (!/^https?:\/\//i.test(cleanUrl)) {
        throw new Error('El enlace debe iniciar con http:// o https://');
      }
      urlFinal = cleanUrl;
      origenFinal = 'enlace';
      driveFileIdFinal = '';
      nombreArchivoFinal = '';
      formatoFinal = inferirFormatoHerramienta_('', cleanUrl, 'enlace', tipo);
    }

    if (!urlFinal || !/^https?:\/\//i.test(urlFinal)) {
      throw new Error('Sube un archivo o ingresa un enlace válido (https://...).');
    }
    if (!formatoFinal) {
      formatoFinal = inferirFormatoHerramienta_(nombreArchivoFinal, urlFinal, origenFinal, tipo);
    }

    if (oldDriveId && oldDriveId !== driveFileIdFinal && typeof DriveApp !== 'undefined') {
      try { DriveApp.getFileById(oldDriveId).setTrashed(true); } catch (_) {}
    }

    const destIn = d.destacado;
    const destacadoFinal = esAdmin
      ? ((destIn === true || String(destIn || '').trim().toLowerCase() === 'sí' || String(destIn || '').trim().toLowerCase() === 'si') ? 'Sí' : 'No')
      : (ex ? ((String(ex.destacado || '').trim().toLowerCase() === 'sí' || String(ex.destacado || '').trim().toLowerCase() === 'si') ? 'Sí' : 'No') : 'No');

    const ahoraTS = fechaHoraActualISO();
    const idRec = ex ? ex.id_recurso : ('RC' + Date.now() + '-' + Math.random().toString(36).slice(2, 5));
    const subidoPor = (ex && String(ex.subido_por || '').trim()) ? String(ex.subido_por).trim() : u.id_usuario;
    const subidoPorNom = (ex && String(ex.subido_por_nombre || '').trim()) ? String(ex.subido_por_nombre).trim() : u.nombre;

    const payload = {
      id_recurso: idRec,
      tipo: tipo,
      titulo: titulo,
      url: urlFinal,
      grado_destino: gradoDestino,
      carpeta_id: carp.id,
      descripcion: descripcion,
      etiquetas: etiquetas,
      destacado: destacadoFinal,
      origen: origenFinal,
      formato: formatoFinal,
      drive_file_id: driveFileIdFinal,
      nombre_archivo: nombreArchivoFinal,
      subido_por: subidoPor,
      subido_por_nombre: subidoPorNom,
      actualizado_en: ahoraTS
    };

    if (ex) {
      actualizar('Recursos', ex._fila, payload);
    } else {
      agregarFilaPorEncabezado('Recursos', COLUMNAS_RECURSOS_HERR, payload);
    }

    let avisoCreado = null;
    if (esAdmin && d.notificar_aviso === true) {
      const destAv = gradoDestino === 'coordinacion' ? 'coordinacion' : gradoDestino;
      const msgAv = (descripcion ? descripcion + '\n' : '') + 'Carpeta: ' + carp.nombre + '\nEnlace: ' + urlFinal;
      avisoCreado = registrarAvisoSistema({
        tipo: 'general',
        destinatario: destAv,
        titulo: (ex ? 'Recurso actualizado: ' : 'Nueva herramienta: ') + titulo,
        mensaje: msgAv,
        id_autor: u.id_usuario,
        modulo: 'herramientas',
        ref_id: idRec,
        prioridad: d.aviso_urgente === true ? 'urgente' : 'normal'
      });
    }

    return {
      recurso: formatearRecursoHerramienta_(payload, carpetas),
      aviso: avisoCreado,
      mensaje: ex ? 'Recurso actualizado.' : (origenFinal === 'drive' ? 'Archivo subido y guardado en Herramientas.' : 'Enlace guardado en Herramientas.')
    };
  });
}

function eliminarRecursoHerramienta(d) {
  const u = sesion(d.token);
  if (!puedeEditarHerramientasUsuario_(u)) {
    throw new Error('Tu rol solo tiene permiso de consulta en Herramientas.');
  }
  const esAdmin = ADMIN_ROLES.includes(u.rol);
  const idRec = String(d.id_recurso || d.id || '').trim();
  if (!idRec) throw new Error('ID de recurso requerido.');

  return conBloqueo(() => {
    const hRec = hoja('Recursos');
    if (!hRec) throw new Error('Hoja Recursos no encontrada.');
    const ex = filas('Recursos').find(x => String(x.id_recurso || '').trim() === idRec && !esEjemplo(x.id_recurso));
    if (!ex) throw new Error('Recurso no encontrado.');
    if (!esAdmin && String(ex.subido_por || '').trim() !== u.id_usuario) {
      throw new Error('Solo puedes eliminar los recursos que tú subiste.');
    }
    const fid = String(ex.drive_file_id || '').trim();
    if (fid && typeof DriveApp !== 'undefined') {
      try { DriveApp.getFileById(fid).setTrashed(true); } catch (_) {}
    }
    hRec.deleteRow(ex._fila);
    return {
      id_recurso: idRec,
      drive_trashed: Boolean(fid),
      mensaje: fid ? 'Recurso eliminado y archivo enviado a la papelera de Drive.' : 'Recurso eliminado.'
    };
  });
}

function difundirHerramientaEnAvisos(d) {
  const u = sesion(d.token);
  if (!ADMIN_ROLES.includes(u.rol)) {
    throw new Error('Solo coordinación puede difundir recursos en Avisos.');
  }
  const carpetas = obtenerCarpetasHerramientas_();
  const idRec = String(d.id_recurso || '').trim();
  const carpId = String(d.carpeta_id || '').trim();
  const tokens = parsearDestinatarios(d.destinatario || 'todos');
  const destFinal = tokens.length ? tokens.join(',') : 'todos';
  const prioridad = String(d.prioridad || 'normal').trim().toLowerCase() === 'urgente' ? 'urgente' : 'normal';

  let tituloDef = '';
  let msgDef = '';
  let refId = '';
  if (idRec) {
    const rec = filas('Recursos').find(x => String(x.id_recurso || '').trim() === idRec && !esEjemplo(x.id_recurso));
    if (!rec) throw new Error('Recurso no encontrado.');
    const carp = carpetas.find(c => c.id === String(rec.carpeta_id || '').trim());
    tituloDef = 'Herramienta: ' + rec.titulo;
    msgDef = (String(rec.descripcion || '').trim() ? String(rec.descripcion).trim() + '\n' : '')
      + (carp ? 'Carpeta: ' + carp.nombre + '\n' : '')
      + 'Enlace: ' + rec.url;
    refId = rec.id_recurso;
  } else if (carpId) {
    const carp = carpetas.find(c => c.id === carpId);
    if (!carp) throw new Error('Carpeta no encontrada.');
    tituloDef = 'Carpeta de apoyo: ' + carp.nombre;
    msgDef = (carp.descripcion ? carp.descripcion + '\n' : '')
      + 'Disponible en el módulo Herramientas del tablero.'
      + (carp.drive_folder_url ? '\nCarpeta en Drive: ' + carp.drive_folder_url : '');
    refId = 'carpeta:' + carp.id;
  } else {
    throw new Error('Selecciona un recurso o una carpeta para difundir.');
  }

  const titulo = String(d.titulo || '').trim() || tituloDef;
  const mensaje = String(d.mensaje || '').trim() || msgDef;

  const av = registrarAvisoSistema({
    tipo: 'general',
    destinatario: destFinal,
    titulo: titulo,
    mensaje: mensaje,
    id_autor: u.id_usuario,
    modulo: 'herramientas',
    ref_id: refId,
    prioridad: prioridad
  });
  if (!av) throw new Error('No se pudo publicar el aviso en Avisos.');
  return { aviso: av, mensaje: 'Difundido en Avisos correctamente.' };
}


