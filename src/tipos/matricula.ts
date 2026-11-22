import type { EstadoMatricula } from '@/constantes/estados'

export interface Matricula {
  id: string
  estudianteId: string
  anioLectivo: number
  grado: string
  seccion: string
  fechaMatricula: string
  estado: EstadoMatricula
  costoMatricula?: number
  observaciones?: string
}
