import { supabase } from './supabase'
import type { DatosMatriculaInicialMPPE, DatosConstanciaEstudio } from '@/tipos/planillas'

export const servicioPlanillas = {
  // Obtener datos consolidados para la Planilla de Matrícula Inicial (Formato MPPE)
  async obtenerMatriculaInicial(seccionId: string): Promise<DatosMatriculaInicialMPPE | null> {
    const { data, error } = await supabase.rpc('obtener_datos_matricula_inicial_mppe', {
      p_seccion_id: seccionId,
    })

    if (error || !data) {
      console.error('Error al obtener datos de matrícula inicial:', error)
      return null
    }

    return data as DatosMatriculaInicialMPPE
  },

  // Obtener datos para expedir Constancia Oficial de Estudio
  async obtenerConstanciaEstudio(matriculaId: string): Promise<DatosConstanciaEstudio | null> {
    const { data, error } = await supabase.rpc('obtener_datos_constancia_estudiante', {
      p_matricula_id: matriculaId,
    })

    if (error || !data) {
      console.error('Error al obtener datos de la constancia:', error)
      return null
    }

    return data as DatosConstanciaEstudio
  },
}
