import type { EstadoAsistencia } from '@/constantes/estados'

export interface RegistroAsistencia {
  id: string
  estudianteId: string
  cursoId?: string
  fecha: string
  estado: EstadoAsistencia
  justificacion?: string
  registradoPorDocenteId: string
}
