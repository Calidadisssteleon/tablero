const USUARIOS_DATA = [
  {
    "id_usuario": "U_TITULAR_MARIANA",
    "nombre": "Dra. Luz Mariana Martínez Ramírez",
    "correo": "lmmartz26@gmail.com",
    "telefono": "",
    "rol": "titular",
    "grado": "titular",
    "estado": "activo"
  },
  {
    "id_usuario": "U_ADJUNTO_DAVID",
    "nombre": "Ing. José David Zárate Virgen",
    "correo": "dave90ia@gmail.com",
    "telefono": "",
    "rol": "adjunto",
    "grado": "adjunto",
    "estado": "activo"
  },
  {
    "id_usuario": "U_ADJUNTO_GABRIELA",
    "nombre": "MGCES. Gabriela Álvarez Sánchez",
    "correo": "gabriela.alvarez@issste.gob.mx",
    "telefono": "",
    "rol": "adjunto",
    "grado": "adjunto",
    "estado": "activo"
  },
  {
    "id_usuario": "U_R3_RUBI",
    "nombre": "Dra. Rubi Daniela Sotelo Serna",
    "correo": "rubisotelo94@gmail.com",
    "telefono": "",
    "rol": "R3",
    "grado": "R3",
    "estado": "activo"
  },
  {
    "id_usuario": "U_R3_ANDREA",
    "nombre": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "correo": "andrea.mendezro20@gmail.com",
    "telefono": "",
    "rol": "R3",
    "grado": "R3",
    "estado": "activo"
  },
  {
    "id_usuario": "U_R2_MONSERRAT",
    "nombre": "Dra. Monserrat García Vega",
    "correo": "monse.garcia@gmail.com",
    "telefono": "",
    "rol": "R2",
    "grado": "R2",
    "estado": "activo"
  },
  {
    "id_usuario": "U_R2_LUZMARIEL",
    "nombre": "Dra. Luzmariel Terrones",
    "correo": "mariel.terrones@gmail.com",
    "telefono": "",
    "rol": "R2",
    "grado": "R2",
    "estado": "activo"
  },
  {
    "id_usuario": "U_R1_FERNANDO",
    "nombre": "Dr. Fernando Manuel Hernández Ortiz",
    "correo": "hfernando3213@gmail.com",
    "telefono": "",
    "rol": "R1",
    "grado": "R1",
    "estado": "activo"
  },
  {
    "id_usuario": "U_R1_JOSE",
    "nombre": "Dr. José Antonio Ayala Uribe",
    "correo": "jose.ayala@gmail.com",
    "telefono": "",
    "rol": "R1",
    "grado": "R1",
    "estado": "activo"
  }
];

