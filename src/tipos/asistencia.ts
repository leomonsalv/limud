export type EstadoAsistencia =
  | 'presente'
  | 'inasistencia_justificada'
  | 'inasistencia_injustificada'
  | 'retardo'

export type CategoriaLibroVida =
  | 'observacion_pedagogica'
  | 'conducta_leve'
  | 'conducta_grave'
  | 'merito_reconocimiento'
  | 'salud_enfermeria'
  | 'citacion_representante'

export const ETIQUETAS_ASISTENCIA: Record<EstadoAsistencia, { corta: string; larga: string; color: string }> = {
  presente: { corta: 'P', larga: 'Presente', color: 'bg-emerald-500 text-white border-emerald-500' },
  inasistencia_justificada: { corta: 'IJ', larga: 'Inasistencia justificada', color: 'bg-blue-500 text-white border-blue-500' },
  inasistencia_injustificada: { corta: 'II', larga: 'Inasistencia injustificada', color: 'bg-red-500 text-white border-red-500' },
  retardo: { corta: 'R', larga: 'Retardo', color: 'bg-amber-500 text-white border-amber-500' },
}

export const ETIQUETAS_LIBRO_VIDA: Record<CategoriaLibroVida, { titulo: string; color: string }> = {
  observacion_pedagogica: { titulo: 'Observación pedagógica', color: 'bg-blue-500/10 text-blue-600 border-blue-500/30' },
  conducta_leve: { titulo: 'Conducta (leve)', color: 'bg-amber-500/10 text-amber-600 border-amber-500/30' },
  conducta_grave: { titulo: 'Conducta (grave)', color: 'bg-red-500/10 text-red-600 border-red-500/30' },
  merito_reconocimiento: { titulo: 'Mérito / Reconocimiento', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' },
  salud_enfermeria: { titulo: 'Salud / Enfermería', color: 'bg-pink-500/10 text-pink-600 border-pink-500/30' },
  citacion_representante: { titulo: 'Citación a representante', color: 'bg-purple-500/10 text-purple-600 border-purple-500/30' },
}

export interface JornadaClase {
  id: string
  seccionId: string
  fecha: string
  materiaVista: string
  actividadesRealizadas: string
  observacionesGenerales: string
}

export interface AsistenciaEstudianteRegistro {
  matriculaId: string
  estudianteId: string
  estado: EstadoAsistencia
  observacion: string
}

export interface ResumenJornada extends JornadaClase {
  presentes: number
  inasistencias: number
  retardos: number
}

export interface RegistroLibroVida {
  id: string
  matriculaId: string
  fecha: string
  categoria: CategoriaLibroVida
  titulo: string
  descripcion: string
  acuerdosCompromisos: string | null
  visibleRepresentante: boolean
  creadoPorNombre: string
}

export interface ResumenAsistencia {
  totalJornadas: number
  presentes: number
  retardos: number
  inasistenciasJustificadas: number
  inasistenciasInjustificadas: number
}
