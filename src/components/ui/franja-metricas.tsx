import { Info } from 'lucide-react'

export interface ItemMetrica {
  etiqueta: string
  valor: string | number
  detalle?: string
  ayuda?: string
  destacado?: boolean
}

export interface FranjaMetricasProps {
  metricas: ItemMetrica[]
}

export function FranjaMetricas({ metricas }: FranjaMetricasProps) {
  const columnasClase =
    metricas.length === 2
      ? 'sm:grid-cols-2'
      : metricas.length === 3
        ? 'sm:grid-cols-3'
        : 'sm:grid-cols-2 lg:grid-cols-4'

  return (
    <div
      className={`rounded-2xl border border-border/80 bg-card grid grid-cols-1 ${columnasClase} divide-y sm:divide-y-0 sm:divide-x divide-border/80 shadow-xs`}
    >
      {metricas.map((m, idx) => (
        <div key={idx} className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span>{m.etiqueta}</span>
            {m.ayuda && (
              <span
                title={m.ayuda}
                className="cursor-help text-muted-foreground/60 hover:text-foreground"
              >
                <Info className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
          <p
            className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${
              m.destacado ? 'text-foreground' : 'text-foreground'
            }`}
          >
            {m.valor}
          </p>
          {m.detalle && (
            <p className="mt-1 text-[11px] text-muted-foreground truncate">{m.detalle}</p>
          )}
        </div>
      ))}
    </div>
  )
}
