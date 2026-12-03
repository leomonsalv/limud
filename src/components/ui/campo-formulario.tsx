import type { ReactNode } from 'react'

export interface CampoFormularioProps {
  etiqueta: string
  id?: string
  requerido?: boolean
  ayuda?: string
  error?: string | null
  children: ReactNode
  className?: string
}

export function CampoFormulario({
  etiqueta,
  id,
  requerido,
  ayuda,
  error,
  children,
  className = '',
}: CampoFormularioProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[13px] font-medium text-foreground tracking-tight"
        >
          {etiqueta}
          {requerido && <span className="ml-0.5 text-destructive">*</span>}
        </label>
        {ayuda && <span className="text-[11px] text-muted-foreground">{ayuda}</span>}
      </div>

      {children}

      {error && <p className="text-[11px] font-medium text-destructive">{error}</p>}
    </div>
  )
}
