import type { RolUsuario } from '@/constantes/roles'

export interface Usuario {
  id: string
  nombre: string
  apellidos: string
  correoElectronico: string
  rol: RolUsuario
  avatarUrl?: string
  estaActivo: boolean
  creadoEn: string
  actualizadoEn: string
}

export interface CredencialesInicioSesion {
  correoElectronico: string
  contrasena: string
}

export interface SesionUsuario {
  usuario: Usuario
  tokenAcceso: string
}
