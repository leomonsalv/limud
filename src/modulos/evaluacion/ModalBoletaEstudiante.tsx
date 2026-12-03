import { useState, useEffect } from 'react'
import { Award, Printer, Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { Input } from '@/components/ui/input'
import { servicioEvaluacion } from '@/servicios/evaluacion'
import type { BoletaMomento, EscalaPrimaria, MomentoPedagogico } from '@/tipos/evaluacion'
import type { Seccion, EstudianteEnSeccion } from '@/tipos/academico'

interface ModalBoletaEstudianteProps {
  seccion: Seccion
  estudiante: EstudianteEnSeccion
  momento: MomentoPedagogico
  nombreInstitucion: string
  abierto: boolean
  alCerrar: () => void
  alGuardar?: () => void
}

const DESCRIPCION_LITERAL: Record<EscalaPrimaria, string> = {
  A: 'El estudiante alcanzó todas las competencias y en muchos casos superó las expectativas del grado.',
  B: 'El estudiante alcanzó todas las competencias previstas para el grado.',
  C: 'El estudiante alcanzó la mayoría de las competencias previstas para el grado.',
  D: 'El estudiante alcanzó algunas de las competencias del grado, pero requiere acompañamiento.',
  E: 'El estudiante no logró alcanzar las competencias mínimas requeridas para el grado.',
}

export function ModalBoletaEstudiante({
  seccion,
  estudiante,
  momento,
  nombreInstitucion,
  abierto,
  alCerrar,
  alGuardar,
}: ModalBoletaEstudianteProps) {
  const [boleta, setBoleta] = useState<BoletaMomento | null>(null)
  const [literal, setLiteral] = useState<EscalaPrimaria>('A')
  const [informe, setInforme] = useState('')
  const [recomendaciones, setRecomendaciones] = useState('')
  const [asistencias, setAsistencias] = useState(60)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [mensajeExito, setMensajeExito] = useState<string | null>(null)
  const [mensajeError, setMensajeError] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    if (!abierto) return

    const cargar = async () => {
      try {
        const bol = await servicioEvaluacion.obtenerBoleta(momento.id, estudiante.matriculaId)
        if (activo && bol) {
          setBoleta(bol)
          setLiteral(bol.literalGeneral || 'A')
          setInforme(bol.informeDescriptivo || '')
          setRecomendaciones(bol.recomendaciones || '')
          setAsistencias(bol.asistencias || 60)
          setCargando(false)
        }
      } catch (err) {
        console.error('Error al cargar boleta:', err)
        if (activo) {
          setCargando(false)
        }
      }
    }

    void cargar()

    return () => {
      activo = false
    }
  }, [abierto, momento.id, estudiante.matriculaId])

  const handleGuardar = async () => {
    if (!boleta) return
    setGuardando(true)
    setMensajeExito(null)
    setMensajeError(null)

    try {
      const res = await servicioEvaluacion.guardarBoleta(boleta.id, {
        literalGeneral: literal,
        informeDescriptivo: informe,
        recomendaciones,
        asistencias,
      })

      if (res.exito) {
        setMensajeExito('Boleta escolar guardada con éxito.')
        alGuardar?.()
        setTimeout(() => setMensajeExito(null), 3000)
      } else {
        setMensajeError(res.mensaje)
      }
    } catch (err) {
      setMensajeError(err instanceof Error ? err.message : 'Error al guardar boleta.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Boleta Oficial de Evaluación MPPE"
      descripcion={`${estudiante.apellidos}, ${estudiante.nombres} · CI/CE: ${estudiante.numeroDocumento}`}
      icono={Award}
      tamano="2xl"
      imprimible
      pie={
        <div className="flex items-center justify-between w-full">
          <p className="text-[11px] text-muted-foreground">
            Formato oficial de rendimiento escolar MPPE (Inicial y Primaria).
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="h-8 gap-1.5 text-xs rounded-lg border-border/80"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir boleta</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleGuardar}
              disabled={guardando || cargando}
              className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium"
            >
              {guardando ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>Guardar cambios</span>
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={alCerrar}
              className="h-8 text-xs rounded-lg"
            >
              Cerrar
            </Button>
          </div>
        </div>
      }
    >
      {cargando ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="text-xs">Cargando boleta oficial...</p>
        </div>
      ) : (
        <div className="space-y-5 print:p-6 print:space-y-4">
          {mensajeExito && <BannerAlerta tipo="exito" mensaje={mensajeExito} />}
          {mensajeError && <BannerAlerta tipo="error" mensaje={mensajeError} />}

          {/* Membrete MPPE imprimible */}
          <div className="text-center border-b border-border/80 pb-4 space-y-1 print:border-b-2">
            <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
              República Bolivariana de Venezuela • Ministerio del Poder Popular para la Educación
            </p>
            <h1 className="text-base font-bold text-foreground uppercase tracking-tight">
              {nombreInstitucion}
            </h1>
            <p className="text-xs font-semibold text-primary">
              INFORME DE EVALUACIÓN DEL RENDIMIENTO ESCOLAR — MOMENTO {momento.numero}
            </p>
          </div>

          {/* Ficha del Alumno */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-border/80 bg-muted/20 p-3.5 text-xs">
            <div>
              <p className="text-[11px] text-muted-foreground">Estudiante:</p>
              <p className="font-semibold text-foreground">
                {estudiante.apellidos}, {estudiante.nombres}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Cédula / CE:</p>
              <p className="font-mono font-medium text-foreground">{estudiante.numeroDocumento}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Grado y Sección:</p>
              <p className="font-semibold text-foreground">
                {seccion.grado?.nombre} &ldquo;{seccion.letra}&rdquo;
              </p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Turno:</p>
              <p className="font-medium capitalize text-foreground">{seccion.turno}</p>
            </div>
          </div>

          {/* Calificación General (Literal MPPE) */}
          <div className="space-y-2">
            <CampoFormulario
              etiqueta="Apreciación Global del Momento (Literal Oficial MPPE)"
              ayuda="Escala oficial A, B, C, D o E según normativa MPPE"
            >
              <div className="flex items-center gap-3">
                <SelectEstilizado
                  value={literal}
                  onChange={(e) => setLiteral(e.target.value as EscalaPrimaria)}
                  className="font-bold text-base w-32"
                >
                  <option value="A">Literal A</option>
                  <option value="B">Literal B</option>
                  <option value="C">Literal C</option>
                  <option value="D">Literal D</option>
                  <option value="E">Literal E</option>
                </SelectEstilizado>

                <div className="flex-1 rounded-lg border border-border/60 bg-muted/30 p-2.5 text-xs text-muted-foreground">
                  <Badge variant="outline" className="mr-2 font-bold text-foreground">
                    Literal {literal}
                  </Badge>
                  {DESCRIPCION_LITERAL[literal]}
                </div>
              </div>
            </CampoFormulario>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CampoFormulario etiqueta="Informe Descriptivo del Desempeño">
              <TextareaEstilizado
                rows={4}
                value={informe}
                onChange={(e) => setInforme(e.target.value)}
                placeholder="Logros consolidados, participación en clase, expresión verbal y habilidades..."
              />
            </CampoFormulario>

            <CampoFormulario etiqueta="Recomendaciones del Docente">
              <TextareaEstilizado
                rows={4}
                value={recomendaciones}
                onChange={(e) => setRecomendaciones(e.target.value)}
                placeholder="Sugerencias de apoyo pedagógico para el hogar..."
              />
            </CampoFormulario>
          </div>

          <div className="max-w-xs">
            <CampoFormulario etiqueta="Días asistidos en el momento">
              <Input
                type="number"
                min="0"
                max="120"
                value={asistencias}
                onChange={(e) => setAsistencias(Number(e.target.value))}
                className="h-9 rounded-lg text-xs"
              />
            </CampoFormulario>
          </div>

          {/* Firmas imprimibles */}
          <div className="hidden print:grid grid-cols-3 gap-6 pt-12 text-center text-xs text-muted-foreground">
            <div className="border-t border-border pt-1">
              <p className="font-semibold text-foreground">Docente Guía</p>
              <p className="text-[10px]">Firma y Sello</p>
            </div>
            <div className="border-t border-border pt-1">
              <p className="font-semibold text-foreground">Director(a) / Coordinador(a)</p>
              <p className="text-[10px]">Firma y Sello del Plantel</p>
            </div>
            <div className="border-t border-border pt-1">
              <p className="font-semibold text-foreground">Representante Legal</p>
              <p className="text-[10px]">Firma y Cédula</p>
            </div>
          </div>
        </div>
      )}
    </DialogoBase>
  )
}
