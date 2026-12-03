/**
 * Constantes de roles oficiales del sistema escolar Limud
 */
export const ROLES = {
  ADMIN: 'admin',
  COORDINADOR: 'coordinador',
  PROFESOR: 'profesor',
  ESTUDIANTE: 'estudiante',
  REPRESENTANTE: 'representante',
} as const

export type RolUsuario = (typeof ROLES)[keyof typeof ROLES]

export const ETIQUETAS_ROLES: Record<RolUsuario, string> = {
  [ROLES.ADMIN]: 'Administrador',
  [ROLES.COORDINADOR]: 'Coordinador',
  [ROLES.PROFESOR]: 'Profesor',
  [ROLES.ESTUDIANTE]: 'Estudiante',
  [ROLES.REPRESENTANTE]: 'Representante',
}

export const DESCRIPCIONES_ROLES: Record<RolUsuario, string> = {
  [ROLES.ADMIN]: 'Acceso total, auditoría y configuración institucional',
  [ROLES.COORDINADOR]: 'Supervisión académica, cupos, planes y calendario',
  [ROLES.PROFESOR]: 'Carga de notas por momentos, indicadores y asistencia',
  [ROLES.ESTUDIANTE]: 'Consulta de planes de estudio, notas y cartelera',
  [ROLES.REPRESENTANTE]: 'Inscripciones, boletas de calificaciones y pagos',
}
