/**
 * Registro de módulos principales de Limud
 */
export const MODULOS_SISTEMA = [
  { id: 'dashboard', nombre: 'Panel de Control', ruta: '/' },
  { id: 'estudiantes', nombre: 'Estudiantes', ruta: '/estudiantes' },
  { id: 'docentes', nombre: 'Docentes', ruta: '/docentes' },
  { id: 'cursos', nombre: 'Cursos y Asignaturas', ruta: '/cursos' },
  { id: 'calificaciones', nombre: 'Calificaciones', ruta: '/calificaciones' },
  { id: 'asistencia', nombre: 'Asistencia', ruta: '/asistencia' },
  { id: 'horarios', nombre: 'Horarios', ruta: '/horarios' },
  { id: 'matriculas', nombre: 'Matrículas', ruta: '/matriculas' },
  { id: 'comunicaciones', nombre: 'Comunicaciones', ruta: '/comunicaciones' },
  { id: 'reportes', nombre: 'Reportes', ruta: '/reportes' },
  { id: 'configuracion', nombre: 'Configuración', ruta: '/configuracion' },
] as const
