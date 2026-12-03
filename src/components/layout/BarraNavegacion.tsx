import {
  PanelLeft,
  ChevronRight,
  Search,
  Moon,
  Sun,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTema } from '@/hooks/useTema'
import { ITEMS_MENU } from './menuNavegacion'

interface BarraNavegacionProps {
  moduloActivo: string
  alSeleccionarModulo?: (id: string) => void
  alAlternarMenuMovil?: () => void
  alAlternarBarraEscritorio?: () => void
  alAbrirBusqueda?: () => void
}

export function BarraNavegacion({
  moduloActivo,
  alSeleccionarModulo,
  alAlternarMenuMovil,
  alAlternarBarraEscritorio,
  alAbrirBusqueda,
}: BarraNavegacionProps) {
  const { tema, cambiarTema } = useTema()

  const itemActual = ITEMS_MENU.find((m) => m.id === moduloActivo)
  const esDashboard = moduloActivo === 'dashboard'

  return (
    <header className="sticky top-0 z-30 flex h-13 w-full items-center justify-between gap-4 border-b border-border/60 bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-6 print:hidden">
      {/* Izquierda: Toggle de barra lateral + Breadcrumb minimalista */}
      <div className="flex items-center gap-2 min-w-0">
        {alAlternarMenuMovil && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={alAlternarMenuMovil}
            aria-label="Abrir menú lateral"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
        )}

        {alAlternarBarraEscritorio && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={alAlternarBarraEscritorio}
            title="Alternar barra lateral (⌘B)"
            aria-label="Alternar barra lateral"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
        )}

        <div className="h-4 w-px bg-border/70 hidden sm:block mx-0.5" />

        <nav aria-label="Ruta actual" className="flex items-center gap-1.5 text-[13px] min-w-0">
          {esDashboard || !itemActual ? (
            <span className="font-medium text-foreground truncate">Inicio</span>
          ) : (
            <>
              <button
                type="button"
                onClick={() => alSeleccionarModulo?.('dashboard')}
                className="text-muted-foreground hover:text-foreground transition-colors shrink-0 hidden sm:inline"
              >
                {itemActual.grupo}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0 hidden sm:inline" />
              <span className="font-medium text-foreground truncate">{itemActual.titulo}</span>
            </>
          )}
        </nav>
      </div>

      {/* Derecha: Búsqueda rápida y alternador de tema */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {alAbrirBusqueda && (
          <>
            <button
              type="button"
              onClick={alAbrirBusqueda}
              className="hidden sm:flex h-8 w-48 lg:w-64 items-center justify-between rounded-lg border border-border/70 bg-muted/30 px-2.5 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Buscar módulos...</span>
              </span>
              <kbd className="rounded border border-border/80 bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="sm:hidden h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
              onClick={alAbrirBusqueda}
              aria-label="Buscar"
            >
              <Search className="h-4 w-4" />
            </Button>
          </>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => cambiarTema(tema === 'oscuro' ? 'claro' : 'oscuro')}
          title="Alternar tema"
          aria-label="Alternar tema claro y oscuro"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
        >
          {tema === 'oscuro' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  )
}
