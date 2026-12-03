import { supabase } from './supabase'
import type {
  MomentoPedagogico,
  AreaAprendizaje,
  PlanEvaluacion,
  BoletaMomento,
  EscalaPrimaria,
  EscalaInicial,
  FilaCalificacionEstudiante,
} from '@/tipos/evaluacion'
import type { NivelEducativo } from '@/tipos/academico'

export const servicioEvaluacion = {
  // Obtener los 3 momentos pedagógicos de un período
  async obtenerMomentos(periodoLectivoId: string): Promise<MomentoPedagogico[]> {
    const { data, error } = await supabase
      .from('momentos_pedagogicos')
      .select('*')
      .eq('periodo_lectivo_id', periodoLectivoId)
      .order('numero', { ascending: true })

    if (error || !data) return []

    return data.map((m) => ({
      id: m.id,
      institucionId: m.institucion_id,
      periodoLectivoId: m.periodo_lectivo_id,
      numero: m.numero as 1 | 2 | 3,
      nombre: m.nombre,
      fechaInicio: m.fecha_inicio,
      fechaFin: m.fecha_fin,
      esActivo: m.es_activo,
      bloqueado: m.bloqueado,
    }))
  },

  // Obtener áreas de aprendizaje oficiales según nivel (Inicial / Primaria)
  async obtenerAreas(nivel: NivelEducativo): Promise<AreaAprendizaje[]> {
    const { data, error } = await supabase
      .from('areas_aprendizaje')
      .select('*')
      .eq('nivel', nivel)
      .order('orden', { ascending: true })

    if (error || !data) return []

    return data.map((a) => ({
      id: a.id,
      institucionId: a.institucion_id,
      nivel: a.nivel,
      nombre: a.nombre,
      orden: a.orden,
    }))
  },

  // Obtener planes e indicadores de evaluación de una sección y momento
  async obtenerPlanes(seccionId: string, momentoId: string): Promise<PlanEvaluacion[]> {
    const { data, error } = await supabase
      .from('planes_evaluacion')
      .select(`
        *,
        areas_aprendizaje (*)
      `)
      .eq('seccion_id', seccionId)
      .eq('momento_id', momentoId)
      .order('creado_en', { ascending: true })

    if (error || !data) return []

    return data.map((p) => ({
      id: p.id,
      institucionId: p.institucion_id,
      seccionId: p.seccion_id,
      momentoId: p.momento_id,
      areaAprendizajeId: p.area_aprendizaje_id,
      tituloProyecto: p.titulo_proyecto,
      competencia: p.competencia,
      indicador: p.indicador,
      ponderacion: p.ponderacion,
      fechaEvaluacion: p.fecha_evaluacion,
      areaAprendizaje: p.areas_aprendizaje
        ? {
            id: p.areas_aprendizaje.id,
            institucionId: p.areas_aprendizaje.institucion_id,
            nivel: p.areas_aprendizaje.nivel,
            nombre: p.areas_aprendizaje.nombre,
            orden: p.areas_aprendizaje.orden,
          }
        : undefined,
    }))
  },

  // Crear un nuevo indicador / plan de evaluación
  async crearPlan(datos: {
    seccionId: string
    momentoId: string
    areaAprendizajeId: string
    tituloProyecto?: string
    competencia: string
    indicador: string
  }): Promise<{ exito: boolean; mensaje: string; id?: string }> {
    // Obtener la institución de la sección
    const { data: sec } = await supabase
      .from('secciones')
      .select('institucion_id')
      .eq('id', datos.seccionId)
      .single()

    if (!sec) {
      return { exito: false, mensaje: 'Sección no encontrada.' }
    }

    const { data, error } = await supabase
      .from('planes_evaluacion')
      .insert({
        institucion_id: sec.institucion_id,
        seccion_id: datos.seccionId,
        momento_id: datos.momentoId,
        area_aprendizaje_id: datos.areaAprendizajeId,
        titulo_proyecto: datos.tituloProyecto || null,
        competencia: datos.competencia.trim(),
        indicador: datos.indicador.trim(),
      })
      .select('id')
      .single()

    if (error) {
      return { exito: false, mensaje: error.message }
    }

    return { exito: true, mensaje: 'Indicador de evaluación creado.', id: data.id }
  },

  // Obtener la matriz / sábana de notas de una sección en un momento dado
  async obtenerSabana(seccionId: string, momentoId: string): Promise<{
    planes: PlanEvaluacion[]
    filas: FilaCalificacionEstudiante[]
  }> {
    // 1. Obtener planes
    const planes = await this.obtenerPlanes(seccionId, momentoId)

    // 2. Obtener estudiantes matriculados en la sección
    const { data: matriculas, error: errMat } = await supabase
      .from('matriculas')
      .select(`
        id,
        numero_lista,
        estudiante:estudiantes (
          id,
          nombres,
          apellidos,
          numero_documento
        )
      `)
      .eq('seccion_id', seccionId)
      .order('numero_lista', { ascending: true })

    if (errMat || !matriculas) {
      return { planes, filas: [] }
    }

    const matriculaIds = matriculas.map((m) => m.id)

    // 3. Obtener calificaciones por indicador para estas matrículas
    const { data: evals } = await supabase
      .from('evaluaciones_estudiante')
      .select('plan_evaluacion_id, matricula_id, escala_primaria, escala_inicial')
      .in('matricula_id', matriculaIds)

    // 4. Obtener boletas oficiales para el literal general
    const { data: boletas } = await supabase
      .from('boletas_momento')
      .select('matricula_id, literal_general, informe_descriptivo')
      .eq('momento_id', momentoId)
      .in('matricula_id', matriculaIds)

    // Mapear filas por estudiante
    const filas: FilaCalificacionEstudiante[] = matriculas.map((m) => {
      // TypeScript type safe unpack
      const est = m.estudiante as unknown as {
        id: string
        nombres: string
        apellidos: string
        numero_documento: string
      }

      const notasEstudiante: Record<string, EscalaPrimaria | EscalaInicial> = {}
      if (evals) {
        evals
          .filter((ev) => ev.matricula_id === m.id)
          .forEach((ev) => {
            const nota = (ev.escala_primaria || ev.escala_inicial) as EscalaPrimaria | EscalaInicial
            if (nota) {
              notasEstudiante[ev.plan_evaluacion_id] = nota
            }
          })
      }

      const b = boletas?.find((bol) => bol.matricula_id === m.id)

      return {
        matriculaId: m.id,
        numeroLista: m.numero_lista ?? 0,
        estudianteId: est.id,
        nombres: est.nombres,
        apellidos: est.apellidos,
        numeroDocumento: est.numero_documento,
        calificaciones: notasEstudiante,
        literalGeneral: (b?.literal_general as EscalaPrimaria) || null,
        informeDescriptivo: b?.informe_descriptivo,
      }
    })

    return { planes, filas }
  },

  // Guardar calificación individual de un estudiante en un indicador
  async calificarIndicador(datos: {
    planEvaluacionId: string
    matriculaId: string
    escalaPrimaria?: EscalaPrimaria
    escalaInicial?: EscalaInicial
    observaciones?: string
  }): Promise<{ exito: boolean; mensaje: string }> {
    const { data, error } = await supabase.rpc('guardar_evaluacion_indicador', {
      p_plan_evaluacion_id: datos.planEvaluacionId,
      p_matricula_id: datos.matriculaId,
      p_escala_primaria: datos.escalaPrimaria || null,
      p_escala_inicial: datos.escalaInicial || null,
      p_observaciones: datos.observaciones || null,
    })

    if (error) {
      return { exito: false, mensaje: error.message }
    }

    const res = data as { exito: boolean; mensaje: string }
    return res
  },

  // Obtener o inicializar la boleta oficial del estudiante
  async obtenerBoleta(momentoId: string, matriculaId: string): Promise<BoletaMomento | null> {
    const { data, error } = await supabase.rpc('obtener_o_crear_boleta_estudiante', {
      p_momento_id: momentoId,
      p_matricula_id: matriculaId,
    })

    if (error || !data) return null

    const res = data as {
      boleta_id: string
      literal_general?: EscalaPrimaria | null
      informe_descriptivo: string
      recomendaciones?: string | null
      asistencias: number
      inasistencias_justificadas: number
      inasistencias_injustificadas: number
      estado: string
      publicada: boolean
    }

    return {
      id: res.boleta_id,
      institucionId: '',
      periodoLectivoId: '',
      momentoId,
      matriculaId,
      estudianteId: '',
      literalGeneral: res.literal_general,
      informeDescriptivo: res.informe_descriptivo,
      recomendaciones: res.recomendaciones,
      diasHabiles: 60,
      asistencias: res.asistencias,
      inasistenciasJustificadas: res.inasistencias_justificadas,
      inasistenciasInjustificadas: res.inasistencias_injustificadas,
      estado: res.estado as BoletaMomento['estado'],
      publicada: res.publicada,
    }
  },

  // Actualizar boleta con el informe descriptivo y literal general del MPPE
  async guardarBoleta(boletaId: string, cambios: {
    literalGeneral?: EscalaPrimaria
    informeDescriptivo?: string
    recomendaciones?: string
    asistencias?: number
    inasistenciasJustificadas?: number
    inasistenciasInjustificadas?: number
  }): Promise<{ exito: boolean; mensaje: string }> {
    const { error } = await supabase
      .from('boletas_momento')
      .update({
        literal_general: cambios.literalGeneral,
        informe_descriptivo: cambios.informeDescriptivo,
        recomendaciones: cambios.recomendaciones,
        asistencias: cambios.asistencias,
        inasistencias_justificadas: cambios.inasistenciasJustificadas,
        inasistencias_injustificadas: cambios.inasistenciasInjustificadas,
        actualizado_en: new Date().toISOString(),
      })
      .eq('id', boletaId)

    if (error) {
      return { exito: false, mensaje: error.message }
    }

    return { exito: true, mensaje: 'Boleta de calificación actualizada con éxito.' }
  },
}
