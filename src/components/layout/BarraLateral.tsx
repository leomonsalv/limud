import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  CalendarCheck2,
  Clock,
  UserPlus,
  MessageSquare,
  BarChart3,
  Settings,
} from 'lucide-react'

interface ItemMenu {
  id: string
  titulo: string
  icono: React.ComponentType<{ className?: string }>
  activo?: boolean
}

const ITEMS_MENU: ItemMenu[] = [
  { id: 'dashboard', titulo: 'Panel Principal', icono: LayoutDashboard, activo: true },
  { id: 'estudiantes', titulo: 'Estudiantes', icono: Users },
  { id: 'docentes', titulo: 'Docentes', icono: GraduationCap },
  { id: 'cursos', titulo: 'Cursos y Materias', icono: BookOpen },
  { id: 'calificaciones', titulo: 'Calificaciones', icono: ClipboardCheck },
  { id: 'asistencia', titulo: 'Asistencia', icono: CalendarCheck2 },
  { id: 'horarios', titulo: 'Horarios y Aulas', icono: Clock },
  { id: 'matriculas', titulo: 'Matrículas', icono: UserPlus },
  { id: 'comunicaciones', titulo: 'Comunicaciones', icono: MessageSquare },
  { id: 'reportes', titulo: 'Reportes y Métricas', icono: BarChart3 },
  { id: 'configuracion', titulo: 'Configuración', icono: Settings },
]

interface BarraLateralProps {
  moduloActivo?: string
  alSeleccionarModulo?: (id: string) => void
}

export function BarraLateral({
  moduloActivo = 'dashboard',
  alSeleccionarModulo,
}: BarraLateralProps) {
  return (
    <aside className="w-64 shrink-0 border-r bg-card p-4 hidden md:block min-h-[calc(100vh-4rem)]">
      <div className="mb-4 px-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Módulos Escolares
        </p>
      </div>

      <nav className="space-y-1">
        {ITEMS_MENU.map((item) => {
          const Icono = item.icono
          const estaActivo = moduloActivo === item.id

          return (
            <button
              key={item.id}
              onClick={() => alSeleccionarModulo?.(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors text-left ${
                estaActivo
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <Icono className="h-4 w-4 shrink-0" />
              <span>{item.titulo}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
