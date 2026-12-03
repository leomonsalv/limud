import { Printer, Receipt } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { ETIQUETAS_METODO_PAGO, type PagoReportado } from '@/tipos/cobranza'

interface ModalReciboPagoProps {
  pago: PagoReportado
  nombreInstitucion: string
  alCerrar: () => void
}

export function ModalReciboPago({ pago, nombreInstitucion, alCerrar }: ModalReciboPagoProps) {
  return (
    <DialogoBase
      abierto={true}
      alCerrar={alCerrar}
      titulo="Recibo Oficial de Pago"
      descripcion={`Recibo emitido para ${pago.estudianteNombre}`}
      icono={Receipt}
      tamano="md"
      imprimible
      pie={
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="gap-1.5 text-xs rounded-lg"
          >
            <Printer className="h-3.5 w-3.5" /> Imprimir
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={alCerrar}
            className="text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
          >
            Cerrar
          </Button>
        </div>
      }
    >
      <div className="space-y-4 text-sm print:p-4">
        <div className="text-center border-b border-border/80 pb-3 space-y-1">
          <h2 className="font-bold text-base uppercase tracking-tight text-foreground">
            {nombreInstitucion}
          </h2>
          <p className="text-[11px] text-muted-foreground uppercase tracking-widest font-medium">
            Recibo de Cobranza Escolar
          </p>
          <p className="font-mono font-bold text-primary text-sm">{pago.numeroRecibo}</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
          <dt className="text-muted-foreground">Estudiante</dt>
          <dd className="font-semibold text-right text-foreground">{pago.estudianteNombre}</dd>

          <dt className="text-muted-foreground">Concepto</dt>
          <dd className="font-medium text-right text-foreground">
            {pago.conceptoNombre}
            {pago.mesReferencia ? ` (${pago.mesReferencia})` : ''}
          </dd>

          <dt className="text-muted-foreground">Fecha del pago</dt>
          <dd className="font-medium text-right text-foreground">{pago.fechaPago}</dd>

          <dt className="text-muted-foreground">Método</dt>
          <dd className="font-medium text-right text-foreground">
            {ETIQUETAS_METODO_PAGO[pago.metodoPago]}
          </dd>

          {pago.banco && (
            <>
              <dt className="text-muted-foreground">Banco</dt>
              <dd className="font-medium text-right text-foreground">{pago.banco}</dd>
            </>
          )}

          {pago.referencia && (
            <>
              <dt className="text-muted-foreground">Referencia</dt>
              <dd className="font-mono text-right text-foreground">{pago.referencia}</dd>
            </>
          )}

          {pago.montoVes !== null && (
            <>
              <dt className="text-muted-foreground">Monto en Bs.</dt>
              <dd className="font-mono text-right text-foreground">
                Bs.{' '}
                {pago.montoVes.toLocaleString('es-VE', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </dd>
              <dt className="text-muted-foreground">Tasa BCV aplicada</dt>
              <dd className="font-mono text-right text-foreground">
                Bs. {pago.tasaBcvAplicada?.toFixed(2)}
              </dd>
            </>
          )}
        </dl>

        <div className="rounded-xl bg-primary/5 border border-primary/20 p-3.5 flex justify-between items-center">
          <span className="text-xs font-semibold text-foreground">Total abonado</span>
          <span className="text-lg font-bold tabular-nums text-foreground">
            USD ${pago.montoEquivalenteUsd.toFixed(2)}
          </span>
        </div>

        <p className="text-[11px] text-center text-muted-foreground pt-1">
          Pago conciliado por la administración escolar. Documento generado por Limud.
        </p>
      </div>
    </DialogoBase>
  )
}