const CLASES_DATA = [
  {
    "id_clase": "C001",
    "tema": "Funciones de los administradores y Planeación: Introducción y marco teórico",
    "grado": "R1",
    "fecha": "2026-07-06",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Fernando | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C002",
    "tema": "Integración del personal y ciclo del empleado",
    "grado": "R1",
    "fecha": "2026-07-13",
    "hora": "13:00",
    "id_expone": "U_R2_LUZMARIEL",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Mariel | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C003",
    "tema": "Conceptos de planeación y Planeación Estratégica (FODA, EFI, EFE)",
    "grado": "R1",
    "fecha": "2026-07-16",
    "hora": "13:00",
    "id_expone": "U_R3_RUBI",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Rubi | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C004",
    "tema": "Diagrama de Pert, Gantt y Ruta crítica en salud",
    "grado": "R1",
    "fecha": "2026-07-22",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Fernando | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C005",
    "tema": "Marketing en administración, Fuerzas de Porter y Benchmarking",
    "grado": "R1",
    "fecha": "2026-07-28",
    "hora": "13:00",
    "id_expone": "U_TITULAR_MARIANA",
    "id_revisor": "U_ADJUNTO_DAVID",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dra. Mariana | Asesor: Ing. David Zárate Virgen"
  },
  {
    "id_clase": "C006",
    "tema": "Organización, marco teórico y organigramas hospitalarios",
    "grado": "R1",
    "fecha": "2026-07-31",
    "hora": "13:00",
    "id_expone": "U_R2_MONSERRAT",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Monse | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C007",
    "tema": "Estructura organizacional, formal e informal y reajuste",
    "grado": "R1",
    "fecha": "2026-08-05",
    "hora": "13:00",
    "id_expone": "U_R3_ANDREA",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Andrea | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C008",
    "tema": "Niveles organizacionales, gestión administrativa y reingeniería",
    "grado": "R1",
    "fecha": "2026-08-12",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Fernando | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C009",
    "tema": "Autoridad y poder, descentralización y delegación efectiva",
    "grado": "R1",
    "fecha": "2026-08-20",
    "hora": "13:00",
    "id_expone": "U_DOCENTE_JAVIER",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dr. Javier | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C010",
    "tema": "Función de dirección, ciclo del empleado y liderazgo humanista",
    "grado": "R1",
    "fecha": "2026-08-26",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Fer | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C011",
    "tema": "Motivación laboral, Maslow, Herzberg y enriquecimiento del puesto",
    "grado": "R1",
    "fecha": "2026-09-01",
    "hora": "13:00",
    "id_expone": "U_TITULAR_MARIANA",
    "id_revisor": "U_ADJUNTO_DAVID",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dra. Mariana | Asesor: Ing. David Zárate Virgen"
  },
  {
    "id_clase": "C012",
    "tema": "Liderazgo en Dirección, cuadrícula gerencial de Blake y Mouton",
    "grado": "R1",
    "fecha": "2026-09-11",
    "hora": "13:00",
    "id_expone": "U_R2_MONSERRAT",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Monse | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C013",
    "tema": "Coaching ejecutivo, personal y de equipos en salud",
    "grado": "R1",
    "fecha": "2026-09-17",
    "hora": "13:00",
    "id_expone": "U_R2_MONSERRAT",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Monse | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C014",
    "tema": "Comités, equipos y toma grupal de decisiones en hospitales",
    "grado": "R1",
    "fecha": "2026-09-24",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Fer | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C015",
    "tema": "Dirección Estratégica, modelo 7S de McKinsey y Reuniones efectivas",
    "grado": "R1",
    "fecha": "2026-10-06",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Fer | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C016",
    "tema": "Introducción de Control, Dupont, analítica y tipos de control",
    "grado": "R1",
    "fecha": "2026-11-09",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_R2_LUZMARIEL",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: R1 ANGELA Y EDGAR | Asesor: Mariel"
  },
  {
    "id_clase": "C017",
    "tema": "Puntos de control clave, sistemas Push/Pull y control en tiempo real",
    "grado": "R1",
    "fecha": "2026-11-12",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_R2_MONSERRAT",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Fernando | Asesor: Monse"
  },
  {
    "id_clase": "C018",
    "tema": "Presupuesto y cuadro de mando integral como gestión estratégica",
    "grado": "R1",
    "fecha": "2026-11-12",
    "hora": "13:00",
    "id_expone": "U_R1_JOSE",
    "id_revisor": "U_R2_LUZMARIEL",
    "estatus": "concluida",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: R1 MAGALY E IVAN | Asesor: Mariel"
  },
  {
    "id_clase": "C019",
    "tema": "¿Cómo hacer un presupuesto hospitalario?",
    "grado": "R1",
    "fecha": "2026-11-19",
    "hora": "13:00",
    "id_expone": "U_TITULAR_MARIANA",
    "id_revisor": "U_ADJUNTO_DAVID",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dra. Mariana | Asesor: Ing. David Zárate Virgen"
  },
  {
    "id_clase": "C020",
    "tema": "Gestión del conocimiento, principios de visualización e ISO 9001:2015",
    "grado": "R1",
    "fecha": "2026-11-20",
    "hora": "13:00",
    "id_expone": "U_DOCENTE_RAYGADAS",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dr. Luis Raygadas | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C021",
    "tema": "Administrar por números y modelo de toma de decisiones basado en datos",
    "grado": "R1",
    "fecha": "2026-11-23",
    "hora": "13:00",
    "id_expone": "U_DOCENTE_RAYGADAS",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dr. Luis Raygadas | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C022",
    "tema": "Tecnologías de la información para control de procesos y trazabilidad",
    "grado": "R1",
    "fecha": "2026-11-23",
    "hora": "13:00",
    "id_expone": "U_ADJUNTO_DAVID",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: C. JOSE DAVID ZARATE VIRGEN | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C023",
    "tema": "Introducción a la calidad, modelos y sistemas de gestión de calidad",
    "grado": "R1",
    "fecha": "2026-11-25",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_R2_MONSERRAT",
    "estatus": "en revisión",
    "intentos_usados": 1,
    "id_cambio": "",
    "observaciones": "Ponente oficial: R1 Dr. Fernando | Asesor: Monse"
  },
  {
    "id_clase": "C024",
    "tema": "Modelo Europeo de Excelencia (EFQM) y autoevaluación",
    "grado": "R1",
    "fecha": "2026-12-14",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_R2_LUZMARIEL",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: R1 Dr. Fernando | Asesor: Mariel"
  },
  {
    "id_clase": "C025",
    "tema": "Joint Commission y acreditación hospitalaria de estándares de calidad",
    "grado": "R1",
    "fecha": "2026-12-17",
    "hora": "13:00",
    "id_expone": "U_R1_FERNANDO",
    "id_revisor": "U_R2_MONSERRAT",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: R1 Dr. Fernando | Asesor: Monse"
  },
  {
    "id_clase": "C026",
    "tema": "Modelos Mexicanos de Calidad en Salud",
    "grado": "R1",
    "fecha": "2026-12-23",
    "hora": "13:00",
    "id_expone": "U_DOCENTE_OYUKI",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dra. Oyuki | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C027",
    "tema": "Hoshin Kanri: alineación estratégica y ciclo PHVA",
    "grado": "R1",
    "fecha": "2026-12-24",
    "hora": "13:00",
    "id_expone": "U_TITULAR_MARIANA",
    "id_revisor": "U_ADJUNTO_DAVID",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dra. Mariana | Asesor: Ing. David Zárate Virgen"
  },
  {
    "id_clase": "C028",
    "tema": "Modelo Canadiense (Qmentum) de acreditación en salud",
    "grado": "R1",
    "fecha": "2026-12-29",
    "hora": "13:00",
    "id_expone": "U_DOCENTE_PINTOR",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dr. Emmanuel Pintor | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C029",
    "tema": "Premio Deming y gestión de calidad total (TQM)",
    "grado": "R3",
    "fecha": "2027-01-04",
    "hora": "13:00",
    "id_expone": "U_R3_ANDREA",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: R3 Dra. Andrea | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C030",
    "tema": "Productividad, administración de operaciones y metodologías Lean/Kaizen",
    "grado": "R3",
    "fecha": "2027-01-07",
    "hora": "13:00",
    "id_expone": "U_R3_RUBI",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: R3 Dra. Rubi | Asesor: Dra. Mariana"
  },
  {
    "id_clase": "C031",
    "tema": "Herramientas Estadísticas de Calidad (AMEF, SPC, Six Sigma)",
    "grado": "R1",
    "fecha": "2027-01-13",
    "hora": "13:00",
    "id_expone": "U_DOCENTE_VAZQUEZ",
    "id_revisor": "U_TITULAR_MARIANA",
    "estatus": "programada",
    "intentos_usados": 0,
    "id_cambio": "",
    "observaciones": "Ponente oficial: Dr. Vázquez | Asesor: Dra. Mariana"
  }
];

