/**
 * Configuración del cliente base para futuras llamadas a la API escolar
 */

const URL_BASE_API = import.meta.env.VITE_API_URL || '/api'

export class ErrorApi extends Error {
  codigoEstado: number
  detalles?: unknown

  constructor(mensaje: string, codigoEstado: number, detalles?: unknown) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.codigoEstado = codigoEstado
    this.detalles = detalles
  }
}

export const clienteApi = {
  obtener: async <T>(endpoint: string): Promise<T> => {
    const respuesta = await fetch(`${URL_BASE_API}${endpoint}`)
    if (!respuesta.ok) {
      throw new ErrorApi(`Error en petición GET: ${respuesta.statusText}`, respuesta.status)
    }
    return respuesta.json() as Promise<T>
  },

  crear: async <T, B>(endpoint: string, cuerpo: B): Promise<T> => {
    const respuesta = await fetch(`${URL_BASE_API}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
    })
    if (!respuesta.ok) {
      throw new ErrorApi(`Error en petición POST: ${respuesta.statusText}`, respuesta.status)
    }
    return respuesta.json() as Promise<T>
  },
}
