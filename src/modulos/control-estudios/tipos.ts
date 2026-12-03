export type NivelEducativo = 'primaria' | 'secundaria'
export type FiltroNivel = 'todos' | NivelEducativo

export type SubvistaControlEstudios =
  | 'overview'
  | 'planes'
  | 'notas'
  | 'boletas'
  | 'reportes'
  | 'configuracion'

export type EstadoPlanEvaluacion = 'borrador' | 'en_revision' | 'aprobado' | 'observado'
export type EstadoBoleta = 'publicada' | 'borrador' | 'bloqueada'
export type LiteralPrimaria = 'A' | 'B' | 'C' | 'D' | 'E'
export type NivelLogroIndicador = 'consolidado' | 'en_proceso' | 'iniciado' | 'pendiente'

export interface AnoEscolarMock {
  id: string
  nombre: string
  activo: boolean
}

export interface PeriodoLapsoMock {
  id: string
  nombre: string
  corto: string
  estado: 'abierto' | 'en_cierre' | 'cerrado'
  fechaInicio: string
  fechaFin: string
}

export interface SeccionControlMock {
  id: string
  nivel: NivelEducativo
  gradoNombre: string
  letra: string
  turno: 'mañana' | 'tarde'
  docenteGuia: string
  totalEstudiantes: number
  anoEscolarId: string
}

export interface AsignaturaMock {
  id: string
  nombre: string
  codigo: string
  nivel: NivelEducativo
  seccionesIds: string[]
  docenteNombre: string
  horasSemanales: number
  planEstudio: string
}

export interface GuiaAdjuntaMock {
  id: string
  nombreArchivo: string
  tamano: string
  tipo: 'pdf' | 'doc' | 'enlace'
}

export interface EvaluacionPlanMock {
  id: string
  titulo: string
  tipo: string
  pesoPorcentaje: number
  fechaProgramada: string
  tema: string
  observacion?: string
  competencia?: string
  guias: GuiaAdjuntaMock[]
}

export interface PlanEvaluacionMock {
  id: string
  anoEscolarId: string
  lapsoId: string
  nivel: NivelEducativo
  seccionId: string
  asignaturaId: string
  docenteNombre: string
  estado: EstadoPlanEvaluacion
  actualizadoEn: string
  comentarioRevision?: string
  evaluaciones: EvaluacionPlanMock[]
}

export interface EstudianteControlMock {
  id: string
  numeroLista: number
  nombres: string
  apellidos: string
  cedulaEscolar: string
  seccionId: string
  representanteNombre: string
  solventeAdministrativo: boolean
  motivoBloqueo?: string
}

export interface CalificacionSecundariaMock {
  estudianteId: string
  planId: string
  notasPorEvaluacion: Record<string, number | null> // evaluacionId -> 0..20
  comentarioIndividual?: string
  publicada: boolean
}

export interface IndicadorPrimariaMock {
  id: string
  competencia: string
  descripcion: string
}

export interface CalificacionPrimariaMock {
  estudianteId: string
  seccionId: string
  asignaturaId: string
  lapsoId: string
  literal: LiteralPrimaria | null
  logrosPorIndicador: Record<string, NivelLogroIndicador>
  comentarioDescriptivo: string
  publicada: boolean
}

export interface BoletaControlMock {
  id: string
  estudianteId: string
  seccionId: string
  lapsoId: string
  anoEscolarId: string
  estado: EstadoBoleta
  promedioSecundaria?: number
  literalPrimaria?: LiteralPrimaria
  enRiesgo: boolean
  bloqueadaAdministrativamente: boolean
  motivoBloqueo?: string
  comentarioGeneral?: string
  actualizadaEn: string
}

export interface AlertaAcademicaMock {
  id: string
  severidad: 'alta' | 'media' | 'info'
  titulo: string
  descripcion: string
  nivel: NivelEducativo
  seccionId?: string
  asignaturaId?: string
  destinoVista: SubvistaControlEstudios
  etiquetaAccion: string
}

export interface ActividadRecienteMock {
  id: string
  actor: string
  rolActor: string
  accion: string
  detalle: string
  fechaRelativa: string
  nivel: NivelEducativo
  modulo: SubvistaControlEstudios
}

export interface FiltrosControlEstudios {
  nivel: FiltroNivel
  anoEscolarId: string
  lapsoId: string
  seccionId: string // 'todas' o id
  asignaturaId: string // 'todas' o id
  busqueda: string
}
