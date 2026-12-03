import { useState } from 'react'
import { BookOpen, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { servicioAsistencia } from '@/servicios/asistencia'
import { ETIQUETAS_LIBRO_VIDA, type CategoriaLibroVida } from '@/tipos/asistencia'

interface ModalNuevoRegistroLibroVidaProps {
  institucionId: string
  periodoLectivoId: string
  matriculaId: string
  estudianteId: string
  nombreEstudiante: string
  creadoPor: string
  alCerrar: () => void
  alGuardar: () => void
}

export function ModalNuevoRegistroLibroVida({
  institucionId,
  periodoLectivoId,
  matriculaId,
  estudianteId,
  nombreEstudiante,
  creadoPor,
  alCerrar,
  alGuardar,
}: ModalNuevoRegistroLibroVidaProps) {
  const [categoria, setCategoria] = useState<CategoriaLibroVida>('observacion_pedagogica')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [acuerdos, setAcuerdos] = useState('')
  const [visible, setVisible] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!titulo.trim() || !descripcion.trim()) {
      return setError('El título y la descripción son obligatorios.')
    }
    setProcesando(true)
    const res = await servicioAsistencia.crearRegistroLibroVida({
      institucionId,
      periodoLectivoId,
      matriculaId,
      estudianteId,
      creadoPor,
      fecha,
      categoria,
      titulo,
      descripcion,
      acuerdos,
      visibleRepresentante: visible,
    })
    setProcesando(false)
    if (res.exito) {
      alGuardar()
      alCerrar()
    } else {
      setError(res.mensaje)
    }
  }

  return (
    <DialogoBase
      abierto={true}
      alCerrar={alCerrar}
      titulo="Nuevo Registro — Libro de Vida"
      descripcion={`Registro conductual o pedagógico para: ${nombreEstudiante}`}
      icono={BookOpen}
      tamano="lg"
      pie={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={alCerrar}
            disabled={procesando}
            className="h-8 rounded-lg text-xs"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-libro-vida"
            disabled={procesando}
            size="sm"
            className="h-8 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium"
          >
            {procesando ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Guardando registro...
              </span>
            ) : (
              'Guardar registro'
            )}
          </Button>
        </>
      }
    >
      <form id="form-libro-vida" onSubmit={handleSubmit} className="space-y-4">
        {error && <BannerAlerta tipo="error" mensaje={error} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CampoFormulario etiqueta="Categoría de incidencia" requerido>
            <SelectEstilizado
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as CategoriaLibroVida)}
              aria-label="Categoría del registro"
            >
              {(Object.keys(ETIQUETAS_LIBRO_VIDA) as CategoriaLibroVida[]).map((c) => (
                <option key={c} value={c}>
                  {ETIQUETAS_LIBRO_VIDA[c].titulo}
                </option>
              ))}
            </SelectEstilizado>
          </CampoFormulario>

          <CampoFormulario etiqueta="Fecha del hecho" requerido>
            <Input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="h-9 rounded-lg text-[13px]"
              required
            />
          </CampoFormulario>
        </div>

        <CampoFormulario etiqueta="Título del registro" requerido>
          <Input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej. Felicitación por liderazgo en el proyecto de ciencias"
            className="h-9 rounded-lg text-[13px]"
            required
          />
        </CampoFormulario>

        <CampoFormulario etiqueta="Descripción de lo acontecido" requerido>
          <TextareaEstilizado
            rows={3}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Detalles de la conducta, hecho observado, participación o situación presentada..."
            required
          />
        </CampoFormulario>

        <CampoFormulario
          etiqueta="Acuerdos / Compromisos"
          ayuda="Opcional. Compromisos asumidos con el alumno o representante"
        >
          <TextareaEstilizado
            rows={2}
            value={acuerdos}
            onChange={(e) => setAcuerdos(e.target.value)}
            placeholder="Pautas acordadas, plan de seguimiento o compromisos formativos..."
          />
        </CampoFormulario>

        <label className="flex items-center gap-2 cursor-pointer pt-1 text-xs text-foreground">
          <input
            type="checkbox"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            className="rounded border-border"
          />
          <span className="font-medium">Visible en el portal del representante y estudiante</span>
        </label>
      </form>
    </DialogoBase>
  )
}
