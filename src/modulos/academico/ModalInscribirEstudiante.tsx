import { useState } from 'react'
import { UserPlus, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { servicioAcademico } from '@/servicios/academico'
import type { Seccion, TipoDocumentoEstudiante, Genero, CondicionMatricula } from '@/tipos/academico'

interface ModalInscribirEstudianteProps {
  seccion: Seccion
  abierto: boolean
  alCerrar: () => void
  alInscribirExitoso: () => void
}

export function ModalInscribirEstudiante({
  seccion,
  abierto,
  alCerrar,
  alInscribirExitoso,
}: ModalInscribirEstudianteProps) {
  const [nombres, setNombres] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [tipoDocumento, setTipoDocumento] = useState<TipoDocumentoEstudiante>('V')
  const [numeroDocumento, setNumeroDocumento] = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')
  const [genero, setGenero] = useState<Genero>('M')
  const [condicion, setCondicion] = useState<CondicionMatricula>('regular')
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exito, setExito] = useState<string | null>(null)

  const limpiarFormulario = () => {
    setNombres('')
    setApellidos('')
    setNumeroDocumento('')
    setFechaNacimiento('')
    setError(null)
    setExito(null)
  }

  const handleCerrar = () => {
    limpiarFormulario()
    alCerrar()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setExito(null)

    if (!nombres.trim() || !apellidos.trim() || !numeroDocumento.trim() || !fechaNacimiento) {
      setError('Por favor completa todos los campos requeridos.')
      return
    }

    setProcesando(true)
    try {
      const res = await servicioAcademico.matricularEstudiante({
        seccionId: seccion.id,
        nombres,
        apellidos,
        tipoDocumento,
        numeroDocumento: `${tipoDocumento}-${numeroDocumento.trim()}`,
        fechaNacimiento,
        genero,
        condicion,
      })

      if (res.exito) {
        setExito(res.mensaje)
        alInscribirExitoso()
        setTimeout(() => {
          handleCerrar()
        }, 1400)
      } else {
        setError(res.mensaje)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al inscribir estudiante.')
    } finally {
      setProcesando(false)
    }
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={handleCerrar}
      titulo="Inscribir Estudiante"
      descripcion={`${seccion.grado?.nombre || 'Grado'} — Sección "${seccion.letra}" (Turno ${seccion.turno})`}
      icono={UserPlus}
      tamano="lg"
      pie={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCerrar}
            disabled={procesando}
            className="rounded-lg text-xs"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-inscribir-estudiante"
            disabled={procesando}
            size="sm"
            className="rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium"
          >
            {procesando ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Matriculando estudiante...
              </span>
            ) : (
              'Confirmar inscripción'
            )}
          </Button>
        </>
      }
    >
      <form id="form-inscribir-estudiante" onSubmit={handleSubmit} className="space-y-4">
        {error && <BannerAlerta tipo="error" mensaje={error} />}
        {exito && <BannerAlerta tipo="exito" mensaje={exito} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CampoFormulario etiqueta="Nombres del estudiante" requerido>
            <Input
              value={nombres}
              onChange={(e) => setNombres(e.target.value)}
              placeholder="Ej. Santiago David"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>

          <CampoFormulario etiqueta="Apellidos del estudiante" requerido>
            <Input
              value={apellidos}
              onChange={(e) => setApellidos(e.target.value)}
              placeholder="Ej. Rodríguez Mendoza"
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <CampoFormulario etiqueta="Tipo doc." requerido>
            <SelectEstilizado
              value={tipoDocumento}
              onChange={(e) => setTipoDocumento(e.target.value as TipoDocumentoEstudiante)}
            >
              <option value="V">V - Venezolano</option>
              <option value="E">E - Extranjero</option>
              <option value="CE">CE - Cédula Escolar</option>
            </SelectEstilizado>
          </CampoFormulario>

          <div className="col-span-2">
            <CampoFormulario etiqueta="Número de documento / Cédula escolar" requerido>
              <Input
                value={numeroDocumento}
                onChange={(e) => setNumeroDocumento(e.target.value)}
                placeholder="Ej. 11523456"
                className="h-9 rounded-lg text-[13px] font-mono"
                required
              />
            </CampoFormulario>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <CampoFormulario etiqueta="Fecha de nacimiento" requerido>
            <Input
              type="date"
              value={fechaNacimiento}
              onChange={(e) => setFechaNacimiento(e.target.value)}
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>

          <CampoFormulario etiqueta="Sexo / Género" requerido>
            <SelectEstilizado
              value={genero}
              onChange={(e) => setGenero(e.target.value as Genero)}
            >
              <option value="M">Masculino (M)</option>
              <option value="F">Femenino (F)</option>
            </SelectEstilizado>
          </CampoFormulario>

          <CampoFormulario etiqueta="Condición" requerido>
            <SelectEstilizado
              value={condicion}
              onChange={(e) => setCondicion(e.target.value as CondicionMatricula)}
            >
              <option value="regular">Regular</option>
              <option value="repitiente">Repitiente</option>
              <option value="materia_pendiente">Materia Pendiente</option>
              <option value="traslado">Traslado</option>
            </SelectEstilizado>
          </CampoFormulario>
        </div>
      </form>
    </DialogoBase>
  )
}
