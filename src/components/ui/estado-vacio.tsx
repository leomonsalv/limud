import type { ComponentType, ReactNode } from 'react'

export interface EstadoVacioProps {
  icono: ComponentType<{ className?: string }>
  titulo: string
  descripcion?: string
  accion?: ReactNode
  className?: string
}

export function EstadoVacio({
  icono: Icono,
  titulo,
  descripcion,
  accion,
  className = '',
}: EstadoVacioProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-dashed border-border/80 bg-muted/10 ${className}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground/70 mb-3.5 border border-border/60">
        <Icono className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-foreground tracking-tight">{titulo}</h3>
      {descripcion && (
        <p className="mt-1 text-xs text-muted-foreground max-w-sm leading-relaxed">{descripcion}</p>
      )}
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  )
}
