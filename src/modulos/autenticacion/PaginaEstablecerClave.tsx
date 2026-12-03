import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
  Sun,
  Moon,
  ArrowLeft,
} from 'lucide-react'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { useTema } from '@/hooks/useTema'
import { supabase } from '@/servicios/supabase'
import { ETIQUETAS_ROLES, type RolUsuario } from '@/constantes/roles'

interface PaginaEstablecerClaveProps {
  tokenInicial?: string
  alVolverAlLogin: () => void
  alExito: () => void
}

export function PaginaEstablecerClave({
  tokenInicial = '',
  alVolverAlLogin,
  alExito,
}: PaginaEstablecerClaveProps) {
  const { completarInvitacion, iniciarSesion } = useAutenticacion()
  const { tema, cambiarTema } = useTema()

  const [token, setToken] = useState(tokenInicial)
  const [detallesInvitacion, setDetallesInvitacion] = useState<{
    valido: boolean
    correo?: string
    nombres?: string
    apellidos?: string
    rol?: RolUsuario
    mensaje?: string
  } | null>(null)

  const [verificando, setVerificando] = useState(() => Boolean(tokenInicial))
  const [contrasena, setContrasena] = useState('')
  const [confirmarContrasena, setConfirmarContrasena] = useState('')
  const [mostrarContrasena, setMostrarContrasena] = useState(false)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [completado, setCompletado] = useState(false)

  // Ejecutar verificación automática si vino tokenInicial por URL
  useEffect(() => {
    let cancelado = false
    if (!tokenInicial?.trim()) return

    const verificarTokenInicial = async () => {
      try {
        const { data, error: errRpc } = await supabase.rpc('verificar_token_invitacion', {
          p_token: tokenInicial.trim(),
        })

        if (cancelado) return

        if (errRpc) {
          setError(errRpc.message)
          setDetallesInvitacion(null)
        } else {
          const res = data as {
            valido: boolean
            correo?: string
            nombres?: string
            apellidos?: string
            rol?: RolUsuario
            mensaje?: string
          }
          setDetallesInvitacion(res)
          if (!res.valido) {
            setError(res.mensaje || 'Enlace de invitación no válido o expirado.')
          }
        }
      } catch (err) {
        if (!cancelado) {
          setError(err instanceof Error ? err.message : 'Error al verificar enlace.')
        }
      } finally {
        if (!cancelado) {
          setVerificando(false)
        }
      }
    }

    void verificarTokenInicial()

    return () => {
      cancelado = true
    }
  }, [tokenInicial])

  const verificarToken = async (tkn: string) => {
    if (!tkn.trim()) return
    setVerificando(true)
    setError(null)
    try {
      const { data, error: errRpc } = await supabase.rpc('verificar_token_invitacion', {
        p_token: tkn.trim(),
      })

      if (errRpc) {
        setError(errRpc.message)
        setDetallesInvitacion(null)
      } else {
        const res = data as {
          valido: boolean
          correo?: string
          nombres?: string
          apellidos?: string
          rol?: RolUsuario
          mensaje?: string
        }
        setDetallesInvitacion(res)
        if (!res.valido) {
          setError(res.mensaje || 'Código de invitación no válido o expirado.')
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al verificar código.')
    } finally {
      setVerificando(false)
    }
  }

  const handleActivarCuenta = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!token.trim()) {
      setError('Debes ingresar tu código o enlace de invitación.')
      return
    }

    if (contrasena.length < 6) {
      setError('La contraseña debe contener al menos 6 caracteres.')
      return
    }

    if (contrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setProcesando(true)
    try {
      const res = await completarInvitacion(token.trim(), contrasena)
      if (res.exito) {
        setCompletado(true)
        if (res.correo) {
          await iniciarSesion({
            correoElectronico: res.correo,
            contrasena,
          })
          alExito()
        }
      } else {
        setError(res.mensaje)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al activar tu cuenta.')
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-muted/30 p-4 sm:p-6">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => cambiarTema(tema === 'oscuro' ? 'claro' : 'oscuro')}
          aria-label="Alternar tema"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
        >
          {tema === 'oscuro' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>

      <div className="w-full max-w-[420px] space-y-4">
        <div className="rounded-2xl border border-border/80 bg-muted/50 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.12)] overflow-hidden">
          <div className="rounded-b-2xl border-b border-border/80 bg-card px-7 py-8 sm:px-8">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-foreground text-background shadow-xs">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h1 className="text-[19px] font-semibold tracking-tight text-foreground">
                Activar cuenta en Limud
              </h1>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Define tu contraseña institucional para ingresar por primera vez
              </p>
            </div>

            {completado ? (
              <div className="py-6 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  ¡Cuenta activada con éxito!
                </h3>
                <p className="text-xs text-muted-foreground">
                  Ingresando al sistema escolar...
                </p>
              </div>
            ) : (
              <form onSubmit={handleActivarCuenta} className="space-y-4">
                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{error}</span>
                  </div>
                )}

                {!tokenInicial && (
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-medium text-foreground">
                      Código de invitación
                    </label>
                    <div className="flex gap-2">
                      <Input
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        placeholder="Pega el código de tu correo"
                        className="h-9 rounded-lg text-[13px]"
                        required
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => verificarToken(token)}
                        disabled={verificando || !token.trim()}
                        className="h-9 shrink-0 text-xs rounded-lg"
                      >
                        {verificando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Verificar'}
                      </Button>
                    </div>
                  </div>
                )}

                {detallesInvitacion?.valido && (
                  <div className="rounded-xl border border-border/80 bg-muted/40 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Perfil asignado:</span>
                      <Badge variant="secondary" className="font-semibold text-[11px] capitalize">
                        {detallesInvitacion.rol ? ETIQUETAS_ROLES[detallesInvitacion.rol] : 'Usuario'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-foreground font-medium truncate">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{detallesInvitacion.correo}</span>
                    </div>
                    {detallesInvitacion.nombres && (
                      <p className="text-muted-foreground text-[11px]">
                        Titular: {detallesInvitacion.nombres} {detallesInvitacion.apellidos}
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-foreground">
                    Nueva contraseña
                  </label>
                  <div className="relative">
                    <Input
                      type={mostrarContrasena ? 'text' : 'password'}
                      value={contrasena}
                      onChange={(e) => setContrasena(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="h-9 rounded-lg pr-9 text-[13px]"
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarContrasena(!mostrarContrasena)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={mostrarContrasena ? 'Ocultar' : 'Ver'}
                    >
                      {mostrarContrasena ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-foreground">
                    Confirmar contraseña
                  </label>
                  <Input
                    type={mostrarContrasena ? 'text' : 'password'}
                    value={confirmarContrasena}
                    onChange={(e) => setConfirmarContrasena(e.target.value)}
                    placeholder="Repite tu contraseña"
                    className="h-9 rounded-lg text-[13px]"
                    required
                    autoComplete="new-password"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={procesando || (Boolean(tokenInicial) && !detallesInvitacion?.valido)}
                  className="mt-1 h-9 w-full rounded-lg bg-foreground text-background hover:bg-foreground/90 text-[13px] font-medium shadow-xs"
                >
                  {procesando ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Activando...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      Activar y entrar
                      <span aria-hidden="true" className="text-[10px] opacity-80">
                        ▸
                      </span>
                    </span>
                  )}
                </Button>
              </form>
            )}
          </div>

          <div className="px-6 py-3.5 text-center text-xs text-muted-foreground">
            <button
              onClick={alVolverAlLogin}
              className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
            >
              <ArrowLeft className="h-3 w-3" /> Volver al inicio de sesión
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 border-t border-border/60 px-6 py-3 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground/80" />
            <span>Protegido por Limud · Control de Estudios</span>
          </div>
        </div>
      </div>
    </div>
  )
}
