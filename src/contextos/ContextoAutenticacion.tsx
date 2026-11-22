import { createContext, useState, type ReactNode } from 'react'
import type { Usuario, CredencialesInicioSesion } from '@/tipos/usuario'

export interface ContextoAutenticacionTipo {
  usuario: Usuario | null
  estaAutenticado: boolean
  cargando: boolean
  iniciarSesion: (credenciales: CredencialesInicioSesion) => Promise<void>
  cerrarSesion: () => void
}

export const ContextoAutenticacion = createContext<ContextoAutenticacionTipo | undefined>(undefined)

interface ProveedorAutenticacionProps {
  children: ReactNode
}

export function ProveedorAutenticacion({ children }: ProveedorAutenticacionProps) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargando] = useState<boolean>(false)

  const iniciarSesion = async (credenciales: CredencialesInicioSesion): Promise<void> => {
    // Estructura base preparada para implementar con backend
    console.info('Iniciar sesión solicitado para:', credenciales.correoElectronico)
  }

  const cerrarSesion = () => {
    setUsuario(null)
  }

  return (
    <ContextoAutenticacion.Provider
      value={{
        usuario,
        estaAutenticado: !!usuario,
        cargando,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </ContextoAutenticacion.Provider>
  )
}
