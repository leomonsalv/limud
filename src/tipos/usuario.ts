import type { RolUsuario } from '@/constantes/roles'

export type { RolUsuario }

export interface Institucion {
  id: string
  nombre: string
  codigoDea?: string
  rif?: string
  direccion?: string
  telefono?: string
  correo?: string
  logoUrl?: string
  tasaBcvManual?: number
}

export interface RolAsignado {
  id: string
  usuarioId: string
  institucionId: string
  rol: RolUsuario
  rolPredeterminado: boolean
}

export interface PerfilUsuario {
  id: string
  institucionId: string
  nombres: string
  apellidos: string
  tipoDocumento: string
  numeroDocumento: string
  correo: string
  telefono?: string
  avatarUrl?: string
  estaActivo: boolean
  primerAcceso: boolean
  creadoEn: string
  actualizadoEn: string
}

export interface Usuario {
  id: string
  correo: string
  perfil: PerfilUsuario | null
  roles: RolAsignado[]
  rolActivo: RolUsuario | null
  institucion: Institucion | null
}

export interface CredencialesInicioSesion {
  correoElectronico: string
  contrasena: string
}

export interface InvitacionPendiente {
  id: string
  institucionId: string
  correo: string
  nombres: string
  apellidos: string
  tipoDocumento: string
  numeroDocumento: string
  rolInicial: RolUsuario
  estado: 'pendiente' | 'aceptada' | 'expirada' | 'cancelada'
  token: string
  expiraEn: string
  creadoEn: string
}
