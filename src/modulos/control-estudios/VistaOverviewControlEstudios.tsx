import {
  LayoutGrid,
  ClipboardList,
  PenLine,
  FileCheck2,
  FileSpreadsheet,
  SlidersHorizontal,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { FranjaMetricas, type ItemMetrica } from '@/components/ui/franja-metricas'
import { BarraSelectoresControlEstudios } from './BarraSelectoresControlEstudios'
import { useControlEstudios } from './ContextoControlEstudios'
import { ASIGNATURAS_MOCK, SECCIONES_CONTROL_MOCK } from './datosMock'

export function VistaOverviewControlEstudios() {
  const {
    filtros,
    planesFiltrados,
    estudiantesFiltrados,
    boletasFiltradas,
    alertasFiltradas,
    actividadesFiltradas,
    calificacionesSecundaria,
    calificacionesPrimaria,
    irAVistaConContexto,
  } = useControlEstudios()

  // Cálculos reactivos según los filtros activos
  const totalPlanes = planesFiltrados.length
  const planesAprobados = planesFiltrados.filter((p) => p.estado === 'aprobado').length
  const planesPorAprobar = planesFiltrados.filter(
    (p) => p.estado === 'en_revision' || p.estado === 'observado'
  )

  const totalBoletas = boletasFiltradas.length
  const boletasPublicadas = boletasFiltradas.filter((b) => b.estado === 'publicada').length
  const boletasBloqueadas = boletasFiltradas.filter((b) => b.bloqueadaAdministrativamente).length
  const boletasEnRiesgo = boletasFiltradas.filter((b) => b.enRiesgo).length

  // Avance de carga de notas
  const idsEstudiantes = new Set(estudiantesFiltrados.map((e) => e.id))
  const registrosSec = calificacionesSecundaria.filter((c) => idsEstudiantes.has(c.estudianteId))
  const registrosPri = calificacionesPrimaria.filter((c) => idsEstudiantes.has(c.estudianteId))
  const totalRegistrosNotas = registrosSec.length + registrosPri.length
  const notasPublicadas =
    registrosSec.filter((c) => c.publicada).length + registrosPri.filter((c) => c.publicada).length
  const porcentajeCarga =
    totalRegistrosNotas > 0 ? Math.round((notasPublicadas / totalRegistrosNotas) * 100) : 0

  const porcentajePlanesAprobados =
    totalPlanes > 0 ? Math.round((planesAprobados / totalPlanes) * 100) : 0

  const metricas: ItemMetrica[] = [
    {
      etiqueta: 'Planes aprobados',
      valor: `${planesAprobados} / ${totalPlanes}`,
      detalle: `${porcentajePlanesAprobados}% del lapso`,
      destacado: planesPorAprobar.length > 0,
      ayuda: 'Planes de evaluación revisados y aprobados por Control de Estudios.',
    },
    {
      etiqueta: 'Avance de carga',
      valor: `${porcentajeCarga}%`,
      detalle: `${notasPublicadas} de ${totalRegistrosNotas} registros`,
      destacado: porcentajeCarga >= 75,
      ayuda: 'Progreso de calificaciones cuantitativas y logros cualitativos publicados.',
    },
    {
      etiqueta: 'Boletas y cortes',
      valor: `${boletasPublicadas} / ${totalBoletas}`,
      detalle: `${boletasBloqueadas} con bloqueo admin.`,
      destacado: boletasBloqueadas > 0,
      ayuda: 'Boletas emitidas visibles para representantes frente a bloqueos administrativos.',
    },
    {
      etiqueta: 'Alertas de riesgo',
      valor: String(boletasEnRiesgo),
      detalle: 'Estudiantes en seguimiento',
      destacado: boletasEnRiesgo > 0,
      ayuda: 'Alumnos con promedio < 10 pts (Secundaria) o literal D/E (Primaria).',
    },
  ]

  const accesosRapidos = [
    {
      id: 'planes' as const,
      titulo: 'Planes de evaluación',
      descripcion: 'Revisar ponderaciones %, guías adjuntas y aprobar planes docentes.',
      icono: ClipboardList,
      badge: planesPorAprobar.length > 0 ? `${planesPorAprobar.length} pendientes` : 'Al día',
      tonoBadge:
        planesPorAprobar.length > 0
          ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25'
          : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
    },
    {
      id: 'notas' as const,
      titulo: 'Carga de notas',
      descripcion:
        filtros.nivel === 'primaria'
          ? 'Calificar por competencias, indicadores de logro y comentarios.'
          : 'Matriz cuantitativa con cálculo automático de definitivas.',
      icono: PenLine,
      badge: `${porcentajeCarga}% cargado`,
      tonoBadge: 'bg-muted text-foreground border-border/80',
    },
    {
      id: 'boletas' as const,
      titulo: 'Boletas y cortes',
      descripcion: 'Consultar corte al día, publicar boletas y gestionar bloqueos.',
      icono: FileCheck2,
      badge: `${boletasBloqueadas} bloqueadas`,
      tonoBadge:
        boletasBloqueadas > 0
          ? 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/25'
          : 'bg-muted text-muted-foreground border-border/80',
    },
    {
      id: 'reportes' as const,
      titulo: 'Reportes y actas',
      descripcion: 'Hoja azul, sábana de calificaciones y listados oficiales sin transcripción.',
      icono: FileSpreadsheet,
      badge: 'Listo para imprimir',
      tonoBadge: 'bg-muted text-muted-foreground border-border/80',
    },
    {
      id: 'configuracion' as const,
      titulo: 'Configuración y mallas',
      descripcion: 'Escalas cualitativas/cuantitativas, cortes y planes de estudio.',
      icono: SlidersHorizontal,
      badge: '2 planes activos',
      tonoBadge: 'bg-muted text-muted-foreground border-border/80',
    },
  ]

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Resumen de Control de Estudios"
        subtitulo="Panorama operativo de planificación docente, carga de calificaciones y emisión oficial para Primaria y Secundaria."
        icono={LayoutGrid}
        insignia={
          <div className="flex items-center gap-1.5">
            <Badge variant="secondary" className="text-[11px] font-medium">
              {filtros.nivel === 'todos'
                ? 'Primaria + Secundaria'
                : filtros.nivel === 'primaria'
                  ? 'Nivel Primaria'
                  : 'Nivel Secundaria'}
            </Badge>
            <Badge variant="outline" className="text-[11px] font-normal tabular-nums">
              {estudiantesFiltrados.length} estudiantes
            </Badge>
          </div>
        }
        acciones={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => irAVistaConContexto('planes')}
              className="h-8 gap-1.5 text-xs rounded-lg"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Revisar planes
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => irAVistaConContexto('notas')}
              className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
            >
              <PenLine className="h-3.5 w-3.5" />
              Ir a Carga de notas
            </Button>
          </div>
        }
      />

      {/* Selectores contextuales integrados bajo el título */}
      <BarraSelectoresControlEstudios
        mostrarAsignatura={false}
        mostrarBusqueda={false}
      />

      {/* Franja ejecutiva de KPIs */}
      <FranjaMetricas metricas={metricas} />

      {/* Grid operativo principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Columna izquierda: Planes por aprobar + Alertas académicas */}
        <div className="lg:col-span-7 space-y-5">
          {/* Widget: Planes por aprobar u observados */}
          <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-[13px] font-semibold text-foreground">
                  Planes de evaluación que requieren atención
                </h2>
              </div>
              <button
                type="button"
                onClick={() => irAVistaConContexto('planes')}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Ver todos
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {planesPorAprobar.length === 0 ? (
              <div className="p-6 text-center space-y-1.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto" />
                <p className="text-xs font-medium text-foreground">
                  Todos los planes del filtro actual están aprobados o al día
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Puedes crear nuevos planes o cambiar el filtro de nivel/sección.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {planesPorAprobar.map((plan) => {
                  const asig = ASIGNATURAS_MOCK.find((a) => a.id === plan.asignaturaId)
                  const sec = SECCIONES_CONTROL_MOCK.find((s) => s.id === plan.seccionId)
                  const sumaPeso = plan.evaluaciones.reduce((acc, ev) => acc + ev.pesoPorcentaje, 0)
                  const esObservado = plan.estado === 'observado'

                  return (
                    <div
                      key={plan.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 hover:bg-muted/25 transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[13px] font-medium text-foreground truncate">
                            {asig?.nombre || 'Asignatura'}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            · {sec ? `${sec.gradoNombre} "${sec.letra}"` : ''}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                              esObservado
                                ? 'border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-400'
                                : 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {esObservado ? 'Observado' : 'En revisión'}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {plan.docenteNombre} ·{' '}
                          <span className="tabular-nums font-medium text-foreground">
                            {plan.evaluaciones.length} evaluaciones ({sumaPeso}%)
                          </span>
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          irAVistaConContexto('planes', {
                            nivel: plan.nivel,
                            seccionId: plan.seccionId,
                            asignaturaId: plan.asignaturaId,
                          })
                        }
                        className="h-7 text-xs rounded-lg shrink-0"
                      >
                        {esObservado ? 'Corregir' : 'Revisar'}
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Widget: Alertas académicas y administrativas */}
          <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-[13px] font-semibold text-foreground">
                  Alertas académicas y de visibilidad
                </h2>
              </div>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {alertasFiltradas.length} activas
              </span>
            </div>

            <div className="divide-y divide-border/60">
              {alertasFiltradas.map((alerta) => (
                <div
                  key={alerta.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                        alerta.severidad === 'alta'
                          ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                          : alerta.severidad === 'media'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {alerta.severidad === 'alta' ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-foreground">{alerta.titulo}</p>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        {alerta.descripcion}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      irAVistaConContexto(alerta.destinoVista, {
                        nivel: alerta.nivel,
                        ...(alerta.seccionId ? { seccionId: alerta.seccionId } : {}),
                        ...(alerta.asignaturaId ? { asignaturaId: alerta.asignaturaId } : {}),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline shrink-0 self-start sm:self-center"
                  >
                    {alerta.etiquetaAccion}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna derecha: Accesos rápidos + Actividad reciente */}
        <div className="lg:col-span-5 space-y-5">
          {/* Accesos rápidos a las subvistas */}
          <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border/60">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-[13px] font-semibold text-foreground">
                Flujos de Control de Estudios
              </h2>
            </div>

            <div className="divide-y divide-border/60">
              {accesosRapidos.map((item) => {
                const Icono = item.icono
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => irAVistaConContexto(item.id)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-muted/30 transition-colors group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background text-muted-foreground group-hover:text-foreground">
                        <Icono className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-medium text-foreground">
                            {item.titulo}
                          </span>
                          <span
                            className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${item.tonoBadge}`}
                          >
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                          {item.descripcion}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Actividad reciente */}
          <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border/60">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-[13px] font-semibold text-foreground">Actividad reciente</h2>
            </div>

            <div className="divide-y divide-border/60">
              {actividadesFiltradas.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => irAVistaConContexto(act.modulo)}
                  className="w-full flex items-start justify-between gap-3 px-4 py-2.5 text-left hover:bg-muted/25 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs text-foreground">
                      <span className="font-medium">{act.actor}</span>{' '}
                      <span className="text-muted-foreground">· {act.accion}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">{act.detalle}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0 tabular-nums pt-0.5">
                    {act.fechaRelativa}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
