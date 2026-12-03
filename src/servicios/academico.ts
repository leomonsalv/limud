import { supabase } from './supabase'
import type {
  PeriodoLectivo,
  Grado,
  Seccion,
  EstudianteEnSeccion,
  TipoDocumentoEstudiante,
  Genero,
  TurnoSeccion,
  CondicionMatricula,
} from '@/tipos/academico'

export const servicioAcademico = {
  // Obtener el período escolar actualmente activo
  async obtenerPeriodoActivo(): Promise<PeriodoLectivo | null> {
    const { data, error } = await supabase
      .from('periodos_lectivos')
      .select('*')
      .eq('es_activo', true)
      .maybeSingle()

    if (error || !data) return null

    return {
      id: data.id,
      institucionId: data.institucion_id,
      nombre: data.nombre,
      fechaInicio: data.fecha_inicio,
      fechaFin: data.fecha_fin,
      esActivo: data.es_activo,
      cerrado: data.cerrado,
      creadoEn: data.creado_en,
    }
  },

  // Obtener todos los grados ordenados
  async obtenerGrados(): Promise<Grado[]> {
    const { data, error } = await supabase
      .from('grados')
      .select('*')
      .order('orden', { ascending: true })

    if (error || !data) return []

    return data.map((g) => ({
      id: g.id,
      institucionId: g.institucion_id,
      nivel: g.nivel,
      subnivel: g.subnivel,
      nombre: g.nombre,
      orden: g.orden,
    }))
  },

  // Obtener secciones de un período lectivo con datos de grado y conteo de matrícula
  async obtenerSecciones(periodoLectivoId: string): Promise<Seccion[]> {
    const { data, error } = await supabase
      .from('secciones')
      .select(`
        *,
        grados:grado_id (*),
        docente:docente_guia_id (
          id,
          nombres,
          apellidos,
          correo
        ),
        matriculas (count)
      `)
      .eq('periodo_lectivo_id', periodoLectivoId)

    if (error || !data) {
      console.error('Error al obtener secciones:', error)
      return []
    }

    return data.map((s) => ({
      id: s.id,
      institucionId: s.institucion_id,
      periodoLectivoId: s.periodo_lectivo_id,
      gradoId: s.grado_id,
      letra: s.letra,
      capacidadMaxima: s.capacidad_maxima,
      docenteGuiaId: s.docente_guia_id,
      turno: s.turno as TurnoSeccion,
      aula: s.aula,
      grado: s.grados
        ? {
            id: s.grados.id,
            institucionId: s.grados.institucion_id,
            nivel: s.grados.nivel,
            subnivel: s.grados.subnivel,
            nombre: s.grados.nombre,
            orden: s.grados.orden,
          }
        : undefined,
      docenteGuia: s.docente
        ? {
            id: s.docente.id,
            institucionId: s.institucion_id,
            nombres: s.docente.nombres,
            apellidos: s.docente.apellidos,
            correo: s.docente.correo,
            tipoDocumento: 'V',
            numeroDocumento: '',
            telefono: undefined,
            avatarUrl: undefined,
            estaActivo: true,
            primerAcceso: false,
            creadoEn: '',
            actualizadoEn: '',
          }
        : null,
      totalMatriculados: Array.isArray(s.matriculas) && s.matriculas[0] ? (s.matriculas[0] as { count: number }).count : 0,
    }))
  },

  // Listar estudiantes de una sección específica
  async obtenerEstudiantesSeccion(seccionId: string): Promise<EstudianteEnSeccion[]> {
    const { data, error } = await supabase.rpc('listar_estudiantes_seccion', {
      p_seccion_id: seccionId,
    })

    if (error || !data) {
      console.error('Error al obtener estudiantes de sección:', error)
      return []
    }

    const items = data as Array<{
      matricula_id: string
      numero_lista: number
      estudiante_id: string
      nombres: string
      apellidos: string
      tipo_documento: TipoDocumentoEstudiante
      numero_documento: string
      fecha_nacimiento: string
      genero: Genero
      condicion: CondicionMatricula
      estado_matricula: string
      representante_nombres?: string | null
      representante_apellidos?: string | null
      representante_telefono?: string | null
    }>

    return items.map((e) => ({
      matriculaId: e.matricula_id,
      numeroLista: e.numero_lista,
      estudianteId: e.estudiante_id,
      nombres: e.nombres,
      apellidos: e.apellidos,
      tipoDocumento: e.tipo_documento,
      numeroDocumento: e.numero_documento,
      fechaNacimiento: e.fecha_nacimiento,
      genero: e.genero,
      condicion: e.condicion,
      estadoMatricula: e.estado_matricula as EstudianteEnSeccion['estadoMatricula'],
      representanteNombres: e.representante_nombres,
      representanteApellidos: e.representante_apellidos,
      representanteTelefono: e.representante_telefono,
    }))
  },

  // Inscribir estudiante en sección
  async matricularEstudiante(datos: {
    seccionId: string
    nombres: string
    apellidos: string
    tipoDocumento: TipoDocumentoEstudiante
    numeroDocumento: string
    fechaNacimiento: string
    genero: Genero
    representanteId?: string
    parentesco?: string
    condicion?: CondicionMatricula
  }): Promise<{ exito: boolean; mensaje: string; estudianteId?: string; matriculaId?: string }> {
    const { data, error } = await supabase.rpc('registrar_y_matricular_estudiante', {
      p_seccion_id: datos.seccionId,
      p_nombres: datos.nombres.trim(),
      p_apellidos: datos.apellidos.trim(),
      p_tipo_documento: datos.tipoDocumento,
      p_numero_documento: datos.numeroDocumento.trim(),
      p_fecha_nacimiento: datos.fechaNacimiento,
      p_genero: datos.genero,
      p_representante_id: datos.representanteId || null,
      p_parentesco: datos.parentesco || 'madre',
      p_condicion: datos.condicion || 'regular',
    })

    if (error) {
      return { exito: false, mensaje: error.message }
    }

    const res = data as {
      exito: boolean
      mensaje: string
      estudiante_id?: string
      matricula_id?: string
    }

    return {
      exito: res.exito,
      mensaje: res.mensaje,
      estudianteId: res.estudiante_id,
      matriculaId: res.matricula_id,
    }
  },
}
