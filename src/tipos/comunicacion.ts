export type AlcanceComunicado = 'toda_escuela' | 'secciones' | 'individual'
export type PrioridadComunicado = 'informativo' | 'importante' | 'urgente'
export type EstadoComunicado = 'procesando' | 'enviado' | 'parcial' | 'error'
export type ModoEnvio = 'real' | 'simulado'
export type EstadoEnvioDestinatario = 'pendiente' | 'enviado' | 'simulado' | 'error'

export interface DestinatarioResuelto {
  representanteId: string
  nombre: string
  correo: string
  estudiantesAsociados: string
}

export interface ComunicadoCorreo {
  id: string
  asunto: string
  cuerpo: string
  prioridad: PrioridadComunicado
  alcance: AlcanceComunicado
  totalDestinatarios: number
  totalEnviados: number
  totalErrores: number
  modoEnvio: ModoEnvio
  estado: EstadoComunicado
  creadoEn: string
}

export interface DestinatarioComunicado {
  id: string
  nombre: string
  correo: string
  estudiantesAsociados: string
  estadoEnvio: EstadoEnvioDestinatario
  detalleError: string | null
}

export interface DatosEnvioComunicado {
  asunto: string
  cuerpo: string
  prioridad: PrioridadComunicado
  alcance: AlcanceComunicado
  seccionesIds: string[]
  representantesIds: string[]
}

export interface ResultadoEnvioComunicado {
  comunicadoId: string
  total: number
  enviados: number
  errores: number
  modo: ModoEnvio
  estado: EstadoComunicado
}

export interface RepresentanteListado {
  id: string
  nombres: string
  apellidos: string
  correo: string
}
