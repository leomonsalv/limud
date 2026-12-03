import type { NivelEducativo } from './academico'

export type EscalaPrimaria = 'A' | 'B' | 'C' | 'D' | 'E'
export type EscalaInicial = 'C' | 'EP' | 'I'
export type EstadoBoleta = 'borrador' | 'aprobada' | 'entregada'

export interface MomentoPedagogico {
  id: string
  institucionId: string
  periodoLectivoId: string
  numero: 1 | 2 | 3
  nombre: string
  fechaInicio: string
  fechaFin: string
  esActivo: boolean
  bloqueado: boolean
}

export interface AreaAprendizaje {
  id: string
  institucionId: string
  nivel: NivelEducativo
  nombre: string
  orden: number
}

export interface PlanEvaluacion {
  id: string
  institucionId: string
  seccionId: string
  momentoId: string
  areaAprendizajeId: string
  tituloProyecto?: string | null
  competencia: string
  indicador: string
  ponderacion?: number
  fechaEvaluacion?: string | null
  areaAprendizaje?: AreaAprendizaje
}

export interface EvaluacionEstudiante {
  id: string
  planEvaluacionId: string
  matriculaId: string
  estudianteId: string
  escalaPrimaria?: EscalaPrimaria | null
  escalaInicial?: EscalaInicial | null
  observaciones?: string | null
}

export interface BoletaMomento {
  id: string
  institucionId: string
  periodoLectivoId: string
  momentoId: string
  matriculaId: string
  estudianteId: string
  literalGeneral?: EscalaPrimaria | null
  informeDescriptivo: string
  recomendaciones?: string | null
  diasHabiles: number
  asistencias: number
  inasistenciasJustificadas: number
  inasistenciasInjustificadas: number
  estado: EstadoBoleta
  publicada: boolean
  creadoEn?: string
}

export interface FilaCalificacionEstudiante {
  matriculaId: string
  numeroLista: number
  estudianteId: string
  nombres: string
  apellidos: string
  numeroDocumento: string
  calificaciones: Record<string, EscalaPrimaria | EscalaInicial> // planEvaluacionId -> nota
  literalGeneral?: EscalaPrimaria | null
  informeDescriptivo?: string
}
