/**
 * Poblador de datos reales del Hospital Regional ISSSTE León
 * Especialidad en Calidad de la Atención Clínica
 */

function poblarDatosReales(d) {
  admin(d.token);

  return conBloqueo(() => {
    const resumen = {};

    // 1. CONFIG
    const hConfig = hoja('Config');
    if (hConfig) {
      const valoresConfig = {
        'calificacion_aprobatoria': '8.0',
        'ponderacion_evaluacion': '0.40',
        'ponderacion_clase': '0.10',
        'ponderacion_tareas': '0.10',
        'max_retroalimentaciones': '2',
        'plazo_envio_presentacion_dias': '7',
        'plazo_retro_dias_antes': '5',
        'sesion_horas': '8',
        'codigo_recuperacion_min': '15'
      };
      const v = hConfig.getDataRange().getValues();
      for (let r = 1; r < v.length; r++) {
        const param = v[r][0];
        if (valoresConfig[param]) {
          hConfig.getRange(r + 1, 2).setValue(valoresConfig[param]);
          hConfig.getRange(r + 1, 4).setValue('definido');
        }
      }
      resumen.config = 'Actualizados parámetros de calificación y plazos 7/5';
    }

    // 2. USUARIOS OFICIALES
    const hUsuarios = hoja('Usuarios');
    const uExistentes = filas('Usuarios');
    // Borrar fila de ejemplo EJ-U1 si existe
    const ejU1 = uExistentes.find(u => String(u.id_usuario).startsWith('EJ'));
    if (ejU1) {
      hUsuarios.deleteRow(ejU1._fila);
    }

    const passDefault = 'Calidad2026!';
    let agregadosU = 0;

    USUARIOS_DATA.forEach(u => {
      const yaExiste = porCorreo(u.correo);
      if (!yaExiste) {
        const sal = Utilities.getUuid();
        hUsuarios.appendRow([
          u.id_usuario,
          u.nombre,
          u.correo.toLowerCase(),
          u.telefono || '',
          u.rol,
          u.grado,
          'activo',
          hash(passDefault, sal),
          sal,
          new Date(),
          new Date(),
          'SISTEMA',
          ''
        ]);
        agregadosU++;
      }
    });
    resumen.usuarios = 'Agregados ' + agregadosU + ' usuarios oficiales.';

    // 3. TURNOS DE REVISIÓN
    const hTurnos = hoja('Turnos_revision');
    if (hTurnos) {
      // Limpiar datos previos
      const lastRow = hTurnos.getLastRow();
      if (lastRow > 1) {
        hTurnos.getRange(2, 1, lastRow - 1, 4).clearContent();
      }
      hTurnos.getRange(2, 1, 3, 4).setValues([
        ['R1', 'R2 y R3', 'U_R2_MONSERRAT,U_R2_LUZMARIEL,U_R3_RUBI,U_R3_ANDREA', 'U_R2_MONSERRAT'],
        ['R2', 'R3', 'U_R3_RUBI,U_R3_ANDREA', 'U_R3_RUBI'],
        ['R3', 'adjunto', 'U_ADJUNTO_DAVID,U_ADJUNTO_GABRIELA,U_TITULAR_MARIANA', 'U_ADJUNTO_DAVID']
      ]);
      resumen.turnos = 'Configurados turnos de revisión round-robin R1/R2/R3';
    }

    // 4. CLASES REALES
    const hClases = hoja('Clases');
    if (hClases) {
      const hCols = asegurarColumnasHoja('Clases', COLUMNAS_EXTRA_CLASES);
      const lastRowC = hClases.getLastRow();
      if (lastRowC > 1) {
        hClases.getRange(2, 1, lastRowC - 1, hCols.length).clearContent();
      }
      const filasC = CLASES_DATA.map(c => hCols.map(col => c[col] !== undefined ? c[col] : ''));
      if (filasC.length) {
        hClases.getRange(2, 1, filasC.length, hCols.length).setValues(filasC);
      }
      resumen.clases = 'Cargadas ' + filasC.length + ' clases reales con fechas y estatus.';
    }

    // 5. GUARDIAS REALES
    const hGuardias = hoja('Guardias');
    if (hGuardias) {
      const lastRowG = hGuardias.getLastRow();
      if (lastRowG > 1) {
        hGuardias.getRange(2, 1, lastRowG - 1, hGuardias.getLastColumn()).clearContent();
      }
      const filasG = GUARDIAS_DATA.map(g => [
        g.id_guardia,
        g.fecha,
        g.id_usuario,
        g.actividades_realizadas,
        g.cumplida,
        g.observaciones
      ]);
      if (filasG.length) {
        hGuardias.getRange(2, 1, filasG.length, 6).setValues(filasG);
      }
      resumen.guardias = 'Cargadas ' + filasG.length + ' guardias del rol oficial (junio 2026 - febrero 2027).';
    }

    // 6. AVISOS REALES
    const hAvisos = hoja('Avisos');
    if (hAvisos) {
      const lastRowA = hAvisos.getLastRow();
      if (lastRowA > 1) {
        hAvisos.getRange(2, 1, lastRowA - 1, hAvisos.getLastColumn()).clearContent();
      }
      hAvisos.getRange(2, 1, 4, 9).setValues([
        [
          'AV-01',
          'general',
          'todos',
          'Próxima entrega de presentación (R1)',
          'Dr. Fernando Manuel Hernández debe enviar la presentación de "Introducción a la calidad y modelos" para revisión de Monse.',
          '2026-11-15',
          '2026-11-25',
          'urgente',
          'U_ADJUNTO_DAVID'
        ],
        [
          'AV-02',
          'general',
          'todos',
          'Ajustes temáticos de Administración',
          'Dra. Luzmariel Terrones (R2) notificó ajustes en el temario de Organización y Dirección.',
          '2026-11-18',
          '2026-11-30',
          'normal',
          'U_R2_LUZMARIEL'
        ],
        [
          'AV-03',
          'general',
          'todos',
          'Evaluación Departamental de Noviembre',
          'Programada para aplicarse con base en las unidades vistas de Administración y Control. Rúbricas disponibles en Recursos.',
          '2026-11-18',
          '2026-11-30',
          'normal',
          'U_TITULAR_MARIANA'
        ],
        [
          'AV-04',
          'general',
          'todos',
          'Rol de Guardias Noviembre-Diciembre',
          'Verificar asignación en SAME, Calidad y Servicio Rotante. Los días festivos tienen horario de 08:00 a 16:00.',
          '2026-11-01',
          '2026-12-31',
          'normal',
          'U_ADJUNTO_DAVID'
        ]
      ]);
      resumen.avisos = 'Cargados 4 avisos activos de la coordinación.';
    }

    // 7. ROTACIONES Y CATÁLOGO OFICIAL
    const hRotCat = hoja('Rotaciones_catalogo');
    if (hRotCat && typeof ROTACIONES_CATALOGO_DATA !== 'undefined' && Array.isArray(ROTACIONES_CATALOGO_DATA)) {
      const colsCat = asegurarColumnasHoja('Rotaciones_catalogo', COLUMNAS_EXTRA_ROTACIONES_CAT);
      const lastRowRC = hRotCat.getLastRow();
      if (lastRowRC > 1) {
        hRotCat.getRange(2, 1, lastRowRC - 1, colsCat.length).clearContent();
      }
      const filasCat = ROTACIONES_CATALOGO_DATA.map(c => colsCat.map(col => c[col] !== undefined ? c[col] : ''));
      if (filasCat.length) {
        hRotCat.getRange(2, 1, filasCat.length, colsCat.length).setValues(filasCat);
      }
      resumen.rotaciones_catalogo = 'Cargados ' + filasCat.length + ' servicios en el catálogo de rotaciones.';
    }

    const hRot = hoja('Rotaciones');
    if (hRot && typeof ROTACIONES_OFICIALES_DATA !== 'undefined' && Array.isArray(ROTACIONES_OFICIALES_DATA)) {
      const colsRot = asegurarColumnasHoja('Rotaciones', COLUMNAS_EXTRA_ROTACIONES);
      const lastRowR = hRot.getLastRow();
      if (lastRowR > 1) {
        hRot.getRange(2, 1, lastRowR - 1, colsRot.length).clearContent();
      }
      const hoyR = fechaHoyISO();
      const filasRot = ROTACIONES_OFICIALES_DATA.map(r => {
        const fi = normalizarFechaISO(r.fecha_inicio);
        const ff = normalizarFechaISO(r.fecha_fin);
        const obj = {
          id_rotacion: r.id_rotacion,
          ciclo: r.ciclo || calcularCicloResidencia(fi),
          id_usuario: r.id_usuario,
          residente: r.residente || '',
          grado: r.grado || '',
          id_servicio: r.id_servicio || '',
          tipo: r.tipo || 'intrahospitalaria',
          hospital: r.hospital || 'HR/HAE León',
          servicio: r.servicio || '',
          adscrito: r.adscrito || '',
          fecha_inicio: fi,
          fecha_fin: ff,
          meses: Array.isArray(r.meses) ? r.meses.join(',') : String(r.meses || ''),
          estatus: calcularEstatusRotacion(fi, ff, '', hoyR),
          calificacion_final: '',
          observaciones: 'Programa Operativo Oficial 2026-2027'
        };
        return colsRot.map(col => obj[col] !== undefined ? obj[col] : '');
      });
      if (filasRot.length) {
        hRot.getRange(2, 1, filasRot.length, colsRot.length).setValues(filasRot);
      }
      resumen.rotaciones = 'Cargadas ' + filasRot.length + ' rotaciones oficiales 2026-2027.';
    }

    return resumen;
  });
}
