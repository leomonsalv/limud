import { useState } from 'react'
import { Wallet, Loader2, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { servicioCobranza } from '@/servicios/cobranza'
import { ETIQUETAS_METODO_PAGO, type CargoEstudiante, type MetodoPago } from '@/tipos/cobranza'

interface ModalReportarPagoProps {
  cargo: CargoEstudiante
  tasaBcv: number
  institucionId: string
  representanteId: string
  alCerrar: () => void
  alExito: () => void
}

const METODOS_VES: MetodoPago[] = ['pago_movil', 'transferencia_ves', 'punto_venta']

export function ModalReportarPago({
  cargo,
  tasaBcv,
  institucionId,
  representanteId,
  alCerrar,
  alExito,
}: ModalReportarPagoProps) {
  const saldoUsd = Math.max(0, cargo.montoUsd - cargo.montoPagadoUsd)
  const [metodo, setMetodo] = useState<MetodoPago>('pago_movil')
  const [banco, setBanco] = useState('')
  const [referencia, setReferencia] = useState('')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [montoUsd, setMontoUsd] = useState(saldoUsd.toFixed(2))
  const [comprobante, setComprobante] = useState<File | null>(null)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exito, setExito] = useState<string | null>(null)

  const enVes = METODOS_VES.includes(metodo)
  const usd = Number(montoUsd) || 0
  const ves = usd * tasaBcv

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (usd <= 0) return setError('El monto debe ser mayor a cero.')
    if (usd > saldoUsd + 0.005) {
      return setError(
        `El monto no puede superar el saldo pendiente ($${saldoUsd.toFixed(2)}).`
      )
    }
    if (enVes && !referencia.trim()) {
      return setError('Indica el número de referencia bancaria o pago móvil.')
    }

    setProcesando(true)
    const res = await servicioCobranza.reportarPago({
      institucionId,
      representanteId,
      cargoId: cargo.id,
      metodoPago: metodo,
      banco,
      referencia,
      fechaPago: fecha,
      montoVes: enVes ? Number(ves.toFixed(2)) : undefined,
      tasaBcv: enVes ? tasaBcv : undefined,
      montoUsd: usd,
      comprobante,
    })
    setProcesando(false)
    if (res.exito) {
      setExito(res.mensaje)
      alExito()
      setTimeout(alCerrar, 1400)
    } else {
      setError(res.mensaje)
    }
  }

  return (
    <DialogoBase
      abierto={true}
      alCerrar={alCerrar}
      titulo="Reportar Pago de Arancel"
      descripcion={`${cargo.conceptoNombre}${cargo.mesReferencia ? ` (${cargo.mesReferencia})` : ''} — ${cargo.estudianteNombre}`}
      icono={Wallet}
      tamano="lg"
      pie={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={alCerrar}
            disabled={procesando}
            className="rounded-lg text-xs"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-reportar-pago"
            disabled={procesando}
            size="sm"
            className="rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium"
          >
            {procesando ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Enviando reporte...
              </span>
            ) : (
              'Confirmar reporte de pago'
            )}
          </Button>
        </>
      }
    >
      <form id="form-reportar-pago" onSubmit={handleSubmit} className="space-y-4">
        {error && <BannerAlerta tipo="error" mensaje={error} />}
        {exito && <BannerAlerta tipo="exito" mensaje={exito} />}

        {/* Tarjeta de resumen de tasa y conversión instantánea */}
        <div className="rounded-xl border border-border/80 bg-muted/30 p-4 grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-muted-foreground block text-[11px]">Saldo pendiente</span>
            <span className="font-semibold text-sm text-foreground tabular-nums">
              USD ${saldoUsd.toFixed(2)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-muted-foreground block text-[11px]">Tasa oficial BCV</span>
            <span className="font-semibold text-sm text-foreground tabular-nums">
              Bs. {tasaBcv.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CampoFormulario etiqueta="Método de pago" requerido>
            <SelectEstilizado
              value={metodo}
              onChange={(e) => setMetodo(e.target.value as MetodoPago)}
            >
              {Object.entries(ETIQUETAS_METODO_PAGO).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </SelectEstilizado>
          </CampoFormulario>

          <CampoFormulario etiqueta="Fecha de la transacción" requerido>
            <Input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CampoFormulario
            etiqueta="Monto a abonar (USD)"
            ayuda={enVes ? `≈ Bs. ${ves.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : undefined}
            requerido
          >
            <Input
              type="number"
              step="0.01"
              min="0.01"
              max={saldoUsd + 0.01}
              value={montoUsd}
              onChange={(e) => setMontoUsd(e.target.value)}
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>

          {enVes ? (
            <CampoFormulario etiqueta="Número de referencia" requerido>
              <Input
                placeholder="Últimos dígitos o código de confirmación"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                className="h-9 rounded-lg text-[13px] font-mono"
                required
              />
            </CampoFormulario>
          ) : (
            <CampoFormulario etiqueta="Referencia / Detalle opcional">
              <Input
                placeholder="Identificador del movimiento"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                className="h-9 rounded-lg text-[13px]"
              />
            </CampoFormulario>
          )}
        </div>

        <CampoFormulario etiqueta="Banco emisor / plataforma">
          <Input
            placeholder="Ej. Banesco, Banco de Venezuela, Mercantil, Zelle..."
            value={banco}
            onChange={(e) => setBanco(e.target.value)}
            className="h-9 rounded-lg text-[13px]"
          />
        </CampoFormulario>

        <CampoFormulario
          etiqueta="Comprobante digital"
          ayuda="Captura de pantalla o recibo bancario (JPG, PNG, PDF)"
        >
          <div className="flex items-center gap-2">
            <label className="flex-1 flex items-center justify-center gap-2 h-14 rounded-xl border border-dashed border-border/80 bg-background hover:bg-muted/40 cursor-pointer transition-colors px-4 text-xs text-muted-foreground">
              <UploadCloud className="h-4 w-4 text-primary shrink-0" />
              <span className="truncate">
                {comprobante ? comprobante.name : 'Haz clic para seleccionar o arrastra el archivo'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => setComprobante(e.target.files?.[0] || null)}
              />
            </label>
            {comprobante && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setComprobante(null)}
                className="text-xs h-8 text-destructive"
              >
                Quitar
              </Button>
            )}
          </div>
        </CampoFormulario>
      </form>
    </DialogoBase>
  )
}
