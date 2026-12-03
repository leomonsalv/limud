import {
  GraduationCap,
  X,
  ChevronsUpDown,
  UserPlus,
  LogOut,
} from 'lucide-react'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { ETIQUETAS_ROLES, ROLES } from '@/constantes/roles'
import { GRUPOS_ORDEN, ITEMS_MENU } from './menuNavegacion'

interface BarraLateralProps {
  moduloActivo?: string
  alSeleccionarModulo?: (id: string) => void
  abiertoMovil?: boolean
  alCerrarMovil?: () => void
  colapsadoEscritorio?: boolean
  alAbrirInvitar?: () => void
  alAbrirSelectorRol?: () => void
}

export function BarraLateral({
  moduloActivo = 'dashboard',
  alSeleccionarModulo,
  abiertoMovil = false,
  alCerrarMovil,
  colapsadoEscritorio = false,
  alAbrirInvitar,
  alAbrirSelectorRol,
}: BarraLateralProps) {
  const { usuario, rolActivo, roles, cerrarSesion } = useAutenticacion()

  const itemsFiltrados = ITEMS_MENU.filter((item) => {
    if (!item.rolesPermitidos) return true
    if (!rolActivo) return false
    return item.rolesPermitidos.includes(rolActivo)
  })

  const nombreInstitucion = usuario?.institucion?.nombre || 'Colegio Limud'
  const inicialInstitucion = nombreInstitucion.charAt(0).toUpperCase()

  const nombreMostrar = usuario?.perfil
    ? `${usuario.perfil.nombres} ${usuario.perfil.apellidos}`
    : usuario?.correo || 'Usuario'

  const inicialesUsuario = usuario?.perfil
    ? `${usuario.perfil.nombres.charAt(0)}${usuario.perfil.apellidos.charAt(0)}`.toUpperCase()
    : (usuario?.correo?.charAt(0) || 'U').toUpperCase()

  const tieneMultiplesRoles = roles.length > 1
  const esAdminOCoord = rolActivo === ROLES.ADMIN || rolActivo === ROLES.COORDINADOR

  const seleccionar = (id: string) => {
    alSeleccionarModulo?.(id)
    alCerrarMovil?.()
  }

  const contenido = (
    <div className="flex h-full w-[252px] flex-col">
      {/* Cabecera superior con logotipo único */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 shrink-0">
        <button
          type="button"
          onClick={() => seleccionar('dashboard')}
          className="flex items-center gap-2 text-left group focus:outline-none"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-foreground text-background transition-transform group-hover:scale-[1.03]">
            <GraduationCap className="h-3.5 w-3.5" />
          </div>
          <span className="text-[17px] font-bold tracking-[-0.025em] text-foreground">
            Limud
          </span>
        </button>

        {alCerrarMovil && (
          <button
            type="button"
            onClick={alCerrarMovil}
            className="md:hidden rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            aria-label="Cerrar menú"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Selector de institución / rol estilo ElevenLabs */}
      <div className="px-3 pb-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (tieneMultiplesRoles && alAbrirSelectorRol) {
              alAbrirSelectorRol()
              alCerrarMovil?.()
            }
          }}
          title={
            tieneMultiplesRoles
              ? 'Cambiar rol activo'
              : `${nombreInstitucion} · Período 2025–2026`
          }
          className={`flex w-full items-center justify-between gap-2 rounded-xl border border-border/80 bg-background px-2.5 py-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors ${
            tieneMultiplesRoles
              ? 'hover:bg-accent/60 cursor-pointer'
              : 'cursor-default'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/[0.07] text-[11px] font-semibold text-foreground ring-1 ring-inset ring-foreground/10">
              {inicialInstitucion}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-foreground truncate leading-tight">
                {nombreInstitucion}
              </p>
              <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">
                {rolActivo ? ETIQUETAS_ROLES[rolActivo] : 'Período 2025–2026'}
              </p>
            </div>
          </div>

          {tieneMultiplesRoles ? (
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground/75" />
          ) : (
            <span className="shrink-0 rounded-md bg-muted/70 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
              25–26
            </span>
          )}
        </button>
      </div>

      {/* Navegación principal con scroll interno */}
      <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-5">
        {GRUPOS_ORDEN.map((grupo) => {
          const itemsGrupo = itemsFiltrados.filter((i) => i.grupo === grupo)
          if (itemsGrupo.length === 0) return null

          return (
            <div key={grupo}>
              {grupo !== 'Principal' && (
                <p className="px-2.5 mb-1.5 text-[11.5px] font-medium text-muted-foreground/75">
                  {grupo}
                </p>
              )}
              <div className="space-y-0.5">
                {itemsGrupo.map((item) => {
                  const Icono = item.icono
                  const estaActivo = moduloActivo === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => seleccionar(item.id)}
                      className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 h-9 text-[13.5px] transition-colors text-left ${
                        estaActivo
                          ? 'bg-foreground/[0.06] text-foreground font-medium dark:bg-foreground/[0.1]'
                          : 'text-muted-foreground font-normal hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-foreground/[0.06]'
                      }`}
                    >
                      <Icono
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          estaActivo
                            ? 'text-foreground'
                            : 'text-muted-foreground/80 group-hover:text-foreground'
                        }`}
                      />
                      <span className="truncate">{item.titulo}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </nav>

      {/* Pie fijo inferior con utilidades y cuenta */}
      <div className="mt-auto shrink-0 px-3 pb-3 pt-2 space-y-1.5">
        {esAdminOCoord && alAbrirInvitar && (
          <button
            type="button"
            onClick={() => {
              alAbrirInvitar()
              alCerrarMovil?.()
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 h-8 text-[13px] text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground transition-colors"
          >
            <UserPlus className="h-4 w-4 shrink-0 text-muted-foreground/80" />
            <span className="truncate">Invitar usuario</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-background px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background text-[11px] font-semibold">
              {inicialesUsuario}
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-foreground truncate leading-tight">
                {nombreMostrar}
              </p>
              <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">
                {usuario?.correo || 'Sesión activa'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => cerrarSesion()}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside
        className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen border-r border-sidebar-border bg-sidebar transition-[width,opacity] duration-200 ease-in-out overflow-hidden print:hidden ${
          colapsadoEscritorio
            ? 'w-0 border-r-0 opacity-0 pointer-events-none'
            : 'w-[252px] opacity-100'
        }`}
      >
        {contenido}
      </aside>

      {abiertoMovil && (
        <div className="fixed inset-0 z-50 md:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={alCerrarMovil}
          />
          <aside className="relative z-10 w-[252px] max-w-[82vw] bg-sidebar border-r border-sidebar-border h-full flex flex-col shadow-xl">
            {contenido}
          </aside>
        </div>
      )}
    </>
  )
}
