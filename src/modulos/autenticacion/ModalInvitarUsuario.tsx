import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import {
  UserPlus,
  Copy,
  Check,
  Loader2,
} from 'lucide-react'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { ROLES, ETIQUETAS_ROLES, type RolUsuario } from '@/constantes/roles'

interface ModalInvitarUsuarioProps {
  abierto: boolean
  alCerrar: () => void
}

export function ModalInvitarUsuario({ abierto, alCerrar }: ModalInvitarUsuarioProps) {
  const { crearInvitacion, rolActivo } = useAutenticacion()

  const [rol, setRol] = useState<RolUsuario>(ROLES.PROFESOR)
  const [correo, setCorreo] = useState('')
  const [nombres, setNombres] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [tipoDocumento, setTipoDocumento] = useState('V')
  const [numeroDocumento, setNumeroDocumento] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tokenGenerado, setTokenGenerado] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  const esAdminOCoord = rolActivo === ROLES.ADMIN || rolActivo === ROLES.COORDINADOR

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setTokenGenerado(null)

    if (!correo.trim() || !nombres.trim() || !apellidos.trim() || !numeroDocumento.trim()) {
      setError('Por favor completa todos los campos obligatorios.')
      return
    }

    setCargando(true)
    try {
      const res = await crearInvitacion({
        correo: correo.trim(),
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        tipoDocumento,
        numeroDocumento: numeroDocumento.trim(),
        rol,
      })

      if (res.exito) {
        setTokenGenerado(res.token || 'TOKEN_GENERADO')
      } else {
        setError(res.mensaje)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al generar la invitación.')
    } finally {
      setCargando(false)
    }
  }

  const copiarEnlace = () => {
    if (!tokenGenerado) return
    const url = `${window.location.origin}/?invitacion=${tokenGenerado}`
    navigator.clipboard.writeText(url)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  const resetFormulario = () => {
    setTokenGenerado(null)
    setCorreo('')
    setNombres('')
    setApellidos('')
    setNumeroDocumento('')
    setError(null)
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Invitar a la Institución"
      descripcion="Genera un acceso por invitación para miembros del personal, representantes o alumnos."
      icono={UserPlus}
      tamano="lg"
      pie={
        tokenGenerado ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetFormulario}
              className="rounded-lg text-xs"
            >
              Invitar a otra persona
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={alCerrar}
              className="rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90"
            >
              Finalizar
            </Button>
          </>
        ) : (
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
              form="form-invitar-usuario"
              disabled={cargando}
              size="sm"
              className="rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90"
            >
              {cargando ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Generando invitación...
                </span>
              ) : (
                'Crear invitación'
              )}
            </Button>
          </>
        )
      }
    >
      {!esAdminOCoord ? (
        <BannerAlerta
          tipo="error"
          titulo="Permisos insuficientes"
          mensaje="Solo el personal directivo o de coordinación puede generar invitaciones."
        />
      ) : tokenGenerado ? (
        <div className="space-y-4 py-2">
          <BannerAlerta
            tipo="exito"
            titulo="¡Invitación creada exitosamente!"
            mensaje="Comparte el siguiente enlace directo con la persona para que configure su contraseña y active su cuenta."
          />

          <div className="rounded-xl border border-border/80 bg-muted/40 p-4 space-y-2">
            <p className="text-xs font-semibold text-foreground">Enlace de acceso directo:</p>
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={`${window.location.origin}/?invitacion=${tokenGenerado}`}
                className="h-9 rounded-lg font-mono text-xs bg-background"
              />
              <Button
                type="button"
                onClick={copiarEnlace}
                className="h-9 gap-1.5 shrink-0 rounded-lg text-xs"
              >
                {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiado ? 'Copiado' : 'Copiar'}</span>
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Válido durante 7 días. El usuario entrará directamente a establecer su clave.
            </p>
          </div>
        </div>
      ) : (
        <form id="form-invitar-usuario" onSubmit={handleSubmit} className="space-y-4">
          {error && <BannerAlerta tipo="error" mensaje={error} />}

          <CampoFormulario etiqueta="Rol institucional" requerido>
            <SelectEstilizado
              value={rol}
              onChange={(e) => setRol(e.target.value as RolUsuario)}
            >
              <option value={ROLES.PROFESOR}>{ETIQUETAS_ROLES[ROLES.PROFESOR]}</option>
              <option value={ROLES.COORDINADOR}>{ETIQUETAS_ROLES[ROLES.COORDINADOR]}</option>
              <option value={ROLES.REPRESENTANTE}>{ETIQUETAS_ROLES[ROLES.REPRESENTANTE]}</option>
              <option value={ROLES.ESTUDIANTE}>{ETIQUETAS_ROLES[ROLES.ESTUDIANTE]}</option>
              {rolActivo === ROLES.ADMIN && (
                <option value={ROLES.ADMIN}>{ETIQUETAS_ROLES[ROLES.ADMIN]}</option>
              )}
            </SelectEstilizado>
          </CampoFormulario>

          <CampoFormulario etiqueta="Correo electrónico" requerido>
            <Input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="nombre@colegio.edu.ve"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CampoFormulario etiqueta="Nombres" requerido>
              <Input
                value={nombres}
                onChange={(e) => setNombres(e.target.value)}
                placeholder="Ej. Carmen Elena"
                className="h-9 rounded-lg text-[13px]"
                required
              />
            </CampoFormulario>

            <CampoFormulario etiqueta="Apellidos" requerido>
              <Input
                value={apellidos}
                onChange={(e) => setApellidos(e.target.value)}
                placeholder="Ej. Mendoza Morales"
                className="h-9 rounded-lg text-[13px]"
                required
              />
            </CampoFormulario>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <CampoFormulario etiqueta="Tipo Doc." requerido>
              <SelectEstilizado
                value={tipoDocumento}
                onChange={(e) => setTipoDocumento(e.target.value)}
              >
                <option value="V">V - Venezolano</option>
                <option value="E">E - Extranjero</option>
                <option value="P">P - Pasaporte</option>
              </SelectEstilizado>
            </CampoFormulario>

            <div className="col-span-2">
              <CampoFormulario etiqueta="Número de documento" requerido>
                <Input
                  value={numeroDocumento}
                  onChange={(e) => setNumeroDocumento(e.target.value)}
                  placeholder="Ej. 18234567"
                  className="h-9 rounded-lg text-[13px]"
                  required
                />
              </CampoFormulario>
            </div>
          </div>
        </form>
      )}
    </DialogoBase>
  )
}
