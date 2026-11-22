/**
 * Validadores comunes de formularios escolares
 */

export const esCorreoValido = (correo: string): boolean => {
  const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return patron.test(correo)
}

export const esDniValido = (dni: string): boolean => {
  // Validación de documento de identidad numérico de 8 a 10 dígitos
  const patron = /^[0-9]{8,10}$/
  return patron.test(dni.trim())
}

export const esTelefonoValido = (telefono: string): boolean => {
  const patron = /^[+0-9\s-]{7,15}$/
  return patron.test(telefono.trim())
}
