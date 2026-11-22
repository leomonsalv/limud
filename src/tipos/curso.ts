export interface Curso {
  id: string
  codigo: string
  nombre: string
  descripcion?: string
  grado: string
  seccion: string
  docenteId: string
  anioLectivo: number
  creditos?: number
  horasSemanales: number
}
