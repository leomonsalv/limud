import { useEffect, useState } from 'react'
import { Search, ArrowRight, Command } from 'lucide-react'
import { ITEMS_MENU, type ItemMenu } from './menuNavegacion'
import { useAutenticacion } from '@/hooks/useAutenticacion'

interface PaletaComandosProps {
  abierto: boolean
  alCerrar: () => void
  alSeleccionarModulo: (id: string) => void
}

export function PaletaComandos({
  abierto,
  alCerrar,
  alSeleccionarModulo,
}: PaletaComandosProps) {
  const { rolActivo } = useAutenticacion()
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    const manejarTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && abierto) {
        alCerrar()
      }
    }
    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [abierto, alCerrar])

  if (!abierto) return null

  const disponibles = ITEMS_MENU.filter((item) => {
    if (item.rolesPermitidos && (!rolActivo || !item.rolesPermitidos.includes(rolActivo))) {
      return false
    }
    if (!busqueda.trim()) return true
    const q = busqueda.toLowerCase()
    return (
      item.titulo.toLowerCase().includes(q) ||
      item.grupo.toLowerCase().includes(q) ||
      (item.atajoDescripcion?.toLowerCase().includes(q) ?? false)
    )
  })

  const seleccionar = (item: ItemMenu) => {
    alSeleccionarModulo(item.id)
    setBusqueda('')
    alCerrar()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-[2px] pt-[14vh] px-4"
      onClick={alCerrar}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-border bg-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ir a un módulo o función..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {disponibles.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No se encontraron resultados para &ldquo;{busqueda}&rdquo;.
            </p>
          ) : (
            <div className="space-y-0.5">
              {disponibles.map((item) => {
                const Icono = item.icono
                return (
                  <button
                    key={item.id}
                    onClick={() => seleccionar(item)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-accent transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground group-hover:text-foreground">
                        <Icono className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{item.titulo}</p>
                        {item.atajoDescripcion && (
                          <p className="text-[11px] text-muted-foreground truncate">
                            {item.atajoDescripcion}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-medium text-muted-foreground">
                        {item.grupo}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Command className="h-3 w-3" /> Navegación rápida
          </span>
          <span>Haz clic para abrir</span>
        </div>
      </div>
    </div>
  )
}
