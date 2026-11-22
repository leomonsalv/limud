export interface Docente {
  id: string
  codigoDocente: string
  nombres: string
  apellidos: string
  dni: string
  correoElectronico: string
  telefono: string
  especialidad: string
  departamentoAcademico: string
  cursosAsignadosIds: string[]
  estaActivo: boolean
}
