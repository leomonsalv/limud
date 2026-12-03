import { useState, useMemo } from 'react'
import {
  ClipboardList,
  Plus,
  Eye,
  Pencil,
  CheckCircle2,
  Paperclip,
  PenLine,
  AlertTriangle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { FranjaMetricas, type ItemMetrica } from '@/components/ui/franja-metricas'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { BarraSelectoresControlEstudios } from './BarraSelectoresControlEstudios'
import { useControlEstudios } from './ContextoControlEstudios'
import { ASIGNATURAS_MOCK, SECCIONES_CONTROL_MOCK } from './datosMock'
import { ModalEditorPlanEvaluacion } from './ModalEditorPlanEvaluacion'
import { DrawerDetallePlan } from './DrawerDetallePlan'
import type { EstadoPlanEvaluacion, PlanEvaluacionMock } from './tipos'

type FiltroEstadoPlan = 'todos' | EstadoPlanEvaluacion

const OPCIONES_ESTADO: { id: FiltroEstadoPlan; etiqueta: string }[] = [
  { id: 'todos', etiqueta: 'Todos' },
  { id: 'en_revision', etiqueta: 'En revisión' },
  { id: 'observado', etiqueta: 'Observados' },
  { id: 'aprobado', etiqueta: 'Aprobados' },
  { id: 'borrador', etiqueta: 'Borradores' },
]

const BADGE_ESTADO: Record<EstadoPlanEvaluacion, { texto: string; clase: string }> = {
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

export function VistaPlanesEvaluacion() {
  const { planesFiltrados, cambiarEstadoPlan, irAVistaConContexto } = useControlEstudios()

  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoPlan>('todos')
  const [editorAbierto, setEditorAbierto] = useState(false)
  const [planEditando, setPlanEditando] = useState<PlanEvaluacionMock | null>(null)
  const [planDetalle, setPlanDetalle] = useState<PlanEvaluacionMock | null>(null)

  const planesVisibles = useMemo(() => {
    if (filtroEstado === 'todos') return planesFiltrados
    return planesFiltrados.filter((p) => p.estado === filtroEstado)
  }, [planesFiltrados, filtroEstado])

  const totalPlanes = planesFiltrados.length
  const aprobados = planesFiltrados.filter((p) => p.estado === 'aprobado').length
  const enRevision = planesFiltrados.filter((p) => p.estado === 'en_revision').length
  const observadosOBorrador = planesFiltrados.filter(
    (p) => p.estado === 'observado' || p.estado === 'borrador'
  ).length

  const metricas: ItemMetrica[] = [
    {
      etiqueta: 'Planes en contexto',
      valor: totalPlanes,
      detalle: 'Según nivel, lapso y sección',
    },
    {
      etiqueta: 'Aprobados',
      valor: aprobados,
      detalle: 'Habilitados para carga de notas',
      destacado: aprobados > 0,
    },
    {
      etiqueta: 'Pendientes de revisión',
      valor: enRevision,
      detalle: 'Esperan aprobación de Control',
      destacado: enRevision > 0,
    },
    {
      etiqueta: 'Observados / Borradores',
      valor: observadosOBorrador,
      detalle: 'Requieren ajuste docente',
    },
  ]

  const abrirNuevo = () => {
    setPlanEditando(null)
    setEditorAbierto(true)
  }

  const abrirEdicion = (plan: PlanEvaluacionMock) => {
    setPlanEditando(plan)
    setEditorAbierto(true)
  }

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Planes de evaluación"
        subtitulo="Elaboración docente con ponderación al 100%, guías adjuntas y flujo de revisión y aprobación."
        icono={ClipboardList}
        acciones={
          <Button
            type="button"
            size="sm"
            onClick={abrirNuevo}
            className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo plan de evaluación
          </Button>
        }
      />

      <FranjaMetricas metricas={metricas} />

      {/* Selectores contextuales y búsqueda integrados con la tabla */}
      <BarraSelectoresControlEstudios placeholderBusqueda="Buscar asignatura, docente o tema..." />

      {/* Segmented control por estado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filtrar planes por estado"
          className="inline-flex flex-wrap items-center rounded-lg border border-border/80 bg-muted/40 p-0.5"
        >
          {OPCIONES_ESTADO.map((op) => {
            const activo = filtroEstado === op.id
            const conteo =
              op.id === 'todos'
                ? planesFiltrados.length
                : planesFiltrados.filter((p) => p.estado === op.id).length
            return (
              <button
                key={op.id}
                type="button"
                onClick={() => setFiltroEstado(op.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                  activo
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{op.etiqueta}</span>
                <span className="text-[10px] tabular-nums opacity-70">{conteo}</span>
              </button>
            )
          })}
        </div>

        <p className="text-[11px] text-muted-foreground">
          Haz clic en cualquier plan para ver el desglose, guías o emitir revisión.
        </p>
      </div>

      {/* Tabla limpia estilo Mercury */}
      {planesVisibles.length === 0 ? (
        <EstadoVacio
          icono={ClipboardList}
          titulo="No hay planes de evaluación en este filtro"
          descripcion="Cambia los selectores superiores o crea un nuevo plan de evaluación para la asignatura."
          accion={
            <Button
              type="button"
              size="sm"
              onClick={abrirNuevo}
              className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Crear plan de evaluación
            </Button>
          }
        />
      ) : (
        <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/70 bg-muted/30 text-[11px] font-medium text-muted-foreground">
                  <th className="py-2.5 px-4">Asignatura y Nivel</th>
                  <th className="py-2.5 px-4">Sección / Docente</th>
                  <th className="py-2.5 px-4 text-center">Evaluaciones</th>
                  <th className="py-2.5 px-4">Ponderación</th>
                  <th className="py-2.5 px-4 text-center">Guías</th>
                  <th className="py-2.5 px-4">Estado</th>
                  <th className="py-2.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                {planesVisibles.map((plan) => {
                  const asig = ASIGNATURAS_MOCK.find((a) => a.id === plan.asignaturaId)
                  const sec = SECCIONES_CONTROL_MOCK.find((s) => s.id === plan.seccionId)
                  const sumaPeso = plan.evaluaciones.reduce(
                    (acc, ev) => acc + ev.pesoPorcentaje,
                    0
                  )
                  const totalGuias = plan.evaluaciones.reduce(
                    (acc, ev) => acc + ev.guias.length,
                    0
                  )
                  const pesoExacto = sumaPeso === 100
                  const estadoCfg = BADGE_ESTADO[plan.estado]

                  return (
                    <tr
                      key={plan.id}
                      onClick={() => setPlanDetalle(plan)}
                      className="hover:bg-muted/25 transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {asig?.nombre || 'Asignatura'}
                          </span>
                          <Badge variant="outline" className="text-[10px] font-normal">
                            {plan.nivel === 'primaria' ? 'Primaria' : 'Secundaria'}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                          {asig?.codigo} · Act. {plan.actualizadoEn}
                        </p>
                      </td>

                      <td className="py-3 px-4">
                        <p className="font-medium text-foreground">
                          {sec ? `${sec.gradoNombre} "${sec.letra}"` : 'Sección'}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {plan.docenteNombre}
                        </p>
                      </td>

                      <td className="py-3 px-4 text-center tabular-nums font-medium text-foreground">
                        {plan.evaluaciones.length}
                      </td>

                      <td className="py-3 px-4">
                        <div className="w-28 space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span
                              className={`font-semibold tabular-nums ${
                                pesoExacto
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-400'
                              }`}
                            >
                              {sumaPeso}%
                            </span>
                            {!pesoExacto && (
                              <AlertTriangle className="h-3 w-3 text-amber-500" />
                            )}
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full ${
                                pesoExacto ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.min(100, sumaPeso)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                          <Paperclip className="h-3 w-3" />
                          {totalGuias}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${estadoCfg.clase}`}
                        >
                          {estadoCfg.texto}
                        </span>
                      </td>

                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Ver detalle y revisión"
                            onClick={() => setPlanDetalle(plan)}
                            className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title="Editar plan"
                            onClick={() => abrirEdicion(plan)}
                            className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>

                          {plan.estado === 'en_revision' && pesoExacto && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                cambiarEstadoPlan(
                                  plan.id,
                                  'aprobado',
                                  'Aprobado directamente por Control de Estudios.'
                                )
                              }
                              className="h-7 px-2 gap-1 text-[11px] rounded-md text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Aprobar
                            </Button>
                          )}

                          {plan.estado === 'aprobado' && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                irAVistaConContexto('notas', {
                                  nivel: plan.nivel,
                                  seccionId: plan.seccionId,
                                  asignaturaId: plan.asignaturaId,
                                })
                              }
                              className="h-7 px-2 gap-1 text-[11px] rounded-md"
                            >
                              <PenLine className="h-3 w-3" />
                              Notas
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editorAbierto && (
        <ModalEditorPlanEvaluacion
          key={planEditando?.id || 'nuevo-plan'}
          abierto={editorAbierto}
          alCerrar={() => setEditorAbierto(false)}
          planInicial={planEditando}
        />
      )}

      {planDetalle && (
        <DrawerDetallePlan
          key={planDetalle.id}
          plan={planDetalle}
          alCerrar={() => setPlanDetalle(null)}
          alEditar={(p) => abrirEdicion(p)}
        />
      )}
    </div>
  )
}
