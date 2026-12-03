import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  GraduationCap,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { useTema } from '@/hooks/useTema'
import { ModalConfigurarPrimerAdmin } from './ModalConfigurarPrimerAdmin'

export function PaginaInicioSesion() {
  const { iniciarSesion, hayAdminRegistrado } = useAutenticacion()
  const { tema, cambiarTema } = useTema()

  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mostrarContrasena, setMostrarContrasena] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [modalAdminAbierto, setModalAdminAbierto] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!correo.trim() || !contrasena) {
      setError('Por favor ingresa tu correo y contraseña.')
      return
    }

    setCargando(true)
    try {
      const res = await iniciarSesion({
        correoElectronico: correo.trim(),
        contrasena,
      })

      if (!res.exito) {
        setError(res.error || 'Credenciales inválidas.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar el ingreso.')
    } finally {
      setCargando(false)
    }
  }

  const handleAdminCreado = async (correoAdmin: string, contrasenaAdmin: string) => {
    setModalAdminAbierto(false)
    setCorreo(correoAdmin)
    setContrasena(contrasenaAdmin)
    await iniciarSesion({
      correoElectronico: correoAdmin,
      contrasena: contrasenaAdmin,
    })
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-muted/30 p-4 sm:p-6">
      {/* Selector discreto de tema en la esquina superior derecha */}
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

      <div className="w-full max-w-[400px] space-y-4">
        {/* Banner de configuración inicial si aún no hay administrador */}
        {!hayAdminRegistrado && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                  Configuración inicial requerida
                </p>
                <p className="text-[11px] text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
                  Crea el primer administrador institucional para habilitar el acceso al colegio.
                </p>
              </div>
            </div>
            <Button
              onClick={() => setModalAdminAbierto(true)}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs h-8 rounded-lg"
            >
              Configurar Administrador Principal
            </Button>
          </div>
        )}

        {/* Contenedor exterior estilo Clerk */}
        <div className="rounded-2xl border border-border/80 bg-muted/50 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.12)] overflow-hidden">
          {/* Tarjeta principal */}
          <div className="rounded-b-2xl border-b border-border/80 bg-card px-7 py-8 sm:px-8">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-foreground text-background shadow-xs">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h1 className="text-[19px] font-semibold tracking-tight text-foreground">
                Iniciar sesión en Limud
              </h1>
              <p className="mt-1 text-[13px] text-muted-foreground">
                ¡Bienvenido de nuevo! Inicia sesión para continuar
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="login-correo"
                  className="block text-[13px] font-medium text-foreground"
                >
                  Correo electrónico
                </label>
                <Input
                  id="login-correo"
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="Ingresa tu correo electrónico"
                  className="h-9 rounded-lg text-[13px]"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-contrasena"
                  className="block text-[13px] font-medium text-foreground"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Input
                    id="login-contrasena"
                    type={mostrarContrasena ? 'text' : 'password'}
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    placeholder="Ingresa tu contraseña"
                    className="h-9 rounded-lg pr-9 text-[13px]"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarContrasena(!mostrarContrasena)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {mostrarContrasena ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={cargando}
                className="mt-1 h-9 w-full rounded-lg bg-foreground text-background hover:bg-foreground/90 text-[13px] font-medium shadow-xs"
              >
                {cargando ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Verificando...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    Continuar
                    <span aria-hidden="true" className="text-[10px] opacity-80">
                      ▸
                    </span>
                  </span>
                )}
              </Button>
            </form>
          </div>

          {/* Pie de tarjeta estilo Clerk */}
          <div className="px-6 py-3.5 text-center text-xs text-muted-foreground">
            <span>¿Nuevo en la institución? </span>
            <span className="font-medium text-foreground">
              Accede desde el enlace de tu correo de invitación
            </span>
          </div>

          <div className="flex items-center justify-center gap-1.5 border-t border-border/60 px-6 py-3 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground/80" />
            <span>Protegido por Limud · Control de Estudios</span>
          </div>
        </div>
      </div>

      <ModalConfigurarPrimerAdmin
        abierto={modalAdminAbierto}
        alCerrar={() => setModalAdminAbierto(false)}
        alCompletar={handleAdminCreado}
      />
    </div>
  )
}
