import { useState, useEffect } from 'react'
import { Loader2, CheckCircle2, AlertCircle, MailCheck, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { servicioComunicacion } from '@/servicios/comunicacion'
import type { ComunicadoCorreo, DestinatarioComunicado } from '@/tipos/comunicacion'

interface ModalDetalleComunicadoProps {
  comunicado: ComunicadoCorreo
  alCerrar: () => void
}

export function ModalDetalleComunicado({ comunicado, alCerrar }: ModalDetalleComunicadoProps) {
  const [destinatarios, setDestinatarios] = useState<DestinatarioComunicado[] | null>(null)

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const datos = await servicioComunicacion.obtenerDestinatarios(comunicado.id)
        if (activo) setDestinatarios(datos)
      } catch (err) {
        console.error('Error al cargar destinatarios:', err)
        if (activo) setDestinatarios([])
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [comunicado.id])

  return (
    <DialogoBase
      abierto={true}
      alCerrar={alCerrar}
      titulo={comunicado.asunto}
      descripcion={`${new Date(comunicado.creadoEn).toLocaleString('es-VE')} · Prioridad ${comunicado.prioridad}`}
      icono={Mail}
      tamano="xl"
      pie={
        <Button
          type="button"
          size="sm"
          onClick={alCerrar}
          className="h-8 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium"
        >
          Cerrar
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-border/80 bg-muted/20 p-4 text-xs sm:text-sm whitespace-pre-wrap text-foreground leading-relaxed">
          {comunicado.cuerpo}
        </div>

        {destinatarios === null ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : destinatarios.length > 0 ? (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-foreground">
              Destinatarios ({destinatarios.length})
            </h3>
            <div className="rounded-xl border border-border/80 divide-y divide-border/80 max-h-60 overflow-y-auto">
              {destinatarios.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{d.nombre}</p>
                    <p className="text-muted-foreground truncate text-[11px]">
                      {d.correo}
                      {d.estudiantesAsociados ? ` · ${d.estudiantesAsociados}` : ''}
                    </p>
                    {d.detalleError && <p className="text-destructive text-[11px] truncate">{d.detalleError}</p>}
                  </div>
                  {d.estadoEnvio === 'enviado' ? (
                    <Badge variant="outline" className="gap-1 text-emerald-700 border-emerald-500/40 bg-emerald-500/10 dark:text-emerald-300 text-[10px]">
                      <CheckCircle2 className="h-3 w-3" /> Enviado
                    </Badge>
                  ) : d.estadoEnvio === 'simulado' ? (
                    <Badge variant="outline" className="gap-1 text-amber-700 border-amber-500/40 bg-amber-500/10 dark:text-amber-300 text-[10px]">
                      <MailCheck className="h-3 w-3" /> Simulado
                    </Badge>
                  ) : d.estadoEnvio === 'error' ? (
                    <Badge variant="outline" className="gap-1 text-destructive border-destructive/40 bg-destructive/10 text-[10px]">
                      <AlertCircle className="h-3 w-3" /> Error
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px]">Pendiente</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            La lista de destinatarios solo está disponible para el personal.
          </p>
        )}
      </div>
    </DialogoBase>
  )
}
