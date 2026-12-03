export interface InstitucionMPPE {
  id?: string
  nombre: string
  codigo_dea: string
  rif: string
  zona_educativa: string
  municipio_escolar: string
  parroquia: string
  dependencia: string
  direccion: string
  telefono: string
  correo?: string
  director_nombre: string
  director_cedula: string
}

export interface SeccionMPPE {
  id: string
  grado_nombre: string
  grado_nivel: 'inicial' | 'primaria'
  letra: string
  turno: string
  ano_escolar: string
  docente_guia: string
  docente_cedula: string
}

export interface EstudianteMatriculaInicial {
  matricula_id: string
  numero_lista: number
  estudiante_id: string
  nombres: string
  apellidos: string
  tipo_documento: string
  numero_documento: string
  fecha_nacimiento: string
  edad: number
  genero: 'M' | 'F'
  lugar_nacimiento: string
  condicion: string
  representante_nombres: string
  representante_cedula: string
  representante_parentesco: string
  representante_telefono: string
}

export interface DatosMatriculaInicialMPPE {
  exito: boolean
  institucion: InstitucionMPPE
  seccion: SeccionMPPE
  estudiantes: EstudianteMatriculaInicial[]
  estadisticas: {
    total: number
    varones: number
    hembras: number
  }
}

export interface DatosConstanciaEstudio {
  exito: boolean
  institucion: InstitucionMPPE
  estudiante: {
    id: string
    nombres: string
    apellidos: string
    tipo_documento: string
    numero_documento: string
    fecha_nacimiento: string
    genero: string
  }
  academico: {
    ano_escolar: string
    grado_nombre: string
    letra: string
    turno: string
    condicion: string
    numero_lista: number
  }
  fecha_emision: {
    dia: string
    mes: string
    ano: string
  }
}
