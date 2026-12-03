import type { ComponentType, ReactNode } from 'react'

export interface EncabezadoModuloProps {
  titulo: string
  subtitulo?: string
  icono?: ComponentType<{ className?: string }>
  insignia?: ReactNode
  acciones?: ReactNode
}

export function EncabezadoModulo({
  titulo,
  subtitulo,
  icono: Icono,
  insignia,
  acciones,
}: EncabezadoModuloProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-1">
      <div className="flex items-start gap-3 min-w-0">
        {Icono && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background shadow-xs">
            <Icono className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              {titulo}
            </h1>
            {insignia}
          </div>
          {subtitulo && (
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 leading-relaxed">
              {subtitulo}
            </p>
          )}
        </div>
      </div>

      {acciones && <div className="flex items-center gap-2 shrink-0">{acciones}</div>}
    </div>
  )
}
