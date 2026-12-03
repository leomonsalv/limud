import { useEffect, type ComponentType, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from 'cn'

export interface DialogoBaseProps {
  abierto: boolean
  alCerrar: () => void
  titulo: ReactNode
  descripcion?: ReactNode
  children: ReactNode
  pie?: ReactNode
  tamano?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full'
  imprimible?: boolean
  className?: string
  icono?: ComponentType<{ className?: string }>
}

const TAMANOS: Record<string, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
  '2xl': 'max-w-4xl',
  '3xl': 'max-w-5xl',
  full: 'max-w-[95vw]',
}

export function DialogoBase({
  abierto,
  alCerrar,
  titulo,
  descripcion,
  children,
  pie,
  tamano = 'md',
  imprimible = false,
  className,
  icono: Icono,
}: DialogoBaseProps) {
  useEffect(() => {
    if (!abierto) return
    const manejarTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [abierto, alCerrar])

  if (!abierto) return null

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px] transition-all duration-200',
        imprimible && 'print:p-0 print:bg-white print:static print:inset-auto print:block'
      )}
      onClick={alCerrar}
    >
      <div
        className={cn(
          'relative w-full max-h-[90vh] flex flex-col rounded-2xl bg-card border border-border/80 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.18)] overflow-hidden transition-all duration-200',
          TAMANOS[tamano] || 'max-w-lg',
          imprimible &&
            'print:border-none print:shadow-none print:max-h-full print:max-w-full print:w-full print:rounded-none',
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera fija */}
        <div
          className={cn(
            'flex items-start justify-between gap-4 border-b border-border/70 px-6 py-4 bg-muted/20 shrink-0',
            imprimible && 'print:bg-white print:border-b-2 print:px-0'
          )}
        >
          <div className="flex items-start gap-3 min-w-0">
            {Icono && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-foreground/5 border border-border/80 text-foreground">
                <Icono className="h-4.5 w-4.5" />
              </div>
            )}
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate">
                {titulo}
              </h2>
              {descripcion && (
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {descripcion}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={alCerrar}
            className={cn(
              'rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0 -mr-1.5 -mt-1',
              imprimible && 'print:hidden'
            )}
            aria-label="Cerrar modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cuerpo con scroll suave */}
        <div
          className={cn(
            'flex-1 overflow-y-auto p-6 space-y-4',
            imprimible && 'print:overflow-visible print:p-0 print:space-y-0'
          )}
        >
          {children}
        </div>

        {/* Pie fijo opcional */}
        {pie && (
          <div
            className={cn(
              'flex items-center justify-end gap-2.5 border-t border-border/70 px-6 py-3.5 bg-muted/30 shrink-0',
              imprimible && 'print:hidden'
            )}
          >
            {pie}
          </div>
        )}
      </div>
    </div>
  )
}
