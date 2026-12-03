import {
  createContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import { supabase } from '@/servicios/supabase'
import {
  buscarCredencialPruebaLocal,
  buscarUsuarioPruebaPorCorreo,
} from '@/constantes/credencialesPruebaLocal'
import type {
  Usuario,
  PerfilUsuario,
  RolAsignado,
  Institucion,
  RolUsuario,
  CredencialesInicioSesion,
} from '@/tipos/usuario'

export interface ContextoAutenticacionTipo {
  usuario: Usuario | null
  rolActivo: RolUsuario | null
  roles: RolAsignado[]
  estaAutenticado: boolean
  cargando: boolean
  hayAdminRegistrado: boolean
  iniciarSesion: (credenciales: CredencialesInicioSesion) => Promise<{ exito: boolean; error?: string }>
  cerrarSesion: () => Promise<void>
  cambiarRolActivo: (rol: RolUsuario) => void
  refrescarPerfil: () => Promise<void>
  completarInvitacion: (token: string, contrasena: string) => Promise<{ exito: boolean; mensaje: string; correo?: string }>
  crearPrimerAdmin: (datos: {
    correo: string
    contrasena: string
    nombres: string
    apellidos: string
    documento: string
  }) => Promise<{ exito: boolean; mensaje: string }>
  crearInvitacion: (datos: {
    correo: string
    nombres: string
    apellidos: string
    tipoDocumento: string
    numeroDocumento: string
    rol: RolUsuario
  }) => Promise<{ exito: boolean; mensaje: string; token?: string }>
}

export const ContextoAutenticacion = createContext<ContextoAutenticacionTipo | undefined>(undefined)

const CLAVE_STORAGE_ROL = 'limud_rol_activo'
const CLAVE_STORAGE_SESION_LOCAL = 'limud_sesion_prueba_local'

interface ProveedorAutenticacionProps {
  children: ReactNode
}

export function ProveedorAutenticacion({ children }: ProveedorAutenticacionProps) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [rolActivo, setRolActivo] = useState<RolUsuario | null>(null)
  const [roles, setRoles] = useState<RolAsignado[]>([])
  const [cargando, setCargando] = useState<boolean>(true)
  const [hayAdminRegistrado, setHayAdminRegistrado] = useState<boolean>(true)


  // Cargar perfil completo del usuario autenticado
  const cargarDatosUsuario = useCallback(async (userId: string, email: string) => {
    try {
      // 1. Obtener perfil
      const { data: perfilData, error: perfilError } = await supabase
        .from('perfiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (perfilError) {
        console.error('Error al obtener perfil:', perfilError)
      }

      // 2. Obtener roles asignados
      const { data: rolesData, error: rolesError } = await supabase
        .from('roles_usuario')
        .select('*')
        .eq('usuario_id', userId)

      if (rolesError) {
        console.error('Error al obtener roles:', rolesError)
      }

      const listaRoles: RolAsignado[] = (rolesData || []).map((r) => ({
        id: r.id,
        usuarioId: r.usuario_id,
        institucionId: r.institucion_id,
        rol: r.rol as RolUsuario,
        rolPredeterminado: r.rol_predeterminado,
      }))

      // 3. Obtener institución
      let institucion: Institucion | null = null
      if (perfilData?.institucion_id) {
        const { data: instData } = await supabase
          .from('instituciones')
          .select('*')
          .eq('id', perfilData.institucion_id)
          .maybeSingle()

        if (instData) {
          institucion = {
            id: instData.id,
            nombre: instData.nombre,
            codigoDea: instData.codigo_dea,
            rif: instData.rif,
            direccion: instData.direccion,
            telefono: instData.telefono,
            correo: instData.correo,
            logoUrl: instData.logo_url,
            tasaBcvManual: instData.tasa_bcv_manual,
          }
        }
      }

      const perfil: PerfilUsuario | null = perfilData
        ? {
            id: perfilData.id,
            institucionId: perfilData.institucion_id,
            nombres: perfilData.nombres,
            apellidos: perfilData.apellidos,
            tipoDocumento: perfilData.tipo_documento,
            numeroDocumento: perfilData.numero_documento,
            correo: perfilData.correo,
            telefono: perfilData.telefono,
            avatarUrl: perfilData.avatar_url,
            estaActivo: perfilData.esta_activo,
            primerAcceso: perfilData.primer_acceso,
            creadoEn: perfilData.creado_en,
            actualizadoEn: perfilData.actualizado_en,
          }
        : null

      // 4. Determinar rol activo
      let rolSeleccionado: RolUsuario | null = null
      const guardado = sessionStorage.getItem(CLAVE_STORAGE_ROL) as RolUsuario | null

      if (guardado && listaRoles.some((r) => r.rol === guardado)) {
        rolSeleccionado = guardado
      } else {
        const predeterminado = listaRoles.find((r) => r.rolPredeterminado)
        rolSeleccionado = predeterminado ? predeterminado.rol : (listaRoles[0]?.rol ?? null)
      }

      setRoles(listaRoles)
      setRolActivo(rolSeleccionado)

      const usuarioCompleto: Usuario = {
        id: userId,
        correo: email,
        perfil,
        roles: listaRoles,
        rolActivo: rolSeleccionado,
        institucion,
      }

      setUsuario(usuarioCompleto)
    } catch (err) {
      console.error('Error cargando datos de usuario:', err)
    }
  }, [])

  const refrescarPerfil = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      await cargarDatosUsuario(session.user.id, session.user.email ?? '')
    }
  }, [cargarDatosUsuario])

  // Escuchar cambios de autenticación
  useEffect(() => {
    let activo = true

    const inicializar = async () => {
      if (import.meta.env.DEV) {
        const correoLocal = sessionStorage.getItem(CLAVE_STORAGE_SESION_LOCAL)
        if (correoLocal) {
          const usuarioLocal = buscarUsuarioPruebaPorCorreo(correoLocal)
          if (usuarioLocal && activo) {
            setRoles(usuarioLocal.roles)
            setRolActivo(usuarioLocal.rolActivo)
            setUsuario(usuarioLocal)
            setCargando(false)
            return
          }
        }
      }

      try {
        const { data, error } = await supabase.rpc('hay_administrador_registrado')
        if (activo && !error && typeof data === 'boolean') {
          setHayAdminRegistrado(data)
        }
      } catch (err) {
        console.error('Error al verificar admin inicial:', err)
      }

      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (activo) {
          if (session?.user) {
            await cargarDatosUsuario(session.user.id, session.user.email ?? '')
          }
          setCargando(false)
        }
      } catch (err) {
        console.error('Error al obtener sesión inicial:', err)
        if (activo) {
          setCargando(false)
        }
      }
    }

    void inicializar()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
          await cargarDatosUsuario(session.user.id, session.user.email ?? '')
        } else if (event === 'SIGNED_OUT') {
          setUsuario(null)
          setRolActivo(null)
          setRoles([])
          sessionStorage.removeItem(CLAVE_STORAGE_ROL)
        }
        setCargando(false)
      }
    )

    return () => {
      activo = false
      subscription.unsubscribe()
    }
  }, [cargarDatosUsuario])

  // Cambiar rol activo (soporte multi-rol)
  const cambiarRolActivo = (nuevoRol: RolUsuario) => {
    if (roles.some((r) => r.rol === nuevoRol)) {
      setRolActivo(nuevoRol)
      sessionStorage.setItem(CLAVE_STORAGE_ROL, nuevoRol)
      if (usuario) {
        setUsuario({ ...usuario, rolActivo: nuevoRol })
      }
    }
  }

  // Iniciar sesión con correo y contraseña
  const iniciarSesion = async (credenciales: CredencialesInicioSesion): Promise<{ exito: boolean; error?: string }> => {
    setCargando(true)
    const credencialLocal = import.meta.env.DEV
      ? buscarCredencialPruebaLocal(credenciales.correoElectronico, credenciales.contrasena)
      : undefined

    const activarSesionLocal = () => {
      if (!credencialLocal) return false
      sessionStorage.setItem(CLAVE_STORAGE_SESION_LOCAL, credencialLocal.correo)
      setRoles(credencialLocal.usuario.roles)
      setRolActivo(credencialLocal.usuario.rolActivo)
      setUsuario(credencialLocal.usuario)
      return true
    }

    try {
      const peticionSupabase = supabase.auth.signInWithPassword({
        email: credenciales.correoElectronico.trim(),
        password: credenciales.contrasena,
      })

      const resultado = credencialLocal
        ? await Promise.race([
            peticionSupabase,
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
          ])
        : await peticionSupabase

      if (!resultado) {
        if (activarSesionLocal()) return { exito: true }
        return { exito: false, error: 'Tiempo de espera agotado al conectar con el servidor.' }
      }

      const { data, error } = resultado

      if (error) {
        if (activarSesionLocal()) return { exito: true }
        return {
          exito: false,
          error:
            error.message === 'Invalid login credentials'
              ? 'Correo o contraseña incorrectos. Verifica tus credenciales.'
              : error.message,
        }
      }

      if (data.user) {
        sessionStorage.removeItem(CLAVE_STORAGE_SESION_LOCAL)
        await cargarDatosUsuario(data.user.id, data.user.email ?? '')
        return { exito: true }
      }

      if (activarSesionLocal()) return { exito: true }
      return { exito: false, error: 'No se pudo iniciar la sesión.' }
    } catch (err) {
      if (activarSesionLocal()) return { exito: true }
      const mensaje = err instanceof Error ? err.message : 'Error inesperado al iniciar sesión.'
      return { exito: false, error: mensaje }
    } finally {
      setCargando(false)
    }
  }

  // Cerrar sesión
  const cerrarSesion = async () => {
    setCargando(true)
    try {
      sessionStorage.removeItem(CLAVE_STORAGE_SESION_LOCAL)
      sessionStorage.removeItem(CLAVE_STORAGE_ROL)
      setUsuario(null)
      setRolActivo(null)
      setRoles([])
      await supabase.auth.signOut().catch(() => undefined)
    } finally {
      setCargando(false)
    }
  }

  // Completar invitación con contraseña
  const completarInvitacion = async (
    token: string,
    contrasena: string
  ): Promise<{ exito: boolean; mensaje: string; correo?: string }> => {
    try {
      const { data, error } = await supabase.rpc('completar_registro_invitacion', {
        p_token: token.trim(),
        p_contrasena: contrasena,
      })

      if (error) {
        return { exito: false, mensaje: error.message }
      }

      const respuesta = data as { exito: boolean; mensaje: string; correo?: string }
      return respuesta
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al procesar la invitación.'
      return { exito: false, mensaje: msg }
    }
  }

  // Crear primer administrador (cuando no existe ninguno)
  const crearPrimerAdmin = async (datos: {
    correo: string
    contrasena: string
    nombres: string
    apellidos: string
    documento: string
  }): Promise<{ exito: boolean; mensaje: string }> => {
    try {
      const { data, error } = await supabase.rpc('crear_primer_administrador', {
        p_correo: datos.correo,
        p_contrasena: datos.contrasena,
        p_nombres: datos.nombres,
        p_apellidos: datos.apellidos,
        p_numero_documento: datos.documento,
      })

      if (error) {
        return { exito: false, mensaje: error.message }
      }

      const res = data as { exito: boolean; mensaje: string }
      if (res.exito) {
        setHayAdminRegistrado(true)
      }
      return res
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al crear administrador inicial.'
      return { exito: false, mensaje: msg }
    }
  }

  // Enviar invitación
  const crearInvitacion = async (datos: {
    correo: string
    nombres: string
    apellidos: string
    tipoDocumento: string
    numeroDocumento: string
    rol: RolUsuario
  }): Promise<{ exito: boolean; mensaje: string; token?: string }> => {
    try {
      const { data, error } = await supabase.rpc('crear_invitacion', {
        p_correo: datos.correo,
        p_nombres: datos.nombres,
        p_apellidos: datos.apellidos,
        p_tipo_documento: datos.tipoDocumento,
        p_numero_documento: datos.numeroDocumento,
        p_rol: datos.rol,
      })

      if (error) {
        return { exito: false, mensaje: error.message }
      }

      return data as { exito: boolean; mensaje: string; token?: string }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al generar la invitación.'
      return { exito: false, mensaje: msg }
    }
  }

  return (
    <ContextoAutenticacion.Provider
      value={{
        usuario,
        rolActivo,
        roles,
        estaAutenticado: !!usuario,
        cargando,
        hayAdminRegistrado,
        iniciarSesion,
        cerrarSesion,
        cambiarRolActivo,
        refrescarPerfil,
        completarInvitacion,
        crearPrimerAdmin,
        crearInvitacion,
      }}
    >
      {children}
    </ContextoAutenticacion.Provider>
  )
}
