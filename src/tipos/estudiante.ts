import type { EstadoEstudiante } from '@/constantes/estados'

export interface TutorLegal {
  id: string
  nombreCompleto: string
  parentesco: string
  telefono: string
  correoElectronico?: string
  direccion: string
}

export interface Estudiante {
  id: string
  codigoEstudiante: string
  dni: string
  nombres: string
  apellidos: string
  fechaNacimiento: string
  genero: 'M' | 'F' | 'OTRO'
  grado: string
  seccion: string
  estado: EstadoEstudiante
  tutor: TutorLegal
  fechaIngreso: string
}
