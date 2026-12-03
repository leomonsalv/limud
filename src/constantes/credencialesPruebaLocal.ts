import { ROLES, type RolUsuario } from './roles'
import type { Institucion, Usuario } from '@/tipos/usuario'

export interface CredencialPruebaLocal {
  correo: string
  contrasena: string
  usuario: Usuario
}

const INSTITUCION_LOCAL: Institucion = {
  id: '00000000-0000-0000-0000-000000000001',
  nombre: 'U.E. Colegio Limud',
  codigoDea: 'PD00010101',
  rif: 'J-00000000-1',
  direccion: 'Caracas, Venezuela',
  telefono: '+58 212-000-0000',
  correo: 'direccion@limud.edu.ve',
  tasaBcvManual: 45.5,
}

function crearUsuarioPrueba(datos: {
  id: string
  correo: string
  nombres: string
  apellidos: string
  numeroDocumento: string
  rol: RolUsuario
}): Usuario {
  const ahora = new Date().toISOString()
  const rolAsignado = {
    id: `rol-${datos.id}`,
    usuarioId: datos.id,
    institucionId: INSTITUCION_LOCAL.id,
    rol: datos.rol,
    rolPredeterminado: true,
  }

  return {
    id: datos.id,
    correo: datos.correo,
    perfil: {
      id: datos.id,
      institucionId: INSTITUCION_LOCAL.id,
      nombres: datos.nombres,
      apellidos: datos.apellidos,
      tipoDocumento: 'V',
      numeroDocumento: datos.numeroDocumento,
      correo: datos.correo,
      estaActivo: true,
      primerAcceso: false,
      creadoEn: ahora,
      actualizadoEn: ahora,
    },
    roles: [rolAsignado],
    rolActivo: datos.rol,
    institucion: INSTITUCION_LOCAL,
  }
}

export const CREDENCIALES_PRUEBA_LOCAL: CredencialPruebaLocal[] = [
  {
    correo: 'leonardomonsalv@gmail.com',
    contrasena: '123456',
    usuario: crearUsuarioPrueba({
      id: '11111111-1111-1111-1111-111111111111',
      correo: 'leonardomonsalv@gmail.com',
      nombres: 'Leonardo',
      apellidos: 'Monsalve',
      numeroDocumento: '20000001',
      rol: ROLES.ADMIN,
    }),
  },
  {
    correo: 'profesor@limud.local',
    contrasena: '123456',
    usuario: crearUsuarioPrueba({
      id: '22222222-2222-2222-2222-222222222222',
      correo: 'profesor@limud.local',
      nombres: 'María',
      apellidos: 'Docente',
      numeroDocumento: '18000002',
      rol: ROLES.PROFESOR,
    }),
  },
  {
    correo: 'representante@limud.local',
    contrasena: '123456',
    usuario: crearUsuarioPrueba({
      id: '33333333-3333-3333-3333-333333333333',
      correo: 'representante@limud.local',
      nombres: 'Carlos',
      apellidos: 'Representante',
      numeroDocumento: '17000003',
      rol: ROLES.REPRESENTANTE,
    }),
  },
]

export function buscarCredencialPruebaLocal(
  correo: string,
  contrasena: string
): CredencialPruebaLocal | undefined {
  const correoNormalizado = correo.trim().toLowerCase()
  return CREDENCIALES_PRUEBA_LOCAL.find(
    (c) => c.correo.toLowerCase() === correoNormalizado && c.contrasena === contrasena
  )
}

export function buscarUsuarioPruebaPorCorreo(correo: string): Usuario | undefined {
  const correoNormalizado = correo.trim().toLowerCase()
  return CREDENCIALES_PRUEBA_LOCAL.find(
    (c) => c.correo.toLowerCase() === correoNormalizado
  )?.usuario
}
