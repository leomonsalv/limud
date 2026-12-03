import type { ComponentType, ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'

export interface ItemPestana<T extends string = string> {
  id: T
  label: string
  conteo?: number
  icono?: ComponentType<{ className?: string }>
}

export interface PestanasSubrayadasProps<T extends string = string> {
  pestanas: ItemPestana<T>[]
  activa: T
  alCambiar: (id: T) => void
  extraDerecha?: ReactNode
}

export function PestanasSubrayadas<T extends string = string>({
  pestanas,
  activa,
  alCambiar,
  extraDerecha,
}: PestanasSubrayadasProps<T>) {
  return (
    <div className="border-b border-border flex items-center justify-between gap-4 overflow-x-auto">
      <div className="flex items-center gap-6">
        {pestanas.map((p) => {
          const esActiva = activa === p.id
          const Icono = p.icono
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => alCambiar(p.id)}
              className={`relative pb-3 text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors flex items-center gap-2 ${
                esActiva
                  ? 'text-foreground font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {Icono && <Icono className="h-3.5 w-3.5" />}
              <span>{p.label}</span>
              {typeof p.conteo === 'number' && (
                <Badge
                  variant={esActiva ? 'default' : 'secondary'}
                  className="text-[10px] h-4.5 px-1.5 font-mono"
                >
                  {p.conteo}
                </Badge>
              )}
              {esActiva && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-foreground" />
              )}
            </button>
          )
        })}
      </div>

      {extraDerecha && <div className="shrink-0 pb-2">{extraDerecha}</div>}
    </div>
  )
}
