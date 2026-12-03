import { supabase } from './supabase'
import type { Parentesco } from '@/tipos/academico'
import type {
  AlcanceComunicado,
  ComunicadoCorreo,
  DatosEnvioComunicado,
  DestinatarioComunicado,
  DestinatarioResuelto,
  RepresentanteListado,
  ResultadoEnvioComunicado,
} from '@/tipos/comunicacion'

/* eslint-disable @typescript-eslint/no-explicit-any */
const mapearComunicado = (c: any): ComunicadoCorreo => ({
  id: c.id,
  asunto: c.asunto,
  cuerpo: c.cuerpo,
  prioridad: c.prioridad,
  alcance: c.alcance,
  totalDestinatarios: c.total_destinatarios,
  totalEnviados: c.total_enviados,
  totalErrores: c.total_errores,
  modoEnvio: c.modo_envio,
  estado: c.estado,
  creadoEn: c.creado_en,
})

export const servicioComunicacion = {
  async resolverDestinatarios(
    alcance: AlcanceComunicado,
    seccionesIds: string[],
    representantesIds: string[]
  ): Promise<DestinatarioResuelto[]> {
    const { data, error } = await supabase.rpc('resolver_destinatarios_comunicado', {
      p_alcance: alcance,
      p_secciones_ids: seccionesIds,
      p_representantes_ids: representantesIds,
    })
    if (error) throw new Error(error.message)
    return (data || []).map((d: any) => ({
      representanteId: d.representante_id,
      nombre: d.nombre,
      correo: d.correo,
      estudiantesAsociados: d.estudiantes_asociados || '',
    }))
  },

  async enviarComunicado(datos: DatosEnvioComunicado): Promise<ResultadoEnvioComunicado> {
    const { data, error } = await supabase.functions.invoke('enviar-correo-masivo', {
      body: {
        asunto: datos.asunto,
        cuerpo: datos.cuerpo,
        prioridad: datos.prioridad,
        alcance: datos.alcance,
        secciones_ids: datos.seccionesIds,
        representantes_ids: datos.representantesIds,
      },
    })
    if (error) {
      let mensaje = error.message
      const respuesta = (error as { context?: Response }).context
      if (respuesta && typeof respuesta.json === 'function') {
        try {
          const cuerpo = await respuesta.json()
          if (cuerpo?.error) mensaje = cuerpo.error
        } catch {
          /* se conserva el mensaje original */
        }
      }
      throw new Error(mensaje)
    }
    return {
      comunicadoId: data.comunicado_id,
      total: data.total,
      enviados: data.enviados,
      errores: data.errores,
      modo: data.modo,
      estado: data.estado,
    }
  },

  async obtenerHistorial(): Promise<ComunicadoCorreo[]> {
    const { data, error } = await supabase
      .from('comunicados_correo')
      .select('*')
      .order('creado_en', { ascending: false })
      .limit(100)
    if (error) throw new Error(error.message)
    return (data || []).map(mapearComunicado)
  },

  async obtenerDestinatarios(comunicadoId: string): Promise<DestinatarioComunicado[]> {
    const { data, error } = await supabase
      .from('comunicados_destinatarios')
      .select('*')
      .eq('comunicado_id', comunicadoId)
      .order('nombre_destino')
    if (error) throw new Error(error.message)
    return (data || []).map((d: any) => ({
      id: d.id,
      nombre: d.nombre_destino,
      correo: d.correo_destino,
      estudiantesAsociados: d.estudiantes_asociados || '',
      estadoEnvio: d.estado_envio,
      detalleError: d.detalle_error,
    }))
  },

  async listarRepresentantes(): Promise<RepresentanteListado[]> {
    const { data: roles, error } = await supabase
      .from('roles_usuario')
      .select('usuario_id')
      .eq('rol', 'representante')
    if (error) throw new Error(error.message)
    const ids = (roles || []).map((r: any) => r.usuario_id)
    if (ids.length === 0) return []
    const { data: perfiles, error: e2 } = await supabase
      .from('perfiles')
      .select('id, nombres, apellidos, correo')
      .in('id', ids)
      .order('apellidos')
    if (e2) throw new Error(e2.message)
    return (perfiles || []).map((p: any) => ({
      id: p.id,
      nombres: p.nombres,
      apellidos: p.apellidos,
      correo: p.correo,
    }))
  },

  async vincularRepresentante(datos: {
    estudianteId: string
    representanteId: string
    parentesco: Parentesco
    esRepresentanteLegal: boolean
  }): Promise<void> {
    const { error } = await supabase.from('estudiantes_representantes').insert({
      estudiante_id: datos.estudianteId,
      representante_id: datos.representanteId,
      parentesco: datos.parentesco,
      es_representante_legal: datos.esRepresentanteLegal,
    })
    if (error) {
      if (error.code === '23505') throw new Error('Este representante ya está vinculado al estudiante.')
      throw new Error(error.message)
    }
  },
}
