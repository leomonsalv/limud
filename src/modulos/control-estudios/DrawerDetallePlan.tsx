import { useState, useEffect } from 'react'
import {
  X,
  CheckCircle2,
  AlertCircle,
  Pencil,
  PenLine,
  Paperclip,
  Calendar,
  FileText,
  Link as LinkIcon,
  Send,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { useControlEstudios } from './ContextoControlEstudios'
import { ASIGNATURAS_MOCK, SECCIONES_CONTROL_MOCK } from './datosMock'
import type { PlanEvaluacionMock, EstadoPlanEvaluacion } from './tipos'

interface DrawerDetallePlanProps {
  plan: PlanEvaluacionMock | null
  alCerrar: () => void
  alEditar: (plan: PlanEvaluacionMock) => void
}

const ETIQUETAS_ESTADO: Record<
  EstadoPlanEvaluacion,
  { texto: string; clase: string }
> = {
  borrador: {
    texto: 'Borrador',
    clase: 'border-border bg-muted text-muted-foreground',
  },
  en_revision: {
    texto: 'En revisión',
    clase: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  },
  aprobado: {
    texto: 'Aprobado',
    clase: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
  observado: {
    texto: 'Observado',
    clase: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400',
  },
}

export function DrawerDetallePlan({ plan, alCerrar, alEditar }: DrawerDetallePlanProps) {
  const { cambiarEstadoPlan, irAVistaConContexto } = useControlEstudios()
  const [comentario, setComentario] = useState(plan?.comentarioRevision || '')
  const [mostrarFormObservacion, setMostrarFormObservacion] = useState(false)
  const [errorObs, setErrorObs] = useState<string | null>(null)

  useEffect(() => {
    if (!plan) return
    const manejarEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', manejarEsc)
    return () => window.removeEventListener('keydown', manejarEsc)
  }, [plan, alCerrar])

  if (!plan) return null

  const asig = ASIGNATURAS_MOCK.find((a) => a.id === plan.asignaturaId)
  const sec = SECCIONES_CONTROL_MOCK.find((s) => s.id === plan.seccionId)
  const sumaPeso = plan.evaluaciones.reduce((acc, ev) => acc + ev.pesoPorcentaje, 0)
  const pesoValido = sumaPeso === 100
  const badgeEstado = ETIQUETAS_ESTADO[plan.estado]

  const handleAprobar = () => {
    if (!pesoValido) {
      setErrorObs(
        `No se puede aprobar un plan cuya ponderación sea distinta de 100% (actual: ${sumaPeso}%).`
      )
      return
    }
    cambiarEstadoPlan(
      plan.id,
      'aprobado',
      comentario.trim() || 'Plan aprobado por Control de Estudios.'
    )
    alCerrar()
  }

  const handleObservar = () => {
    if (!comentario.trim()) {
      setErrorObs('Indica el motivo o ajuste requerido para devolver el plan como observado.')
      return
    }
    cambiarEstadoPlan(plan.id, 'observado', comentario.trim())
    alCerrar()
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={alCerrar}
      />

      {/* Panel lateral */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-card border-l border-border shadow-2xl">
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 border-b border-border/80 px-5 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-foreground truncate">
                {asig?.nombre || 'Asignatura'}
              </h2>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeEstado.clase}`}
              >
                {badgeEstado.texto}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {sec ? `${sec.gradoNombre} "${sec.letra}"` : ''} ·{' '}
              {plan.nivel === 'primaria' ? 'Primaria' : 'Secundaria'} · {plan.docenteNombre}
            </p>
          </div>

          <button
            type="button"
            onClick={alCerrar}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            aria-label="Cerrar panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {errorObs && <BannerAlerta tipo="error" mensaje={errorObs} />}

          {plan.comentarioRevision && (
            <BannerAlerta
              tipo={plan.estado === 'observado' ? 'aviso' : 'info'}
              titulo={
                plan.estado === 'observado'
                  ? 'Observación de Control de Estudios'
                  : 'Nota de revisión'
              }
              mensaje={plan.comentarioRevision}
            />
          )}

          {/* Resumen numérico */}
          <div className="grid grid-cols-3 divide-x divide-border/80 rounded-xl border border-border/80 bg-muted/20">
            <div className="p-3">
              <p className="text-[11px] text-muted-foreground">Evaluaciones</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                {plan.evaluaciones.length}
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] text-muted-foreground">Ponderación total</p>
              <p
                className={`mt-1 text-lg font-semibold tabular-nums ${
                  pesoValido
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {sumaPeso}%
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] text-muted-foreground">Actualizado</p>
              <p className="mt-1 text-xs font-medium tabular-nums text-foreground">
                {plan.actualizadoEn}
              </p>
            </div>
          </div>

          {/* Lista detallada de evaluaciones */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Desglose de evaluaciones
            </h3>

            {plan.evaluaciones.map((ev, index) => (
              <div
                key={ev.id}
                className="rounded-xl border border-border/80 bg-background p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-foreground">
                      {index + 1}. {ev.titulo}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <Badge variant="outline" className="text-[10px] font-normal">
                        {ev.tipo}
                      </Badge>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {ev.fechaProgramada}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-foreground/[0.06] px-2 py-1 text-xs font-semibold tabular-nums text-foreground">
                    {ev.pesoPorcentaje}%
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">
                  <strong className="font-medium text-foreground">Tema:</strong> {ev.tema}
                </p>

                {ev.competencia && (
                  <p className="text-xs text-muted-foreground">
                    <strong className="font-medium text-foreground">Competencia:</strong>{' '}
                    {ev.competencia}
                  </p>
                )}

                {ev.observacion && (
                  <p className="text-xs text-muted-foreground italic">{ev.observacion}</p>
                )}

                {ev.guias.length > 0 && (
                  <div className="pt-1.5 flex flex-wrap gap-1.5">
                    {ev.guias.map((g) => (
                      <span
                        key={g.id}
                        className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] text-foreground"
                      >
                        {g.tipo === 'enlace' ? (
                          <LinkIcon className="h-3 w-3 text-muted-foreground" />
                        ) : (
                          <FileText className="h-3 w-3 text-muted-foreground" />
                        )}
                        <span>{g.nombreArchivo}</span>
                        <Paperclip className="h-2.5 w-2.5 text-muted-foreground" />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Formulario de observación de Control de Estudios */}
          {mostrarFormObservacion && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-3">
              <CampoFormulario
                etiqueta="Comentario de observación para el docente"
                requerido
                ayuda="Explica qué ponderación, fecha o guía debe corregirse."
              >
                <TextareaEstilizado
                  rows={3}
                  value={comentario}
                  onChange={(e) => {
                    setComentario(e.target.value)
                    if (errorObs) setErrorObs(null)
                  }}
                  placeholder="Ej. Ajustar la ponderación total al 100% y adjuntar guía de estudio..."
                />
              </CampoFormulario>
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMostrarFormObservacion(false)}
                  className="h-7 text-xs rounded-lg"
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleObservar}
                  className="h-7 text-xs rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
                >
                  Confirmar observación
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Pie de acciones */}
        <div className="border-t border-border/80 bg-muted/20 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                alCerrar()
                alEditar(plan)
              }}
              className="h-8 gap-1.5 text-xs rounded-lg"
            >
              <Pencil className="h-3.5 w-3.5" />
              Editar plan
            </Button>

            {plan.estado === 'borrador' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!pesoValido) {
                    setErrorObs(`Completa el 100% antes de enviar a revisión (actual: ${sumaPeso}%).`)
                    return
                  }
                  cambiarEstadoPlan(plan.id, 'en_revision')
                  alCerrar()
                }}
                className="h-8 gap-1.5 text-xs rounded-lg"
              >
                <Send className="h-3.5 w-3.5" />
                Enviar a revisión
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {plan.estado === 'aprobado' ? (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  alCerrar()
                  irAVistaConContexto('notas', {
                    nivel: plan.nivel,
                    seccionId: plan.seccionId,
                    asignaturaId: plan.asignaturaId,
                  })
                }}
                className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
              >
                <PenLine className="h-3.5 w-3.5" />
                Ir a Carga de notas
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setMostrarFormObservacion((v) => !v)}
                  className="h-8 gap-1.5 text-xs rounded-lg text-amber-700 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/10"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  Observar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAprobar}
                  className="h-8 gap-1.5 text-xs rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Aprobar plan
                </Button>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
