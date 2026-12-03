export type TipoConcepto = 'matricula' | 'mensualidad' | 'cuota_especial'
export type NivelAplicable = 'todos' | 'inicial' | 'primaria'
export type EstadoCargo = 'pendiente' | 'parcial' | 'pagado' | 'exonerado'
export type MetodoPago = 'pago_movil' | 'transferencia_ves' | 'efectivo_usd' | 'zelle' | 'punto_venta'
export type EstadoPago = 'pendiente' | 'aprobado' | 'rechazado'

export const ETIQUETAS_METODO_PAGO: Record<MetodoPago, string> = {
  pago_movil: 'Pago Móvil',
  transferencia_ves: 'Transferencia (VES)',
  efectivo_usd: 'Efectivo USD',
  zelle: 'Zelle',
  punto_venta: 'Punto de Venta',
}

export interface TasaBcv {
  id: string
  tasaVesPorUsd: number
  fechaVigencia: string
}

export interface ConceptoCobro {
  id: string
  periodoLectivoId: string
  nombre: string
  tipo: TipoConcepto
  montoUsd: number
  nivelAplicable: NivelAplicable
  estaActivo: boolean
}

export interface CargoEstudiante {
  id: string
  matriculaId: string
  estudianteId: string
  conceptoId: string
  mesReferencia: string | null
  montoUsd: number
  montoPagadoUsd: number
  fechaVencimiento: string | null
  estado: EstadoCargo
  estudianteNombre: string
  estudianteDocumento: string
  conceptoNombre: string
}

export interface PagoReportado {
  id: string
  cargoId: string
  metodoPago: MetodoPago
  banco: string | null
  referencia: string | null
  fechaPago: string
  montoVes: number | null
  tasaBcvAplicada: number | null
  montoEquivalenteUsd: number
  comprobanteUrl: string | null
  estado: EstadoPago
  motivoRechazo: string | null
  numeroRecibo: string | null
  creadoEn: string
  estudianteNombre: string
  conceptoNombre: string
  mesReferencia: string | null
}
