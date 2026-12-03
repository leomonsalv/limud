import { supabase } from './supabase'
import type {
  JornadaClase,
  AsistenciaEstudianteRegistro,
  ResumenJornada,
  RegistroLibroVida,
  ResumenAsistencia,
  EstadoAsistencia,
  CategoriaLibroVida,
} from '@/tipos/asistencia'

export const servicioAsistencia = {
  async obtenerJornada(
    seccionId: string,
    fecha: string
  ): Promise<{ jornada: JornadaClase | null; asistencias: AsistenciaEstudianteRegistro[] }> {
    const { data: j } = await supabase
      .from('jornadas_clase')
      .select('*')
      .eq('seccion_id', seccionId)
      .eq('fecha', fecha)
      .maybeSingle()
    if (!j) return { jornada: null, asistencias: [] }

    const { data: as } = await supabase.from('asistencias_estudiante').select('*').eq('jornada_id', j.id)
    return {
      jornada: {
        id: j.id,
        seccionId: j.seccion_id,
        fecha: j.fecha,
        materiaVista: j.materia_vista || '',
        actividadesRealizadas: j.actividades_realizadas || '',
        observacionesGenerales: j.observaciones_generales || '',
      },
      asistencias: (as || []).map((a) => ({
        matriculaId: a.matricula_id,
        estudianteId: a.estudiante_id,
        estado: a.estado as EstadoAsistencia,
        observacion: a.observacion || '',
      })),
    }
  },

  async guardarJornada(datos: {
    seccionId: string
    fecha: string
    materiaVista: string
    actividades: string
    observaciones: string
    asistencias: AsistenciaEstudianteRegistro[]
  }): Promise<{ exito: boolean; mensaje: string }> {
    const { data, error } = await supabase.rpc('guardar_asistencia_jornada', {
      p_seccion_id: datos.seccionId,
      p_fecha: datos.fecha,
      p_materia_vista: datos.materiaVista,
      p_actividades: datos.actividades,
      p_observaciones: datos.observaciones,
      p_asistencias: datos.asistencias.map((a) => ({
        matricula_id: a.matriculaId,
        estado: a.estado,
        observacion: a.observacion,
      })),
    })
    if (error) return { exito: false, mensaje: error.message }
    return data as { exito: boolean; mensaje: string }
  },

  async obtenerHistorial(seccionId: string): Promise<ResumenJornada[]> {
    const { data: jornadas } = await supabase
      .from('jornadas_clase')
      .select('*, asistencias:asistencias_estudiante(estado)')
      .eq('seccion_id', seccionId)
      .order('fecha', { ascending: false })
      .limit(60)
    return (jornadas || []).map((j) => {
      const lista = (j.asistencias as unknown as { estado: EstadoAsistencia }[]) || []
      return {
        id: j.id,
        seccionId: j.seccion_id,
        fecha: j.fecha,
        materiaVista: j.materia_vista || '',
        actividadesRealizadas: j.actividades_realizadas || '',
        observacionesGenerales: j.observaciones_generales || '',
        presentes: lista.filter((a) => a.estado === 'presente').length,
        retardos: lista.filter((a) => a.estado === 'retardo').length,
        inasistencias: lista.filter((a) => a.estado.startsWith('inasistencia')).length,
      }
    })
  },

  async obtenerLibroVida(matriculaId: string): Promise<RegistroLibroVida[]> {
    const { data } = await supabase
      .from('libro_vida_registros')
      .select('*, autor:perfiles!libro_vida_registros_creado_por_fkey(nombres, apellidos)')
      .eq('matricula_id', matriculaId)
      .order('fecha', { ascending: false })
      .order('creado_en', { ascending: false })
    return (data || []).map((r) => {
      const autor = r.autor as unknown as { nombres: string; apellidos: string } | null
      return {
        id: r.id,
        matriculaId: r.matricula_id,
        fecha: r.fecha,
        categoria: r.categoria as CategoriaLibroVida,
        titulo: r.titulo,
        descripcion: r.descripcion,
        acuerdosCompromisos: r.acuerdos_compromisos,
        visibleRepresentante: r.visible_representante,
        creadoPorNombre: autor ? `${autor.nombres} ${autor.apellidos}` : 'Personal docente',
      }
    })
  },

  async crearRegistroLibroVida(datos: {
    institucionId: string
    periodoLectivoId: string
    matriculaId: string
    estudianteId: string
    creadoPor: string
    fecha: string
    categoria: CategoriaLibroVida
    titulo: string
    descripcion: string
    acuerdos?: string
    visibleRepresentante: boolean
  }): Promise<{ exito: boolean; mensaje: string }> {
    const { error } = await supabase.from('libro_vida_registros').insert({
      institucion_id: datos.institucionId,
      periodo_lectivo_id: datos.periodoLectivoId,
      matricula_id: datos.matriculaId,
      estudiante_id: datos.estudianteId,
      creado_por: datos.creadoPor,
      fecha: datos.fecha,
      categoria: datos.categoria,
      titulo: datos.titulo.trim(),
      descripcion: datos.descripcion.trim(),
      acuerdos_compromisos: datos.acuerdos?.trim() || null,
      visible_representante: datos.visibleRepresentante,
    })
    return error ? { exito: false, mensaje: error.message } : { exito: true, mensaje: 'Registro añadido al Libro de Vida.' }
  },

  async obtenerMisMatriculas(): Promise<{ matriculaId: string; nombre: string }[]> {
    const { data } = await supabase
      .from('matriculas')
      .select('id, estudiante:estudiantes(nombres, apellidos), periodo:periodos_lectivos(es_activo)')
    return (data || [])
      .filter((m) => (m.periodo as unknown as { es_activo: boolean } | null)?.es_activo)
      .map((m) => {
        const e = m.estudiante as unknown as { nombres: string; apellidos: string } | null
        return { matriculaId: m.id, nombre: e ? `${e.apellidos}, ${e.nombres}` : '—' }
      })
  },

  async obtenerResumen(matriculaId: string): Promise<ResumenAsistencia | null> {
    const { data, error } = await supabase.rpc('obtener_resumen_asistencia_estudiante', {
      p_matricula_id: matriculaId,
    })
    if (error || !data) return null
    const r = data as Record<string, number>
    return {
      totalJornadas: r.total_jornadas,
      presentes: r.presentes,
      retardos: r.retardos,
      inasistenciasJustificadas: r.inasistencias_justificadas,
      inasistenciasInjustificadas: r.inasistencias_injustificadas,
    }
  },
}
