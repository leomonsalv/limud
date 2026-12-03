import type { PerfilUsuario } from './usuario'

export type NivelEducativo = 'inicial' | 'primaria'
export type TipoDocumentoEstudiante = 'V' | 'E' | 'CE'
export type Genero = 'M' | 'F'
export type TurnoSeccion = 'mañana' | 'tarde' | 'integral'
export type CondicionMatricula = 'regular' | 'repitiente' | 'materia_pendiente' | 'traslado'
export type EstadoMatricula = 'preinscrito' | 'inscrito' | 'retirado' | 'graduado'
export type Parentesco = 'madre' | 'padre' | 'abuelo' | 'abuela' | 'tio' | 'tia' | 'tutor_legal' | 'otro'

export interface PeriodoLectivo {
  id: string
  institucionId: string
  nombre: string
  fechaInicio: string
  fechaFin: string
  esActivo: boolean
  cerrado: boolean
  creadoEn?: string
}

export interface Grado {
  id: string
  institucionId: string
  nivel: NivelEducativo
  subnivel: string | null
  nombre: string
  orden: number
}

export interface Seccion {
  id: string
  institucionId: string
  periodoLectivoId: string
  gradoId: string
  letra: string
  capacidadMaxima: number
  docenteGuiaId: string | null
  turno: TurnoSeccion
  aula: string | null
  grado?: Grado
  docenteGuia?: PerfilUsuario | null
  totalMatriculados?: number
}

export interface Estudiante {
  id: string
  institucionId: string
  usuarioId: string | null
  nombres: string
  apellidos: string
  tipoDocumento: TipoDocumentoEstudiante
  numeroDocumento: string
  fechaNacimiento: string
  genero: Genero
  lugarNacimiento?: string | null
  estadoNacimiento?: string | null
  paisNacimiento?: string | null
  direccionHabitacion?: string | null
  lateralidad?: 'diestro' | 'zurdo' | 'ambidiestro'
  poseeCanaima?: boolean
  condicionSalud?: string | null
  alergias?: string | null
  tipoSangre?: string | null
  estaActivo: boolean
}

export interface EstudianteRepresentante {
  id: string
  estudianteId: string
  representanteId: string
  parentesco: Parentesco
  esRepresentanteLegal: boolean
  esContactoEmergencia: boolean
  viveConEstudiante: boolean
  representante?: PerfilUsuario
}

export interface EstudianteEnSeccion {
  matriculaId: string
  numeroLista: number
  estudianteId: string
  nombres: string
  apellidos: string
  tipoDocumento: TipoDocumentoEstudiante
  numeroDocumento: string
  fechaNacimiento: string
  genero: Genero
  condicion: CondicionMatricula
  estadoMatricula: EstadoMatricula
  representanteNombres?: string | null
  representanteApellidos?: string | null
  representanteTelefono?: string | null
}
