import { useState, useMemo } from 'react'
import {
  FileCheck2,
  Lock,
  Unlock,
  Eye,
  Printer,
  Send,
  AlertTriangle,
  CheckCircle2,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { FranjaMetricas, type ItemMetrica } from '@/components/ui/franja-metricas'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { BarraSelectoresControlEstudios } from './BarraSelectoresControlEstudios'
import { useControlEstudios } from './ContextoControlEstudios'
import {
  ASIGNATURAS_MOCK,
  ESTUDIANTES_CONTROL_MOCK,
  SECCIONES_CONTROL_MOCK,
} from './datosMock'
import type { BoletaControlMock, EstadoBoleta } from './tipos'

type FiltroEstadoBoleta = 'todas' | EstadoBoleta

const BADGE_BOLETA: Record<EstadoBoleta, { texto: string; clase: string }> = {
  publicada: {
    texto: 'Visible en portal',
    clase: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
  borrador: {
    texto: 'Borrador / Corte',
    clase: 'border-border bg-muted text-muted-foreground',
  },
  bloqueada: {
    texto: 'Bloqueada admin.',
    clase: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400',
  },
}

export function VistaBoletasCortes() {
  const {
    filtros,
    boletasFiltradas,
    alternarBloqueoBoleta,
    publicarBoletasSeccion,
    lapsos,
  } = useControlEstudios()

  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoBoleta>('todas')
  const [boletaPreview, setBoletaPreview] = useState<BoletaControlMock | null>(null)
  const [mensajeAccion, setMensajeAccion] = useState<string | null>(null)

  const boletasVisibles = useMemo(() => {
    if (filtroEstado === 'todas') return boletasFiltradas
    return boletasFiltradas.filter((b) => b.estado === filtroEstado)
  }, [boletasFiltradas, filtroEstado])

  const total = boletasFiltradas.length
  const publicadas = boletasFiltradas.filter((b) => b.estado === 'publicada').length
  const borrador = boletasFiltradas.filter((b) => b.estado === 'borrador').length
  const bloqueadas = boletasFiltradas.filter((b) => b.bloqueadaAdministrativamente).length

  const metricas: ItemMetrica[] = [
    {
      etiqueta: 'Boletas en corte',
      valor: total,
      detalle: 'Según nivel y sección activos',
    },
    {
      etiqueta: 'Visibles en portal',
      valor: publicadas,
      detalle: `${total > 0 ? Math.round((publicadas / total) * 100) : 0}% publicadas`,
      destacado: publicadas > 0,
    },
    {
      etiqueta: 'En borrador',
      valor: borrador,
      detalle: 'Corte actualizado al día',
    },
    {
      etiqueta: 'Bloqueo administrativo',
      valor: bloqueadas,
      detalle: 'Ocultas por administración',
      destacado: bloqueadas > 0,
    },
  ]

  const lapsoActual = lapsos.find((l) => l.id === filtros.lapsoId)

  const handlePublicarLote = () => {
    const seccionesEnVista = Array.from(new Set(boletasFiltradas.map((b) => b.seccionId)))
    seccionesEnVista.forEach((secId) => publicarBoletasSeccion(secId))
    setMensajeAccion(
      'Se publicaron las boletas solventes del contexto actual. Las boletas con bloqueo administrativo permanecen ocultas en el portal.'
    )
  }

  const estudiantePreview = boletaPreview
    ? ESTUDIANTES_CONTROL_MOCK.find((e) => e.id === boletaPreview.estudianteId)
    : undefined
  const seccionPreview = boletaPreview
    ? SECCIONES_CONTROL_MOCK.find((s) => s.id === boletaPreview.seccionId)
    : undefined

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Boletas y cortes"
        subtitulo="Consulta del corte de notas al día, emisión de boletas y control de visibilidad administrativa para representantes."
        icono={FileCheck2}
        acciones={
          <Button
            type="button"
            size="sm"
            onClick={handlePublicarLote}
            disabled={borrador === 0}
            className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
          >
            <Send className="h-3.5 w-3.5" />
            Publicar boletas solventes
          </Button>
        }
      />

      <BarraSelectoresControlEstudios
        mostrarAsignatura={false}
        placeholderBusqueda="Buscar estudiante en boletas..."
      />

      {mensajeAccion && <BannerAlerta tipo="exito" mensaje={mensajeAccion} />}

      <FranjaMetricas metricas={metricas} />

      {/* Segmented control por estado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filtrar boletas por estado"
          className="inline-flex flex-wrap items-center rounded-lg border border-border/80 bg-muted/40 p-0.5"
        >
          {(
            [
              { id: 'todas', etiqueta: 'Todas', conteo: total },
              { id: 'publicada', etiqueta: 'Visibles', conteo: publicadas },
              { id: 'borrador', etiqueta: 'Borrador', conteo: borrador },
              { id: 'bloqueada', etiqueta: 'Bloqueadas', conteo: bloqueadas },
            ] as { id: FiltroEstadoBoleta; etiqueta: string; conteo: number }[]
          ).map((op) => (
            <button
              key={op.id}
              type="button"
              onClick={() => setFiltroEstado(op.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                filtroEstado === op.id
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{op.etiqueta}</span>
              <span className="text-[10px] tabular-nums opacity-70">{op.conteo}</span>
            </button>
          ))}
        </div>

        <p className="text-[11px] text-muted-foreground">
          Período activo: <strong className="text-foreground">{lapsoActual?.nombre}</strong>
        </p>
      </div>

      {boletasVisibles.length === 0 ? (
        <EstadoVacio
          icono={FileCheck2}
          titulo="No hay boletas para este filtro"
          descripcion="Ajusta los filtros de nivel, sección o estado para visualizar los cortes y boletas emitidas."
        />
      ) : (
        <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/70 bg-muted/30 text-[11px] font-medium text-muted-foreground">
                  <th className="py-2.5 px-4">Estudiante</th>
                  <th className="py-2.5 px-4">Sección / Nivel</th>
                  <th className="py-2.5 px-4 text-center">Resultado al corte</th>
                  <th className="py-2.5 px-4">Estado de visibilidad</th>
                  <th className="py-2.5 px-4">Motivo / Observación</th>
                  <th className="py-2.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                {boletasVisibles.map((bol) => {
                  const est = ESTUDIANTES_CONTROL_MOCK.find((e) => e.id === bol.estudianteId)
                  const sec = SECCIONES_CONTROL_MOCK.find((s) => s.id === bol.seccionId)
                  const badge = BADGE_BOLETA[bol.estado]

                  return (
                    <tr key={bol.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-medium text-foreground">
                          {est ? `${est.apellidos}, ${est.nombres}` : 'Estudiante'}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-mono">
                          {est?.cedulaEscolar} · Rep: {est?.representanteNombre}
                        </p>
                      </td>

                      <td className="py-3 px-4">
                        <p className="font-medium text-foreground">
                          {sec ? `${sec.gradoNombre} "${sec.letra}"` : '—'}
                        </p>
                        <Badge variant="outline" className="text-[10px] font-normal mt-0.5">
                          {sec?.nivel === 'primaria' ? 'Primaria' : 'Secundaria'}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex flex-col items-center gap-0.5">
                          {bol.literalPrimaria ? (
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/80 bg-muted/40 text-xs font-bold">
                              {bol.literalPrimaria}
                            </span>
                          ) : (
                            <span
                              className={`text-sm font-semibold tabular-nums ${
                                (bol.promedioSecundaria ?? 0) < 10
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-foreground'
                              }`}
                            >
                              {bol.promedioSecundaria?.toFixed(1) ?? '—'} pts
                            </span>
                          )}
                          {bol.enRiesgo && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-red-600 dark:text-red-400 font-medium">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              Riesgo
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.clase}`}
                        >
                          {bol.bloqueadaAdministrativamente ? (
                            <Lock className="h-2.5 w-2.5" />
                          ) : bol.estado === 'publicada' ? (
                            <CheckCircle2 className="h-2.5 w-2.5" />
                          ) : null}
                          {badge.texto}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-[11px] text-muted-foreground max-w-[220px] truncate">
                        {bol.motivoBloqueo || (est?.solventeAdministrativo ? 'Solvente · Lista para descarga' : 'Revisar solvencia')}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setBoletaPreview(bol)}
                            className="h-7 px-2 gap-1 text-[11px] rounded-md"
                          >
                            <Eye className="h-3 w-3" />
                            Ver boleta
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              alternarBloqueoBoleta(
                                bol.id,
                                est?.motivoBloqueo || 'Bloqueo administrativo activo'
                              )
                            }
                            title={
                              bol.bloqueadaAdministrativamente
                                ? 'Desbloquear visibilidad en portal'
                                : 'Bloquear por administración'
                            }
                            className={`h-7 px-2 gap-1 text-[11px] rounded-md ${
                              bol.bloqueadaAdministrativamente
                                ? 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10'
                                : 'text-red-700 dark:text-red-400 hover:bg-red-500/10'
                            }`}
                          >
                            {bol.bloqueadaAdministrativamente ? (
                              <>
                                <Unlock className="h-3 w-3" />
                                Desbloquear
                              </>
                            ) : (
                              <>
                                <Lock className="h-3 w-3" />
                                Bloquear
                              </>
                            )}
                          </Button>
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

      {/* Modal de Vista Previa e Impresión de Boleta */}
      {boletaPreview && estudiantePreview && seccionPreview && (
        <DialogoBase
          abierto={Boolean(boletaPreview)}
          alCerrar={() => setBoletaPreview(null)}
          titulo="Boleta de Calificaciones"
          descripcion={`${estudiantePreview.apellidos}, ${estudiantePreview.nombres} · ${seccionPreview.gradoNombre} "${seccionPreview.letra}"`}
          icono={FileText}
          tamano="lg"
          imprimible
          pie={
            <div className="flex items-center justify-between w-full">
              <span className="text-[11px] text-muted-foreground">
                {boletaPreview.bloqueadaAdministrativamente
                  ? 'Bloqueada en portal de representantes (uso interno).'
                  : 'Disponible para descarga del representante.'}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  className="h-8 gap-1.5 text-xs rounded-lg"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir boleta
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setBoletaPreview(null)}
                  className="h-8 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
                >
                  Cerrar
                </Button>
              </div>
            </div>
          }
        >
          <div className="space-y-5 p-2 print:p-4">
            {/* Membrete */}
            <div className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  U.E. Colegio Limud · Control de Estudios
                </p>
                <h3 className="text-base font-bold text-foreground">
                  BOLETA INFORMATIVA DE RENDIMIENTO
                </h3>
                <p className="text-xs text-muted-foreground">
                  {lapsoActual?.nombre} · Año Escolar {boletaPreview.anoEscolarId}
                </p>
              </div>
              <div className="text-left sm:text-right text-xs">
                <p className="font-semibold text-foreground">
                  {estudiantePreview.apellidos}, {estudiantePreview.nombres}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {estudiantePreview.cedulaEscolar} · {seccionPreview.gradoNombre} &ldquo;
                  {seccionPreview.letra}&rdquo;
                </p>
              </div>
            </div>

            {boletaPreview.bloqueadaAdministrativamente && (
              <BannerAlerta
                tipo="error"
                titulo="Boleta con restricción administrativa"
                mensaje={`Motivo: ${boletaPreview.motivoBloqueo || 'Solvencia pendiente'}. El representante no puede visualizarla en línea hasta su desbloqueo.`}
              />
            )}

            {/* Desglose por nivel */}
            {seccionPreview.nivel === 'primaria' ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-border/80 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Valoración literal del momento</p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      Educación Primaria · Evaluación por competencias e indicadores
                    </p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground text-background text-lg font-bold">
                    {boletaPreview.literalPrimaria || '—'}
                  </span>
                </div>

                <div className="rounded-xl border border-border/80 overflow-hidden">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-muted/30 border-b border-border/70 text-[11px] text-muted-foreground">
                      <tr>
                        <th className="py-2 px-3">Área de aprendizaje</th>
                        <th className="py-2 px-3">Docente</th>
                        <th className="py-2 px-3 text-center">Literal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {ASIGNATURAS_MOCK.filter((a) => a.nivel === 'primaria').map((asig) => (
                        <tr key={asig.id}>
                          <td className="py-2.5 px-3 font-medium">{asig.nombre}</td>
                          <td className="py-2.5 px-3 text-muted-foreground">{asig.docenteNombre}</td>
                          <td className="py-2.5 px-3 text-center font-bold">
                            {boletaPreview.literalPrimaria || 'B'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-border/80 overflow-hidden">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-muted/30 border-b border-border/70 text-[11px] text-muted-foreground">
                      <tr>
                        <th className="py-2 px-3">Asignatura</th>
                        <th className="py-2 px-3">Docente</th>
                        <th className="py-2 px-3 text-center">Definitiva</th>
                        <th className="py-2 px-3 text-center">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {ASIGNATURAS_MOCK.filter((a) =>
                        a.seccionesIds.includes(seccionPreview.id)
                      ).map((asig, idx) => {
                        const base = boletaPreview.promedioSecundaria ?? 15
                        const nota = Math.max(
                          5,
                          Math.min(20, Number((base + (idx % 2 === 0 ? 0.5 : -0.4)).toFixed(1)))
                        )
                        return (
                          <tr key={asig.id}>
                            <td className="py-2.5 px-3 font-medium">{asig.nombre}</td>
                            <td className="py-2.5 px-3 text-muted-foreground">
                              {asig.docenteNombre}
                            </td>
                            <td className="py-2.5 px-3 text-center font-semibold tabular-nums">
                              {nota.toFixed(1)}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={
                                  nota >= 10
                                    ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                                    : 'text-red-600 dark:text-red-400 font-medium'
                                }
                              >
                                {nota >= 10 ? 'Aprobada' : 'En riesgo'}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/20 px-4 py-3 text-xs">
                  <span className="font-medium text-muted-foreground">
                    Promedio general del lapso
                  </span>
                  <span className="text-base font-bold tabular-nums text-foreground">
                    {boletaPreview.promedioSecundaria?.toFixed(1) ?? '—'} pts
                  </span>
                </div>
              </div>
            )}
          </div>
        </DialogoBase>
      )}
    </div>
  )
}