const GUARDIAS_DATA = [
  {
    "id_guardia": "G001",
    "fecha": "2026-06-01",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G002",
    "fecha": "2026-06-02",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G003",
    "fecha": "2026-06-03",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G004",
    "fecha": "2026-06-04",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G005",
    "fecha": "2026-06-05",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G006",
    "fecha": "2026-06-08",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G007",
    "fecha": "2026-06-09",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G008",
    "fecha": "2026-06-10",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G009",
    "fecha": "2026-06-11",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G010",
    "fecha": "2026-06-12",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G011",
    "fecha": "2026-06-15",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G012",
    "fecha": "2026-06-16",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G013",
    "fecha": "2026-06-17",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G014",
    "fecha": "2026-06-18",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G015",
    "fecha": "2026-06-19",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G016",
    "fecha": "2026-06-22",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G017",
    "fecha": "2026-06-23",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G018",
    "fecha": "2026-06-24",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G019",
    "fecha": "2026-06-25",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G020",
    "fecha": "2026-06-26",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G021",
    "fecha": "2026-06-29",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G022",
    "fecha": "2026-06-30",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G023",
    "fecha": "2026-07-01",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G024",
    "fecha": "2026-07-02",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G025",
    "fecha": "2026-07-03",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G026",
    "fecha": "2026-07-06",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G027",
    "fecha": "2026-07-07",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G028",
    "fecha": "2026-07-08",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G029",
    "fecha": "2026-07-09",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G030",
    "fecha": "2026-07-10",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G031",
    "fecha": "2026-07-13",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G032",
    "fecha": "2026-07-14",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G033",
    "fecha": "2026-07-15",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G034",
    "fecha": "2026-07-16",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G035",
    "fecha": "2026-07-17",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G036",
    "fecha": "2026-07-20",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G037",
    "fecha": "2026-07-21",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G038",
    "fecha": "2026-07-22",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G039",
    "fecha": "2026-07-23",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G040",
    "fecha": "2026-07-24",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G041",
    "fecha": "2026-07-27",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G042",
    "fecha": "2026-07-28",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G043",
    "fecha": "2026-07-29",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G044",
    "fecha": "2026-07-30",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G045",
    "fecha": "2026-07-31",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G046",
    "fecha": "2026-08-03",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G047",
    "fecha": "2026-08-04",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G048",
    "fecha": "2026-08-05",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G049",
    "fecha": "2026-08-06",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G050",
    "fecha": "2026-08-07",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G051",
    "fecha": "2026-08-10",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G052",
    "fecha": "2026-08-11",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G053",
    "fecha": "2026-08-12",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G054",
    "fecha": "2026-08-13",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G055",
    "fecha": "2026-08-14",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G056",
    "fecha": "2026-08-17",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G057",
    "fecha": "2026-08-18",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G058",
    "fecha": "2026-08-19",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G059",
    "fecha": "2026-08-20",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G060",
    "fecha": "2026-08-21",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G061",
    "fecha": "2026-08-24",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G062",
    "fecha": "2026-08-25",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G063",
    "fecha": "2026-08-26",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G064",
    "fecha": "2026-08-27",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G065",
    "fecha": "2026-08-28",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G066",
    "fecha": "2026-08-31",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G067",
    "fecha": "2026-09-01",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G068",
    "fecha": "2026-09-02",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G069",
    "fecha": "2026-09-03",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G070",
    "fecha": "2026-09-04",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G071",
    "fecha": "2026-09-07",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G072",
    "fecha": "2026-09-08",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G073",
    "fecha": "2026-09-09",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G074",
    "fecha": "2026-09-10",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G075",
    "fecha": "2026-09-11",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G076",
    "fecha": "2026-09-14",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G077",
    "fecha": "2026-09-15",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G078",
    "fecha": "2026-09-16",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (8:00-16:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G079",
    "fecha": "2026-09-17",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G080",
    "fecha": "2026-09-18",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G081",
    "fecha": "2026-09-21",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G082",
    "fecha": "2026-09-22",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G083",
    "fecha": "2026-09-23",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G084",
    "fecha": "2026-09-24",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G085",
    "fecha": "2026-09-25",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G086",
    "fecha": "2026-09-28",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G087",
    "fecha": "2026-09-29",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G088",
    "fecha": "2026-09-30",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G089",
    "fecha": "2026-10-01",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G090",
    "fecha": "2026-10-02",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G091",
    "fecha": "2026-10-05",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G092",
    "fecha": "2026-10-06",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G093",
    "fecha": "2026-10-07",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G094",
    "fecha": "2026-10-08",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G095",
    "fecha": "2026-10-09",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G096",
    "fecha": "2026-10-12",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G097",
    "fecha": "2026-10-13",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G098",
    "fecha": "2026-10-14",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G099",
    "fecha": "2026-10-15",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G100",
    "fecha": "2026-10-16",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G101",
    "fecha": "2026-10-19",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G102",
    "fecha": "2026-10-20",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G103",
    "fecha": "2026-10-21",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G104",
    "fecha": "2026-10-22",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G105",
    "fecha": "2026-10-23",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G106",
    "fecha": "2026-10-26",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G107",
    "fecha": "2026-10-27",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G108",
    "fecha": "2026-10-28",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G109",
    "fecha": "2026-10-29",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G110",
    "fecha": "2026-10-30",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G111",
    "fecha": "2026-11-02",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G112",
    "fecha": "2026-11-03",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G113",
    "fecha": "2026-11-04",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G114",
    "fecha": "2026-11-05",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G115",
    "fecha": "2026-11-06",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G116",
    "fecha": "2026-11-09",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G117",
    "fecha": "2026-11-10",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G118",
    "fecha": "2026-11-11",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G119",
    "fecha": "2026-11-12",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G120",
    "fecha": "2026-11-13",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G121",
    "fecha": "2026-11-16",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (08:00-16:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G122",
    "fecha": "2026-11-17",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "sí",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G123",
    "fecha": "2026-11-18",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G124",
    "fecha": "2026-11-19",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G125",
    "fecha": "2026-11-20",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G126",
    "fecha": "2026-11-23",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G127",
    "fecha": "2026-11-24",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G128",
    "fecha": "2026-11-25",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G129",
    "fecha": "2026-11-26",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G130",
    "fecha": "2026-11-27",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G131",
    "fecha": "2026-11-30",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G132",
    "fecha": "2026-12-01",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G133",
    "fecha": "2026-12-02",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G134",
    "fecha": "2026-12-03",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G135",
    "fecha": "2026-12-04",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G136",
    "fecha": "2026-12-07",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G137",
    "fecha": "2026-12-08",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G138",
    "fecha": "2026-12-09",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G139",
    "fecha": "2026-12-10",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G140",
    "fecha": "2026-12-11",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G141",
    "fecha": "2026-12-14",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G142",
    "fecha": "2026-12-15",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G143",
    "fecha": "2026-12-16",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G144",
    "fecha": "2026-12-17",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G145",
    "fecha": "2026-12-18",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G146",
    "fecha": "2026-12-21",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G147",
    "fecha": "2026-12-22",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G148",
    "fecha": "2026-12-23",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G149",
    "fecha": "2026-12-24",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G150",
    "fecha": "2026-12-25",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (08:00-16:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G151",
    "fecha": "2026-12-28",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G152",
    "fecha": "2026-12-29",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G153",
    "fecha": "2026-12-30",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G154",
    "fecha": "2026-12-31",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G155",
    "fecha": "2027-01-01",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (08:00-16:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G156",
    "fecha": "2027-01-04",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G157",
    "fecha": "2027-01-05",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G158",
    "fecha": "2027-01-06",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G159",
    "fecha": "2027-01-07",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G160",
    "fecha": "2027-01-08",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G161",
    "fecha": "2027-01-11",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G162",
    "fecha": "2027-01-12",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G163",
    "fecha": "2027-01-13",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G164",
    "fecha": "2027-01-14",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G165",
    "fecha": "2027-01-15",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G166",
    "fecha": "2027-01-18",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G167",
    "fecha": "2027-01-19",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G168",
    "fecha": "2027-01-20",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G169",
    "fecha": "2027-01-21",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G170",
    "fecha": "2027-01-22",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G171",
    "fecha": "2027-01-25",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G172",
    "fecha": "2027-01-26",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G173",
    "fecha": "2027-01-27",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G174",
    "fecha": "2027-01-28",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G175",
    "fecha": "2027-01-29",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G176",
    "fecha": "2027-02-01",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (08:00-16:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G177",
    "fecha": "2027-02-02",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G178",
    "fecha": "2027-02-03",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G179",
    "fecha": "2027-02-04",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G180",
    "fecha": "2027-02-05",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G181",
    "fecha": "2027-02-08",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G182",
    "fecha": "2027-02-09",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G183",
    "fecha": "2027-02-10",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G184",
    "fecha": "2027-02-11",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G185",
    "fecha": "2027-02-12",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G186",
    "fecha": "2027-02-15",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G187",
    "fecha": "2027-02-16",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G188",
    "fecha": "2027-02-17",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G189",
    "fecha": "2027-02-18",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G190",
    "fecha": "2027-02-19",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G191",
    "fecha": "2027-02-22",
    "id_usuario": "U_R3_RUBI",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G192",
    "fecha": "2027-02-23",
    "id_usuario": "U_R3_ANDREA",
    "actividades_realizadas": "SAME (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G193",
    "fecha": "2027-02-24",
    "id_usuario": "U_R2_LUZMARIEL",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G194",
    "fecha": "2027-02-25",
    "id_usuario": "U_R2_MONSERRAT",
    "actividades_realizadas": "SERVICIO ROTANTE (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  },
  {
    "id_guardia": "G195",
    "fecha": "2027-02-26",
    "id_usuario": "U_R1_FERNANDO",
    "actividades_realizadas": "CALIDAD HOSPITALARIA (15:00-20:00)",
    "cumplida": "pendiente",
    "observaciones": "Rol oficial de guardia"
  }
];

const VACACIONES_OFICIALES_DATA = [
  {
    "id_vacacion": "VAC01",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "periodo": 1,
    "fecha_inicio": "2026-07-06",
    "fecha_fin": "2026-07-17"
  },
  {
    "id_vacacion": "VAC02",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "periodo": 2,
    "fecha_inicio": "2026-12-21",
    "fecha_fin": "2027-01-01"
  },
  {
    "id_vacacion": "VAC03",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "periodo": 1,
    "fecha_inicio": "2026-06-01",
    "fecha_fin": "2026-06-12"
  },
  {
    "id_vacacion": "VAC04",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "periodo": 2,
    "fecha_inicio": "2026-10-18",
    "fecha_fin": "2026-10-29"
  },
  {
    "id_vacacion": "VAC05",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "periodo": 1,
    "fecha_inicio": "2026-07-06",
    "fecha_fin": "2026-07-17"
  },
  {
    "id_vacacion": "VAC06",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "periodo": 2,
    "fecha_inicio": "2026-12-01",
    "fecha_fin": "2026-12-15"
  },
  {
    "id_vacacion": "VAC07",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "periodo": 1,
    "fecha_inicio": "2026-05-04",
    "fecha_fin": "2026-05-15"
  },
  {
    "id_vacacion": "VAC08",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "periodo": 2,
    "fecha_inicio": "2026-10-26",
    "fecha_fin": "2026-11-06"
  },
  {
    "id_vacacion": "VAC09",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "periodo": 1,
    "fecha_inicio": "2026-07-20",
    "fecha_fin": "2026-07-31"
  },
  {
    "id_vacacion": "VAC10",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "periodo": 2,
    "fecha_inicio": "2026-11-30",
    "fecha_fin": "2026-12-11"
  },
  {
    "id_vacacion": "VAC11",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_JOSE",
    "residente": "Dr. José Antonio Ayala Uribe",
    "grado": "R1",
    "periodo": 1,
    "fecha_inicio": "2026-07-20",
    "fecha_fin": "2026-07-31"
  },
  {
    "id_vacacion": "VAC12",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_JOSE",
    "residente": "Dr. José Antonio Ayala Uribe",
    "grado": "R1",
    "periodo": 2,
    "fecha_inicio": "2026-11-30",
    "fecha_fin": "2026-12-11"
  }
];

const ROTACIONES_CATALOGO_DATA = [
  {
    "id_servicio": "SV01",
    "servicio": "Urgencias",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Dr. Ordoñez",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV02",
    "servicio": "Calidad",
    "tipo": "externa",
    "sede": "Secretaría de Salud de Querétaro (SESEQ)",
    "duracion_meses": 2,
    "adscrito": "Dr. Luque",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV03",
    "servicio": "Recursos Humanos",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Ing. Cárdenas",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV04",
    "servicio": "Calidad",
    "tipo": "externa",
    "sede": "Hospital Español CDMX",
    "duracion_meses": 2,
    "adscrito": "Dr. Puppo",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV05",
    "servicio": "Servicios Generales",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Lic. Aviña",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV06",
    "servicio": "Calidad",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Dra. Luz Mariana Martínez Ramírez",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV07",
    "servicio": "Calidad",
    "tipo": "externa",
    "sede": "Hospital General de San Juan del Río",
    "duracion_meses": 1,
    "adscrito": "Dr. Ramírez",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV08",
    "servicio": "Oncología",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "HR/HAE León",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV09",
    "servicio": "Calidad",
    "tipo": "externa",
    "sede": "Hospital Regional de Alta Especialidad del Bajío (HRAEB)",
    "duracion_meses": 2,
    "adscrito": "Dra. Ayala",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV10",
    "servicio": "Enseñanza",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Dr. Osvaldo Rafael Ramírez Ibarra",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV11",
    "servicio": "Coordinación de Calidad",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 1,
    "adscrito": "Dra. Luz Mariana Martínez Ramírez",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV12",
    "servicio": "Calidad",
    "tipo": "externa",
    "sede": "CAISAME León",
    "duracion_meses": 2,
    "adscrito": "Dr. Juárez",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV13",
    "servicio": "Ginecología",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Dr. Zaragoza",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV14",
    "servicio": "Medicina Interna",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 1,
    "adscrito": "Dr. González",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV15",
    "servicio": "Fisioterapia",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "HR/HAE León",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV16",
    "servicio": "Pediatría",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Dra. Arceo",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV17",
    "servicio": "Planeación",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Dr. Sánchez",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV18",
    "servicio": "Atención al Derechohabiente (ADH)",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Dra. Rodríguez",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV19",
    "servicio": "SAME",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Ing. José David Zárate Virgen",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV20",
    "servicio": "Enfermería",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "Lic. Torres",
    "formato_url": "",
    "requisitos": ""
  },
  {
    "id_servicio": "SV21",
    "servicio": "Cirugía",
    "tipo": "intrahospitalaria",
    "sede": "HR/HAE León",
    "duracion_meses": 2,
    "adscrito": "HR/HAE León",
    "formato_url": "",
    "requisitos": ""
  }
];

const ROTACIONES_OFICIALES_DATA = [
  {
    "id_rotacion": "ROT01",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "id_servicio": "SV01",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Urgencias",
    "fecha_inicio": "2026-03-01",
    "fecha_fin": "2026-04-30",
    "meses": [
      "2026-03",
      "2026-04"
    ],
    "adscrito": "Dr. Ordoñez"
  },
  {
    "id_rotacion": "ROT02",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "id_servicio": "SV02",
    "tipo": "externa",
    "hospital": "Secretaría de Salud de Querétaro (SESEQ)",
    "servicio": "Calidad",
    "fecha_inicio": "2026-05-01",
    "fecha_fin": "2026-06-30",
    "meses": [
      "2026-05",
      "2026-06"
    ],
    "adscrito": "Dr. Luque"
  },
  {
    "id_rotacion": "ROT03",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "id_servicio": "SV03",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Recursos Humanos",
    "fecha_inicio": "2026-07-01",
    "fecha_fin": "2026-08-31",
    "meses": [
      "2026-07",
      "2026-08"
    ],
    "adscrito": "Ing. Cárdenas"
  },
  {
    "id_rotacion": "ROT04",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "id_servicio": "SV04",
    "tipo": "externa",
    "hospital": "Hospital Español CDMX",
    "servicio": "Calidad",
    "fecha_inicio": "2026-09-01",
    "fecha_fin": "2026-10-31",
    "meses": [
      "2026-09",
      "2026-10"
    ],
    "adscrito": "Dr. Puppo"
  },
  {
    "id_rotacion": "ROT05",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "id_servicio": "SV05",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Servicios Generales",
    "fecha_inicio": "2026-11-01",
    "fecha_fin": "2026-12-31",
    "meses": [
      "2026-11",
      "2026-12"
    ],
    "adscrito": "Lic. Aviña"
  },
  {
    "id_rotacion": "ROT06",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_RUBI",
    "residente": "Dra. Rubi Daniela Sotelo Serna",
    "grado": "R3",
    "id_servicio": "SV06",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Calidad",
    "fecha_inicio": "2027-01-01",
    "fecha_fin": "2027-02-28",
    "meses": [
      "2027-01",
      "2027-02"
    ],
    "adscrito": "Dra. Luz Mariana Martínez Ramírez"
  },
  {
    "id_rotacion": "ROT07",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "id_servicio": "SV06",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Calidad",
    "fecha_inicio": "2026-03-01",
    "fecha_fin": "2026-04-30",
    "meses": [
      "2026-03",
      "2026-04"
    ],
    "adscrito": "Dra. Luz Mariana Martínez Ramírez"
  },
  {
    "id_rotacion": "ROT08",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "id_servicio": "SV05",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Servicios Generales",
    "fecha_inicio": "2026-05-01",
    "fecha_fin": "2026-06-30",
    "meses": [
      "2026-05",
      "2026-06"
    ],
    "adscrito": "Lic. Aviña"
  },
  {
    "id_rotacion": "ROT09",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "id_servicio": "SV02",
    "tipo": "externa",
    "hospital": "Secretaría de Salud de Querétaro (SESEQ)",
    "servicio": "Calidad",
    "fecha_inicio": "2026-07-01",
    "fecha_fin": "2026-08-31",
    "meses": [
      "2026-07",
      "2026-08"
    ],
    "adscrito": "Dr. Luque"
  },
  {
    "id_rotacion": "ROT10",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "id_servicio": "SV07",
    "tipo": "externa",
    "hospital": "Hospital General de San Juan del Río",
    "servicio": "Calidad",
    "fecha_inicio": "2026-09-01",
    "fecha_fin": "2026-09-30",
    "meses": [
      "2026-09"
    ],
    "adscrito": "Dr. Ramírez"
  },
  {
    "id_rotacion": "ROT11",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "id_servicio": "SV01",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Urgencias",
    "fecha_inicio": "2026-10-01",
    "fecha_fin": "2026-10-31",
    "meses": [
      "2026-10"
    ],
    "adscrito": "Dr. Ordoñez"
  },
  {
    "id_rotacion": "ROT12",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "id_servicio": "SV04",
    "tipo": "externa",
    "hospital": "Hospital Español CDMX",
    "servicio": "Calidad",
    "fecha_inicio": "2026-11-01",
    "fecha_fin": "2026-12-31",
    "meses": [
      "2026-11",
      "2026-12"
    ],
    "adscrito": "Dr. Puppo"
  },
  {
    "id_rotacion": "ROT13",
    "ciclo": "2026-2027",
    "id_usuario": "U_R3_ANDREA",
    "residente": "Dra. Andrea Guadalupe Méndez Rodríguez",
    "grado": "R3",
    "id_servicio": "SV06",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Calidad",
    "fecha_inicio": "2027-01-01",
    "fecha_fin": "2027-02-28",
    "meses": [
      "2027-01",
      "2027-02"
    ],
    "adscrito": "Dra. Luz Mariana Martínez Ramírez"
  },
  {
    "id_rotacion": "ROT14",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "id_servicio": "SV08",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Oncología",
    "fecha_inicio": "2026-03-01",
    "fecha_fin": "2026-04-30",
    "meses": [
      "2026-03",
      "2026-04"
    ],
    "adscrito": "HR/HAE León"
  },
  {
    "id_rotacion": "ROT15",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "id_servicio": "SV09",
    "tipo": "externa",
    "hospital": "Hospital Regional de Alta Especialidad del Bajío (HRAEB)",
    "servicio": "Calidad",
    "fecha_inicio": "2026-05-01",
    "fecha_fin": "2026-06-30",
    "meses": [
      "2026-05",
      "2026-06"
    ],
    "adscrito": "Dra. Ayala"
  },
  {
    "id_rotacion": "ROT16",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "id_servicio": "SV10",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Enseñanza",
    "fecha_inicio": "2026-07-01",
    "fecha_fin": "2026-08-31",
    "meses": [
      "2026-07",
      "2026-08"
    ],
    "adscrito": "Dr. Osvaldo Rafael Ramírez Ibarra"
  },
  {
    "id_rotacion": "ROT17",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "id_servicio": "SV11",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Coordinación de Calidad",
    "fecha_inicio": "2026-09-01",
    "fecha_fin": "2026-09-30",
    "meses": [
      "2026-09"
    ],
    "adscrito": "Dra. Luz Mariana Martínez Ramírez"
  },
  {
    "id_rotacion": "ROT18",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "id_servicio": "SV12",
    "tipo": "externa",
    "hospital": "CAISAME León",
    "servicio": "Calidad",
    "fecha_inicio": "2026-10-01",
    "fecha_fin": "2026-11-30",
    "meses": [
      "2026-10",
      "2026-11"
    ],
    "adscrito": "Dr. Juárez"
  },
  {
    "id_rotacion": "ROT19",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "id_servicio": "SV13",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Ginecología",
    "fecha_inicio": "2026-12-01",
    "fecha_fin": "2027-01-31",
    "meses": [
      "2026-12",
      "2027-01"
    ],
    "adscrito": "Dr. Zaragoza"
  },
  {
    "id_rotacion": "ROT20",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_MONSERRAT",
    "residente": "Dra. Monserrat García Vega",
    "grado": "R2",
    "id_servicio": "SV14",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Medicina Interna",
    "fecha_inicio": "2027-02-01",
    "fecha_fin": "2027-02-28",
    "meses": [
      "2027-02"
    ],
    "adscrito": "Dr. González"
  },
  {
    "id_rotacion": "ROT21",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "id_servicio": "SV15",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Fisioterapia",
    "fecha_inicio": "2026-03-01",
    "fecha_fin": "2026-04-30",
    "meses": [
      "2026-03",
      "2026-04"
    ],
    "adscrito": "HR/HAE León"
  },
  {
    "id_rotacion": "ROT22",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "id_servicio": "SV11",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Coordinación de Calidad",
    "fecha_inicio": "2026-05-01",
    "fecha_fin": "2026-06-30",
    "meses": [
      "2026-05",
      "2026-06"
    ],
    "adscrito": "Dra. Luz Mariana Martínez Ramírez"
  },
  {
    "id_rotacion": "ROT23",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "id_servicio": "SV10",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Enseñanza",
    "fecha_inicio": "2026-07-01",
    "fecha_fin": "2026-07-31",
    "meses": [
      "2026-07"
    ],
    "adscrito": "Dr. Osvaldo Rafael Ramírez Ibarra"
  },
  {
    "id_rotacion": "ROT24",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "id_servicio": "SV09",
    "tipo": "externa",
    "hospital": "Hospital Regional de Alta Especialidad del Bajío (HRAEB)",
    "servicio": "Calidad",
    "fecha_inicio": "2026-08-01",
    "fecha_fin": "2026-09-30",
    "meses": [
      "2026-08",
      "2026-09"
    ],
    "adscrito": "Dra. Ayala"
  },
  {
    "id_rotacion": "ROT25",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "id_servicio": "SV16",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Pediatría",
    "fecha_inicio": "2026-10-01",
    "fecha_fin": "2026-11-30",
    "meses": [
      "2026-10",
      "2026-11"
    ],
    "adscrito": "Dra. Arceo"
  },
  {
    "id_rotacion": "ROT26",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "id_servicio": "SV13",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Ginecología",
    "fecha_inicio": "2026-12-01",
    "fecha_fin": "2026-12-31",
    "meses": [
      "2026-12"
    ],
    "adscrito": "Dr. Zaragoza"
  },
  {
    "id_rotacion": "ROT27",
    "ciclo": "2026-2027",
    "id_usuario": "U_R2_LUZMARIEL",
    "residente": "Dra. Luzmariel Terrones",
    "grado": "R2",
    "id_servicio": "SV12",
    "tipo": "externa",
    "hospital": "CAISAME León",
    "servicio": "Calidad",
    "fecha_inicio": "2027-01-01",
    "fecha_fin": "2027-02-28",
    "meses": [
      "2027-01",
      "2027-02"
    ],
    "adscrito": "Dr. Juárez"
  },
  {
    "id_rotacion": "ROT28",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "id_servicio": "SV17",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Planeación",
    "fecha_inicio": "2026-03-01",
    "fecha_fin": "2026-04-30",
    "meses": [
      "2026-03",
      "2026-04"
    ],
    "adscrito": "Dr. Sánchez"
  },
  {
    "id_rotacion": "ROT29",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "id_servicio": "SV18",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Atención al Derechohabiente (ADH)",
    "fecha_inicio": "2026-05-01",
    "fecha_fin": "2026-06-30",
    "meses": [
      "2026-05",
      "2026-06"
    ],
    "adscrito": "Dra. Rodríguez"
  },
  {
    "id_rotacion": "ROT30",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "id_servicio": "SV01",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Urgencias",
    "fecha_inicio": "2026-07-01",
    "fecha_fin": "2026-08-31",
    "meses": [
      "2026-07",
      "2026-08"
    ],
    "adscrito": "Dr. Ordoñez"
  },
  {
    "id_rotacion": "ROT31",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "id_servicio": "SV19",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "SAME",
    "fecha_inicio": "2026-09-01",
    "fecha_fin": "2026-10-31",
    "meses": [
      "2026-09",
      "2026-10"
    ],
    "adscrito": "Ing. José David Zárate Virgen"
  },
  {
    "id_rotacion": "ROT32",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "id_servicio": "SV20",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Enfermería",
    "fecha_inicio": "2026-11-01",
    "fecha_fin": "2026-12-31",
    "meses": [
      "2026-11",
      "2026-12"
    ],
    "adscrito": "Lic. Torres"
  },
  {
    "id_rotacion": "ROT33",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_FERNANDO",
    "residente": "Dr. Fernando Manuel Hernández Ortiz",
    "grado": "R1",
    "id_servicio": "SV21",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Cirugía",
    "fecha_inicio": "2027-01-01",
    "fecha_fin": "2027-02-28",
    "meses": [
      "2027-01",
      "2027-02"
    ],
    "adscrito": "HR/HAE León"
  },
  {
    "id_rotacion": "ROT34",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_JOSE",
    "residente": "Dr. José Antonio Ayala Uribe",
    "grado": "R1",
    "id_servicio": "SV18",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Atención al Derechohabiente (ADH)",
    "fecha_inicio": "2026-03-01",
    "fecha_fin": "2026-04-30",
    "meses": [
      "2026-03",
      "2026-04"
    ],
    "adscrito": "Dra. Rodríguez"
  },
  {
    "id_rotacion": "ROT35",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_JOSE",
    "residente": "Dr. José Antonio Ayala Uribe",
    "grado": "R1",
    "id_servicio": "SV17",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Planeación",
    "fecha_inicio": "2026-05-01",
    "fecha_fin": "2026-06-30",
    "meses": [
      "2026-05",
      "2026-06"
    ],
    "adscrito": "Dr. Sánchez"
  },
  {
    "id_rotacion": "ROT36",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_JOSE",
    "residente": "Dr. José Antonio Ayala Uribe",
    "grado": "R1",
    "id_servicio": "SV19",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "SAME",
    "fecha_inicio": "2026-07-01",
    "fecha_fin": "2026-08-31",
    "meses": [
      "2026-07",
      "2026-08"
    ],
    "adscrito": "Ing. José David Zárate Virgen"
  },
  {
    "id_rotacion": "ROT37",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_JOSE",
    "residente": "Dr. José Antonio Ayala Uribe",
    "grado": "R1",
    "id_servicio": "SV01",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Urgencias",
    "fecha_inicio": "2026-09-01",
    "fecha_fin": "2026-10-31",
    "meses": [
      "2026-09",
      "2026-10"
    ],
    "adscrito": "Dr. Ordoñez"
  },
  {
    "id_rotacion": "ROT38",
    "ciclo": "2026-2027",
    "id_usuario": "U_R1_JOSE",
    "residente": "Dr. José Antonio Ayala Uribe",
    "grado": "R1",
    "id_servicio": "SV21",
    "tipo": "intrahospitalaria",
    "hospital": "HR/HAE León",
    "servicio": "Cirugía",
    "fecha_inicio": "2026-11-01",
    "fecha_fin": "2027-02-28",
    "meses": [
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02"
    ],
    "adscrito": "HR/HAE León"
  }
];

const PROGRAMA_OPERATIVO_DATA = {
  "ciclo": "2026-2027",
  "fecha_inicio": "2026-03-01",
  "fecha_fin": "2027-02-28",
  "sede": "Hospital HR/HAE León",
  "aval": "Universidad de Guanajuato",
  "profesor_titular": "Dra. Luz Mariana Martínez Ramírez",
  "profesores_adjuntos": [
    "Ing. José David Zárate Virgen",
    "MGCES. Gabriela Álvarez Sánchez"
  ],
  "profesores_colaboradores": [
    "Dr. Enrique Vázquez Cantero",
    "Dra. Tania Gómez Lara",
    "Dr. Nayar Ruiz Contreras",
    "Dr. Luis Alberto Raygadas Rivera",
    "Dr. Gustavo Iván Bueno Ríos"
  ],
  "clases": [
    {
      "grado": "R1",
      "bloque": "Ética",
      "tema": "Contexto Histórico",
      "mes_proyectado": "2026-03",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R1",
      "bloque": "Ética",
      "tema": "Deontología Médica",
      "mes_proyectado": "2026-03",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R1",
      "bloque": "Ética",
      "tema": "Códigos de ética",
      "mes_proyectado": "2026-03",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R1",
      "bloque": "Ética",
      "tema": "Derechos Humanos",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R1",
      "bloque": "Ética",
      "tema": "Comités de ética e investigación",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R1",
      "bloque": "Ética",
      "tema": "Ética organizacional",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R1",
      "bloque": "Ética",
      "tema": "Asesoría ética",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R1",
      "bloque": "Comunicación Efectiva",
      "tema": "Liderazgo",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-05"
    },
    {
      "grado": "R1",
      "bloque": "Comunicación Efectiva",
      "tema": "Comunicación",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-05"
    },
    {
      "grado": "R1",
      "bloque": "Comunicación Efectiva",
      "tema": "Negociación",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-05"
    },
    {
      "grado": "R1",
      "bloque": "Comunicación Efectiva",
      "tema": "Manejo de conflictos",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-05"
    },
    {
      "grado": "R1",
      "bloque": "Cuidados al final de la vida",
      "tema": "Tanatología",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "Dr. Nayar Ruiz Contreras",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-06"
    },
    {
      "grado": "R1",
      "bloque": "Cuidados al final de la vida",
      "tema": "Marco legal de la eutanasia y otros conceptos",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "Dr. Nayar Ruiz Contreras",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-06"
    },
    {
      "grado": "R1",
      "bloque": "Planeación",
      "tema": "Funciones de los administradores introducción y Planeación",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Planeación",
      "tema": "Conceptos de planeación",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Planeación",
      "tema": "Planeación estratégica",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Planeación",
      "tema": "Diagrama de Pert, gantt y Ruta crítica",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Planeación",
      "tema": "Marketing en administración",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Organización",
      "tema": "Organización",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Organización",
      "tema": "Estructura organizacional, proceso de organizar y tipos de organización",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Organización",
      "tema": "Niveles organizacionales y gestión administrativa, enfoque situacional, el espíritu emprendedor e intraemprendedor y reingeniería de la organización",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Organización",
      "tema": "Departamentalización",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Organización",
      "tema": "Autoridad y poder",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Organización",
      "tema": "Relación entre planear y organizar, necesidad de reajuste, organigramas, tipos como construir un organigrama",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R1",
      "bloque": "Integración del personal",
      "tema": "Integración del personal",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Función de dirección, definición, factores, ciclo del empleado, líder inspirador, dignidad personal e importancia",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Motivación, teorías de motivación, factores claves para la motivación, pirámide de maslow, relación con el trabajo, otras teorías de la motivación y modelos de motivación",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Personalidades individuales, técnicas especiales de motivación, enriquecimiento del puesto",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Liderazgo en Dirección, tipos, cuadrícula gerencial ¿Cómo se lleva en una organización?",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Comités, equipos y toma grupal de decisiones",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Coaching, conceptos",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Coaching tipos: Rapport, articular ideas, creencias y valores, etc.",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Dirección Estratégica",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Dirección",
      "tema": "Reuniones efectivas",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Introducción de Control, Dupont, proceso de control básico, analítica de negocios. (Tipos de Control)",
      "mes_proyectado": "2026-09",
      "trimestre": "T3",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Puntos de control clave, control como sistema de realimentación, información y control en tiempo real",
      "mes_proyectado": "2026-09",
      "trimestre": "T3",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Requisitos del sistema de corrección anticipativa, sistemas Push y Pull, Control de desempeño general y control de pérdidas y ganancias",
      "mes_proyectado": "2026-09",
      "trimestre": "T3",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Requisitos de los controles efectivos",
      "mes_proyectado": "2026-09",
      "trimestre": "T3",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Presupuesto y cuadro de mando integral",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Uso de nuevas tecnologías: Sistemas de información y gestión, tecnologías de la información, motores de la innovación.",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "Ing. David Zárate Virgen",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Garantizar la accesibilidad del conocimiento, principios de visualización.",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "Ing. David Zárate Virgen",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Control",
      "tema": "Administrar por números, modelo de toma de decisiones basado en datos, uso de las computadoras en el manejo de la información y sistema de inteligencia artificial.",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "Ing. David Zárate Virgen",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R1",
      "bloque": "Calidad",
      "tema": "Introducción de calidad, definición de calidad, definición de modelos de calidad y definición de sistemas de gestión de calidad. Resumen",
      "mes_proyectado": "2026-11",
      "trimestre": "T3",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R1",
      "bloque": "Calidad",
      "tema": "Modelo Europeo",
      "mes_proyectado": "2026-11",
      "trimestre": "T3",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R1",
      "bloque": "Calidad",
      "tema": "Hoshin Kanri",
      "mes_proyectado": "2026-12",
      "trimestre": "T4",
      "coordinador": "Dra. Tania Gómez Lara",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R1",
      "bloque": "Calidad",
      "tema": "Modelo Canadiense.",
      "mes_proyectado": "2026-12",
      "trimestre": "T4",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R1",
      "bloque": "Calidad",
      "tema": "Premio Deming.",
      "mes_proyectado": "2027-01",
      "trimestre": "T4",
      "coordinador": "Dra. Luz Mariana Martínez Ramírez",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R1",
      "bloque": "Calidad",
      "tema": "Modelos mexicanos",
      "mes_proyectado": "2027-01",
      "trimestre": "T4",
      "coordinador": "Dra. Tania Gómez Lara",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R1",
      "bloque": "Calidad",
      "tema": "Herramientas Estadísticas de Calidad.",
      "mes_proyectado": "2027-02",
      "trimestre": "T4",
      "coordinador": "Dr. Enrique Vázquez Cantero",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R2",
      "bloque": "Profesionalismo Médico",
      "tema": "Ética y profesionalismo.",
      "mes_proyectado": "2026-03",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R2",
      "bloque": "Profesionalismo Médico",
      "tema": "Aspectos legales del profesionalismo.",
      "mes_proyectado": "2026-03",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R2",
      "bloque": "Profesionalismo Médico",
      "tema": "El profesional de la medicina y la industria farmacéutica.",
      "mes_proyectado": "2026-03",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R2",
      "bloque": "Profesionalismo Médico",
      "tema": "El profesional reflexivo",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R2",
      "bloque": "Profesionalismo Médico",
      "tema": "Estrategias para enseñar y modelar el profesionalismo.",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R2",
      "bloque": "Profesionalismo Médico",
      "tema": "Evaluación del profesionalismo: Autoevaluación, evaluación por pares, evaluación por pacientes, evaluación de 360 grados, observación",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-04"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Concepto de educación en ciencias de la salud",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Competencias y habilidades para la educación",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Comunicación asertiva",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Educación a profesionales de la salud",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Educación a paciente",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Educación a grupos sociales",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Herramientas para la evaluación de la enseñanza",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Tecnologías de informática en salud",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Educación",
      "tema": "Evaluación del desempeño clínico",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R2",
      "bloque": "Gestión de Calidad en Unidades de Atención Clínica",
      "tema": "Seguridad del paciente",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R2",
      "bloque": "Gestión de Calidad en Unidades de Atención Clínica",
      "tema": "Teoría organizacional",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R2",
      "bloque": "Gestión de Calidad en Unidades de Atención Clínica",
      "tema": "Análisis y gestión de riesgos",
      "mes_proyectado": "2026-08",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-08"
    },
    {
      "grado": "R2",
      "bloque": "Dimensiones de la Calidad",
      "tema": "Seguridad",
      "mes_proyectado": "2026-09",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R2",
      "bloque": "Dimensiones de la Calidad",
      "tema": "Efectividad",
      "mes_proyectado": "2026-09",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R2",
      "bloque": "Dimensiones de la Calidad",
      "tema": "Centrada en el paciente",
      "mes_proyectado": "2026-09",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R2",
      "bloque": "Dimensiones de la Calidad",
      "tema": "Oportunidad",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R2",
      "bloque": "Dimensiones de la Calidad",
      "tema": "Eficiencia",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R2",
      "bloque": "Dimensiones de la Calidad",
      "tema": "Equidad",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-10"
    },
    {
      "grado": "R2",
      "bloque": "Epidemiología clínica",
      "tema": "Aplicación de herramientas estadísticas de calidad en la gestión clínica",
      "mes_proyectado": "2026-11",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-11"
    },
    {
      "grado": "R2",
      "bloque": "Teoría organizacional",
      "tema": "Contexto general de las instituciones de atención clínica",
      "mes_proyectado": "2026-11",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-11"
    },
    {
      "grado": "R2",
      "bloque": "Identificación y gestión de Riesgos laborales",
      "tema": "Identificación y gestión de Riesgos de infraestructura",
      "mes_proyectado": "2026-12",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-12"
    },
    {
      "grado": "R2",
      "bloque": "Mejora de procesos (Metodología)",
      "tema": "Toma de decisiones basados en evidencia",
      "mes_proyectado": "2026-12",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-12"
    },
    {
      "grado": "R2",
      "bloque": "Sistemas de salud en México",
      "tema": "Legislación vigente",
      "mes_proyectado": "2026-12",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-12"
    },
    {
      "grado": "R2",
      "bloque": "Sistemas de salud en México",
      "tema": "Políticas públicas",
      "mes_proyectado": "2026-12",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-12"
    },
    {
      "grado": "R2",
      "bloque": "Evaluación de la Calidad en la atención",
      "tema": "Mejora continua",
      "mes_proyectado": "2027-01",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-01"
    },
    {
      "grado": "R2",
      "bloque": "Evaluación de la Calidad en la atención",
      "tema": "Medicina Basada en evidencia",
      "mes_proyectado": "2027-01",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-01"
    },
    {
      "grado": "R2",
      "bloque": "Fármaco-Economía",
      "tema": "Fármaco-Economía",
      "mes_proyectado": "2027-02",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    },
    {
      "grado": "R3",
      "bloque": "Gestión de Calidad en Unidades de Atención Clínica II",
      "tema": "Administración de Proyectos",
      "mes_proyectado": "2026-03",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-05"
    },
    {
      "grado": "R3",
      "bloque": "Gestión de Calidad en Unidades de Atención Clínica II",
      "tema": "Aplicación de métodos estadísticos para el control y la mejora",
      "mes_proyectado": "2026-04",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-05"
    },
    {
      "grado": "R3",
      "bloque": "Gestión de Calidad en Unidades de Atención Clínica II",
      "tema": "Aseguramiento de la calidad",
      "mes_proyectado": "2026-05",
      "trimestre": "T1",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-05"
    },
    {
      "grado": "R3",
      "bloque": "Dirección de operaciones",
      "tema": "Dirección Médica",
      "mes_proyectado": "2026-06",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R3",
      "bloque": "Dirección de operaciones",
      "tema": "Administración de operaciones",
      "mes_proyectado": "2026-07",
      "trimestre": "T2",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2026-07"
    },
    {
      "grado": "R3",
      "bloque": "Diseño de objetivos estratégicos",
      "tema": "Elaboración de planes alternativos",
      "mes_proyectado": "2026-10",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-01"
    },
    {
      "grado": "R3",
      "bloque": "Diseño de objetivos estratégicos",
      "tema": "Estrategias y líneas de acción",
      "mes_proyectado": "2026-11",
      "trimestre": "T3",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-01"
    },
    {
      "grado": "R3",
      "bloque": "Diseño de objetivos estratégicos",
      "tema": "Monitoreo y control",
      "mes_proyectado": "2027-01",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-01"
    },
    {
      "grado": "R3",
      "bloque": "Finanzas",
      "tema": "Finanzas",
      "mes_proyectado": "2027-02",
      "trimestre": "T4",
      "coordinador": "",
      "duracion_estimada": "1 semana",
      "mes_limite_unidad": "2027-02"
    }
  ]
};
