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
