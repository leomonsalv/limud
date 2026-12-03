import type { ComponentType, ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'

export type TipoAlerta = 'error' | 'exito' | 'aviso' | 'info'

export interface BannerAlertaProps {
  tipo?: TipoAlerta
  titulo?: string
  mensaje: ReactNode
  accion?: ReactNode
  className?: string
}

const ESTILOS_ALERTA: Record<
  TipoAlerta,
  { contenedor: string; texto: string; icono: ComponentType<{ className?: string }> }
> = {
  error: {
    contenedor: 'bg-destructive/10 border-destructive/20 text-destructive',
    texto: 'text-destructive',
    icono: AlertCircle,
  },
  exito: {
    contenedor:
      'bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300',
    texto: 'text-emerald-800 dark:text-emerald-300',
    icono: CheckCircle2,
  },
  aviso: {
    contenedor: 'bg-amber-500/10 border-amber-500/20 text-amber-900 dark:text-amber-200',
    texto: 'text-amber-900 dark:text-amber-200',
    icono: AlertTriangle,
  },
  info: {
    contenedor: 'bg-blue-500/10 border-blue-500/20 text-blue-900 dark:text-blue-200',
    texto: 'text-blue-900 dark:text-blue-200',
    icono: Info,
  },
}

export function BannerAlerta({
  tipo = 'info',
  titulo,
  mensaje,
  accion,
  className = '',
}: BannerAlertaProps) {
  const config = ESTILOS_ALERTA[tipo]
  const Icono = config.icono

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs ${config.contenedor} ${className}`}
    >
      <Icono className="h-4 w-4 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0 space-y-0.5">
        {titulo && <p className="font-semibold">{titulo}</p>}
        <div className="leading-relaxed">{mensaje}</div>
      </div>
      {accion && <div className="shrink-0">{accion}</div>}
    </div>
  )
}
