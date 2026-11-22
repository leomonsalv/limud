export interface Calificacion {
  id: string
  estudianteId: string
  cursoId: string
  periodo: string
  nombreEvaluacion: string
  nota: number
  notaMaxima: number
  observaciones?: string
  fechaRegistro: string
}

export interface LibretaNotas {
  estudianteId: string
  anioLectivo: number
  promedioGeneral: number
  calificacionesPorCurso: Record<string, Calificacion[]>
}
