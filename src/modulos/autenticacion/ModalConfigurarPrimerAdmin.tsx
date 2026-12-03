import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { ShieldCheck, Loader2 } from 'lucide-react'
import { useAutenticacion } from '@/hooks/useAutenticacion'

interface ModalConfigurarPrimerAdminProps {
  abierto: boolean
  alCerrar: () => void
  alCompletar: (correo: string, contrasena: string) => void
}

export function ModalConfigurarPrimerAdmin({
  abierto,
  alCerrar,
  alCompletar,
}: ModalConfigurarPrimerAdminProps) {
  const { crearPrimerAdmin } = useAutenticacion()

  const [nombres, setNombres] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [documento, setDocumento] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [confirmarContrasena, setConfirmarContrasena] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!nombres.trim() || !apellidos.trim() || !documento.trim() || !correo.trim() || !contrasena) {
      setError('Por favor completa todos los campos requeridos.')
      return
    }

    if (contrasena.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    if (contrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setCargando(true)
    try {
      const res = await crearPrimerAdmin({
        correo: correo.trim(),
        contrasena,
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        documento: documento.trim(),
      })

      if (res.exito) {
        alCompletar(correo.trim(), contrasena)
      } else {
        setError(res.mensaje)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar el administrador inicial.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Configuración del Administrador Principal"
      descripcion="Crea la cuenta de máxima autoridad para iniciar la gestión escolar de la institución."
      icono={ShieldCheck}
      tamano="lg"
      pie={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={alCerrar}
            disabled={cargando}
            className="rounded-lg text-xs"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-primer-admin"
            disabled={cargando}
            size="sm"
            className="rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90"
          >
            {cargando ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Registrando administrador...
              </span>
            ) : (
              'Crear Administrador Inicial'
            )}
          </Button>
        </>
      }
    >
      <form id="form-primer-admin" onSubmit={handleSubmit} className="space-y-4">
        {error && <BannerAlerta tipo="error" mensaje={error} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CampoFormulario etiqueta="Nombres" requerido>
            <Input
              value={nombres}
              onChange={(e) => setNombres(e.target.value)}
              placeholder="Ej. Leonardo"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>

          <CampoFormulario etiqueta="Apellidos" requerido>
            <Input
              value={apellidos}
              onChange={(e) => setApellidos(e.target.value)}
              placeholder="Ej. Monsalve"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CampoFormulario etiqueta="Cédula de Identidad" requerido>
            <Input
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              placeholder="Ej. V-12345678"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>

          <CampoFormulario etiqueta="Correo Electrónico" requerido>
            <Input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="admin@colegio.edu.ve"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CampoFormulario etiqueta="Contraseña" ayuda="Mínimo 6 caracteres" requerido>
            <Input
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="••••••••"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>

          <CampoFormulario etiqueta="Confirmar Contraseña" requerido>
            <Input
              type="password"
              value={confirmarContrasena}
              onChange={(e) => setConfirmarContrasena(e.target.value)}
              placeholder="••••••••"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>
        </div>
      </form>
    </DialogoBase>
  )
}
