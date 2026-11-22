/**
 * Constantes de roles del sistema escolar Limud
 */
export const ROLES = {
  ADMINISTRADOR: 'ADMINISTRADOR',
  DIRECTOR: 'DIRECTOR',
  DOCENTE: 'DOCENTE',
  ESTUDIANTE: 'ESTUDIANTE',
  TUTOR: 'TUTOR',
  ADMINISTRATIVO: 'ADMINISTRATIVO',
} as const

export type RolUsuario = (typeof ROLES)[keyof typeof ROLES]

export const ETIQUETAS_ROLES: Record<RolUsuario, string> = {
  [ROLES.ADMINISTRADOR]: 'Administrador del Sistema',
  [ROLES.DIRECTOR]: 'Director Académico',
  [ROLES.DOCENTE]: 'Docente / Profesor',
  [ROLES.ESTUDIANTE]: 'Estudiante',
  [ROLES.TUTOR]: 'Padre / Tutor Legal',
  [ROLES.ADMINISTRATIVO]: 'Personal Administrativo',
}
