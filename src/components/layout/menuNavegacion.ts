import {
  LayoutDashboard,
  ClipboardCheck,
  FileSpreadsheet,
  UserPlus,
  UserCheck2,
  Receipt,
  CalendarCheck2,
  BarChart3,
  MessageSquare,
  Users2,
  Calendar,
  Globe,
  Settings,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { ROLES, type RolUsuario } from '@/constantes/roles'

export type GrupoMenu = 'Principal' | 'Académico' | 'Operaciones' | 'Comunidad'

export interface ItemMenu {
  id: string
  titulo: string
  grupo: GrupoMenu
  icono: ComponentType<{ className?: string }>
  rolesPermitidos?: RolUsuario[]
  atajoDescripcion?: string
}

export const GRUPOS_ORDEN: GrupoMenu[] = ['Principal', 'Académico', 'Operaciones', 'Comunidad']

export const ITEMS_MENU: ItemMenu[] = [
  {
    id: 'dashboard',
    titulo: 'Inicio',
    grupo: 'Principal',
    icono: LayoutDashboard,
    atajoDescripcion: 'Resumen general, métricas y acciones rápidas',
  },
  {
    id: 'control-estudios',
    titulo: 'Control de Estudios',
    grupo: 'Académico',
    icono: ClipboardCheck,
    rolesPermitidos: [ROLES.ADMIN, ROLES.COORDINADOR, ROLES.PROFESOR, ROLES.ESTUDIANTE, ROLES.REPRESENTANTE],
    atajoDescripcion: 'Evaluaciones, boletas MPPE y estructura escolar',
  },
  {
    id: 'asistencia',
    titulo: 'Asistencia y Libro de Vida',
    grupo: 'Académico',
    icono: CalendarCheck2,
    rolesPermitidos: [ROLES.ADMIN, ROLES.COORDINADOR, ROLES.PROFESOR, ROLES.ESTUDIANTE, ROLES.REPRESENTANTE],
    atajoDescripcion: 'Inasistencias diarias, materia vista e incidencias',
  },
  {
    id: 'planillas-oficiales',
    titulo: 'Planillas MPPE',
    grupo: 'Académico',
    icono: FileSpreadsheet,
    rolesPermitidos: [ROLES.ADMIN, ROLES.COORDINADOR],
    atajoDescripcion: 'Matrícula inicial y resúmenes oficiales',
  },
  {
    id: 'inscripcion',
    titulo: 'Inscripción y Matrícula',
    grupo: 'Académico',
    icono: UserPlus,
    rolesPermitidos: [ROLES.ADMIN, ROLES.COORDINADOR, ROLES.REPRESENTANTE],
    atajoDescripcion: 'Registro de alumnos en secciones activas',
  },
  {
    id: 'estadisticas',
    titulo: 'Estadísticas',
    grupo: 'Académico',
    icono: BarChart3,
    rolesPermitidos: [ROLES.ADMIN, ROLES.COORDINADOR, ROLES.PROFESOR],
    atajoDescripcion: 'Rendimiento por año, sección y literales',
  },
  {
    id: 'cobranzas',
    titulo: 'Facturación y Cobranza',
    grupo: 'Operaciones',
    icono: Receipt,
    rolesPermitidos: [ROLES.ADMIN, ROLES.REPRESENTANTE],
    atajoDescripcion: 'Aranceles USD/VES, tasa BCV y conciliación',
  },
  {
    id: 'comunicacion',
    titulo: 'Comunicaciones',
    grupo: 'Operaciones',
    icono: MessageSquare,
    atajoDescripcion: 'Correos masivos por salón y circulares',
  },
  {
    id: 'solicitud-cupo',
    titulo: 'Solicitud de Cupo',
    grupo: 'Operaciones',
    icono: UserCheck2,
    rolesPermitidos: [ROLES.ADMIN, ROLES.COORDINADOR],
    atajoDescripcion: 'Preinscripción y gestión de aspirantes',
  },
  {
    id: 'calendario',
    titulo: 'Calendario Escolar',
    grupo: 'Comunidad',
    icono: Calendar,
    atajoDescripcion: 'Agenda institucional y efemérides',
  },
  {
    id: 'grupos',
    titulo: 'Grupos',
    grupo: 'Comunidad',
    icono: Users2,
    atajoDescripcion: 'Equipos extracurriculares y coordinadores',
  },
  {
    id: 'portal',
    titulo: 'Portal Institucional',
    grupo: 'Comunidad',
    icono: Globe,
    rolesPermitidos: [ROLES.ADMIN, ROLES.COORDINADOR],
    atajoDescripcion: 'Página pública del colegio',
  },
  {
    id: 'configuracion',
    titulo: 'Configuración',
    grupo: 'Comunidad',
    icono: Settings,
    rolesPermitidos: [ROLES.ADMIN],
    atajoDescripcion: 'Parámetros de la institución',
  },
]
