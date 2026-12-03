import { useState, useEffect } from 'react'
import { PlusCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { servicioEvaluacion } from '@/servicios/evaluacion'
import type { AreaAprendizaje, MomentoPedagogico } from '@/tipos/evaluacion'
import type { Seccion } from '@/tipos/academico'

interface ModalNuevoIndicadorProps {
  seccion: Seccion
  momento: MomentoPedagogico
  abierto: boolean
  alCerrar: () => void
  alCrearExitoso: () => void
}

export function ModalNuevoIndicador({
  seccion,
  momento,
  abierto,
  alCerrar,
  alCrearExitoso,
}: ModalNuevoIndicadorProps) {
  const [areas, setAreas] = useState<AreaAprendizaje[]>([])
  const [areaId, setAreaId] = useState('')
  const [tituloProyecto, setTituloProyecto] = useState('')
  const [competencia, setCompetencia] = useState('')
  const [indicador, setIndicador] = useState('')
  const [cargandoAreas, setCargandoAreas] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exito, setExito] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    if (!abierto) return

    const cargarAreas = async () => {
      try {
        const nivel = seccion.grado?.nivel || 'primaria'
        const lista = await servicioEvaluacion.obtenerAreas(nivel)
        if (activo) {
          setAreas(lista)
          if (lista.length > 0) {
            setAreaId(lista[0].id)
          }
          setCargandoAreas(false)
        }
      } catch (err) {
        console.error('Error al cargar áreas de aprendizaje:', err)
        if (activo) {
          setCargandoAreas(false)
        }
      }
    }

    void cargarAreas()

    return () => {
      activo = false
    }
  }, [abierto, seccion.grado?.nivel])

  const limpiarFormulario = () => {
    setTituloProyecto('')
    setCompetencia('')
    setIndicador('')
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

    if (!areaId || !indicador.trim()) {
      setError('Por favor selecciona el área de aprendizaje e ingresa el indicador.')
      return
    }

    setProcesando(true)
    try {
      const res = await servicioEvaluacion.crearPlan({
        seccionId: seccion.id,
        momentoId: momento.id,
        areaAprendizajeId: areaId,
        tituloProyecto: tituloProyecto.trim() || undefined,
        competencia: competencia.trim() || 'Competencia general del grado',
        indicador: indicador.trim(),
      })

      if (res.exito) {
        setExito(res.mensaje)
        alCrearExitoso()
        setTimeout(() => {
          handleCerrar()
        }, 1300)
      } else {
        setError(res.mensaje)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar el plan de evaluación.')
    } finally {
      setProcesando(false)
    }
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={handleCerrar}
      titulo="Nuevo Indicador de Evaluación"
      descripcion={`Momento ${momento.numero} (${momento.nombre}) — ${seccion.grado?.nombre} "${seccion.letra}"`}
      icono={PlusCircle}
      tamano="lg"
      pie={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCerrar}
            disabled={procesando}
            className="h-8 rounded-lg text-xs"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-nuevo-indicador"
            disabled={procesando || cargandoAreas}
            size="sm"
            className="h-8 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium"
          >
            {procesando ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Guardando indicador...
              </span>
            ) : (
              'Guardar indicador en la sábana'
            )}
          </Button>
        </>
      }
    >
      <form id="form-nuevo-indicador" onSubmit={handleSubmit} className="space-y-4">
        {error && <BannerAlerta tipo="error" mensaje={error} />}
        {exito && <BannerAlerta tipo="exito" mensaje={exito} />}

        <CampoFormulario etiqueta="Área de Aprendizaje MPPE" requerido>
          {cargandoAreas ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Cargando áreas de aprendizaje oficiales...</span>
            </div>
          ) : (
            <SelectEstilizado
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              required
            >
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </SelectEstilizado>
          )}
        </CampoFormulario>

        <CampoFormulario
          etiqueta="Proyecto de Aprendizaje (P.A.)"
          ayuda="Opcional. Nombre del proyecto integrador del momento"
        >
          <Input
            value={tituloProyecto}
            onChange={(e) => setTituloProyecto(e.target.value)}
            placeholder="Ej. Conociendo los animales de nuestra región venezolana"
            className="h-9 rounded-lg text-[13px]"
          />
        </CampoFormulario>

        <CampoFormulario
          etiqueta="Competencia general esperada"
          ayuda="Opcional. Habilidad curricular que engloba el aprendizaje"
        >
          <TextareaEstilizado
            value={competencia}
            onChange={(e) => setCompetencia(e.target.value)}
            placeholder="Describe la competencia curricular del grado..."
            rows={2}
          />
        </CampoFormulario>

        <CampoFormulario
          etiqueta="Indicador de Logro / Desempeño"
          ayuda="Aparecerá en la cabecera de la sábana para asignar la escala cualitativa"
          requerido
        >
          <TextareaEstilizado
            value={indicador}
            onChange={(e) => setIndicador(e.target.value)}
            placeholder="Ej. Reconoce los números naturales hasta de 6 cifras y los escribe correctamente en letras y números."
            rows={3}
            required
          />
        </CampoFormulario>
      </form>
    </DialogoBase>
  )
}
