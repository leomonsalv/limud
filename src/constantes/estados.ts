/**
 * Estados generales de entidades escolares
 */
export const ESTADOS_ESTUDIANTE = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
  SUSPENDIDO: 'SUSPENDIDO',
  GRADUADO: 'GRADUADO',
  RETIRADO: 'RETIRADO',
} as const

export type EstadoEstudiante = (typeof ESTADOS_ESTUDIANTE)[keyof typeof ESTADOS_ESTUDIANTE]

export const ESTADOS_ASISTENCIA = {
  PRESENTE: 'PRESENTE',
  FALTA: 'FALTA',
  TARDANZA: 'TARDANZA',
  JUSTIFICADA: 'JUSTIFICADA',
} as const

export type EstadoAsistencia = (typeof ESTADOS_ASISTENCIA)[keyof typeof ESTADOS_ASISTENCIA]

export const ESTADOS_MATRICULA = {
  PENDIENTE: 'PENDIENTE',
  CONFIRMADA: 'CONFIRMADA',
  ANULADA: 'ANULADA',
  FINALIZADA: 'FINALIZADA',
} as const

export type EstadoMatricula = (typeof ESTADOS_MATRICULA)[keyof typeof ESTADOS_MATRICULA]

export const PERIODOS_ACADEMICOS = {
  PRIMER_BIMESTRE: '1° Bimestre',
  SEGUNDO_BIMESTRE: '2° Bimestre',
  TERCER_BIMESTRE: '3° Bimestre',
  CUARTO_BIMESTRE: '4° Bimestre',
} as const
