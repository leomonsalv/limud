import { useState, useMemo } from 'react'
import {
  FileSpreadsheet,
  Printer,
  Download,
  FileText,
  Table2,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { BarraSelectoresControlEstudios } from './BarraSelectoresControlEstudios'
import { useControlEstudios } from './ContextoControlEstudios'
import { ASIGNATURAS_MOCK, SECCIONES_CONTROL_MOCK } from './datosMock'

type TipoReporte = 'hoja_azul' | 'sabana' | 'listado'

export function VistaReportesActas() {
  const {
    filtros,
    seccionesDisponibles,
    estudiantesFiltrados,
    boletasFiltradas,
    lapsos,
  } = useControlEstudios()

  const [tipoReporte, setTipoReporte] = useState<TipoReporte>('hoja_azul')

  const seccionSeleccionada = useMemo(() => {
    if (filtros.seccionId !== 'todas') {
      return SECCIONES_CONTROL_MOCK.find((s) => s.id === filtros.seccionId) || seccionesDisponibles[0]
    }
    return (
      seccionesDisponibles.find((s) => s.id === 'sec-s-3a') ||
      seccionesDisponibles[0] ||
      SECCIONES_CONTROL_MOCK[0]
    )
  }, [filtros.seccionId, seccionesDisponibles])

  const esPrimaria = seccionSeleccionada?.nivel === 'primaria'
  const asignaturasSeccion = useMemo(() => {
    if (!seccionSeleccionada) return []
    return ASIGNATURAS_MOCK.filter((a) => a.seccionesIds.includes(seccionSeleccionada.id))
  }, [seccionSeleccionada])

  const alumnosSeccion = useMemo(() => {
    if (!seccionSeleccionada) return []
    return estudiantesFiltrados.filter((e) => e.seccionId === seccionSeleccionada.id)
  }, [estudiantesFiltrados, seccionSeleccionada])

  const lapsoActual = lapsos.find((l) => l.id === filtros.lapsoId)

  // Generar valores deterministas y coherentes desde las boletas/notas cargadas
  const filasConsolidadas = useMemo(() => {
    return alumnosSeccion.map((est, idxEst) => {
      const bol = boletasFiltradas.find((b) => b.estudianteId === est.id)
      const notasPorAsig: Record<string, string> = {}

      asignaturasSeccion.forEach((asig, idxAsig) => {
        if (esPrimaria) {
          notasPorAsig[asig.id] = bol?.literalPrimaria || (idxEst % 3 === 0 ? 'A' : 'B')
        } else {
          const base = bol?.promedioSecundaria ?? 14 + (idxEst % 4)
          const val = Math.max(6, Math.min(20, Math.round(base + ((idxAsig % 3) - 1))))
          notasPorAsig[asig.id] = String(val).padStart(2, '0')
        }
      })

      const promedioNumerico = !esPrimaria
        ? (
            asignaturasSeccion.reduce(
              (acc, asig) => acc + Number(notasPorAsig[asig.id] || 0),
              0
            ) / Math.max(1, asignaturasSeccion.length)
          ).toFixed(1)
        : bol?.literalPrimaria || 'B'

      return {
        estudiante: est,
        notasPorAsig,
        resultadoFinal: promedioNumerico,
        aprobado: esPrimaria
          ? promedioNumerico !== 'E'
          : Number(promedioNumerico) >= 10,
      }
    })
  }, [alumnosSeccion, boletasFiltradas, asignaturasSeccion, esPrimaria])

  const handleExportarCSV = () => {
    if (!seccionSeleccionada) return
    const cabeceras = [
      'Nro',
      'Cedula_Escolar',
      'Apellidos',
      'Nombres',
      ...asignaturasSeccion.map((a) => a.codigo),
      esPrimaria ? 'Literal_Final' : 'Promedio_Final',
    ]

    const lineas = filasConsolidadas.map((f) => [
      f.estudiante.numeroLista,
      f.estudiante.cedulaEscolar,
      `"${f.estudiante.apellidos}"`,
      `"${f.estudiante.nombres}"`,
      ...asignaturasSeccion.map((a) => f.notasPorAsig[a.id]),
      f.resultadoFinal,
    ])

    const contenido = [cabeceras.join(','), ...lineas.map((l) => l.join(','))].join('\n')
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${tipoReporte}_${seccionSeleccionada.gradoNombre}_${seccionSeleccionada.letra}.csv`.replace(
      /\s+/g,
      '_'
    )
    link.click()
    URL.revokeObjectURL(url)
  }

  const tipos: { id: TipoReporte; titulo: string; descripcion: string; icono: typeof FileText }[] = [
    {
      id: 'hoja_azul',
      titulo: 'Hoja Azul / Acta Resumen',
      descripcion: 'Formato oficial de rendimiento por sección y asignaturas.',
      icono: FileText,
    },
    {
      id: 'sabana',
      titulo: 'Sábana de Calificaciones',
      descripcion: 'Matriz consolidada automática desde las notas publicadas.',
      icono: Table2,
    },
    {
      id: 'listado',
      titulo: 'Listado Oficial de Sección',
      descripcion: 'Nómina patronímica con cédula escolar y representante.',
      icono: Users,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="print:hidden space-y-5">
        <EncabezadoModulo
          titulo="Reportes y actas oficiales"
          subtitulo="Generación directa desde las calificaciones cargadas, sin transcripción manual."
          icono={FileSpreadsheet}
          acciones={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExportarCSV}
                className="h-8 gap-1.5 text-xs rounded-lg"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar CSV
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => window.print()}
                className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
              >
                <Printer className="h-3.5 w-3.5" />
                Imprimir / PDF
              </Button>
            </div>
          }
        />

        <BarraSelectoresControlEstudios
          mostrarAsignatura={false}
          placeholderBusqueda="Filtrar estudiante en el reporte..."
        />

        {/* Selector de formato */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {tipos.map((t) => {
            const Icono = t.icono
            const activo = tipoReporte === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTipoReporte(t.id)}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                  activo
                    ? 'border-foreground bg-card shadow-xs'
                    : 'border-border/80 bg-card/50 hover:bg-card'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    activo
                      ? 'bg-foreground text-background'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <Icono className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-foreground">{t.titulo}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                    {t.descripcion}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Documento oficial en vista previa e impresión */}
      {seccionSeleccionada && (
        <div className="rounded-xl border border-border/80 bg-card p-5 sm:p-6 space-y-5 print:border-none print:p-0 print:shadow-none">
          {/* Membrete oficial */}
          <div className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                República Bolivariana de Venezuela · U.E. Colegio Limud
              </p>
              <h2 className="text-base font-bold uppercase tracking-tight text-foreground mt-0.5">
                {tipoReporte === 'hoja_azul'
                  ? 'HOJA AZUL — RESUMEN FINAL DE RENDIMIENTO'
                  : tipoReporte === 'sabana'
                    ? 'SÁBANA CONSOLIDADA DE CALIFICACIONES'
                    : 'NÓMINA OFICIAL DE ESTUDIANTES'}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Año Escolar {filtros.anoEscolarId} · {lapsoActual?.nombre}
              </p>
            </div>

            <div className="text-left sm:text-right text-xs space-y-0.5">
              <p className="font-semibold text-foreground">
                {seccionSeleccionada.gradoNombre} &ldquo;{seccionSeleccionada.letra}&rdquo; ·{' '}
                {esPrimaria ? 'Primaria' : 'Secundaria'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Docente guía: {seccionSeleccionada.docenteGuia} · {filasConsolidadas.length} alumnos
              </p>
            </div>
          </div>

          {/* Tabla según tipo de reporte */}
          <div className="overflow-x-auto">
            {tipoReporte === 'listado' ? (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-[11px] font-medium text-muted-foreground">
                    <th className="py-2 px-3 w-10 text-center">N°</th>
                    <th className="py-2 px-3">Cédula / CE</th>
                    <th className="py-2 px-3">Apellidos y Nombres</th>
                    <th className="py-2 px-3">Representante Legal</th>
                    <th className="py-2 px-3 text-center">Condición</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filasConsolidadas.map((f) => (
                    <tr key={f.estudiante.id}>
                      <td className="py-2 px-3 text-center font-mono tabular-nums">
                        {f.estudiante.numeroLista}
                      </td>
                      <td className="py-2 px-3 font-mono">{f.estudiante.cedulaEscolar}</td>
                      <td className="py-2 px-3 font-medium">
                        {f.estudiante.apellidos}, {f.estudiante.nombres}
                      </td>
                      <td className="py-2 px-3 text-muted-foreground">
                        {f.estudiante.representanteNombre}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span className="text-[11px] font-medium">Regular</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-[11px] font-medium text-muted-foreground">
                    <th className="py-2 px-2.5 w-10 text-center">N°</th>
                    <th className="py-2 px-2.5">Cédula / CE</th>
                    <th className="py-2 px-2.5 min-w-[180px]">Apellidos y Nombres</th>
                    {asignaturasSeccion.map((asig) => (
                      <th
                        key={asig.id}
                        className="py-2 px-2 text-center font-mono"
                        title={asig.nombre}
                      >
                        {asig.codigo.split('-')[1] || asig.codigo}
                      </th>
                    ))}
                    <th className="py-2 px-2.5 text-center font-semibold text-foreground">
                      {esPrimaria ? 'Literal' : 'Prom.'}
                    </th>
                    {tipoReporte === 'hoja_azul' && (
                      <th className="py-2 px-2.5 text-center">Obs.</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filasConsolidadas.map((f) => (
                    <tr key={f.estudiante.id}>
                      <td className="py-2 px-2.5 text-center font-mono tabular-nums text-muted-foreground">
                        {f.estudiante.numeroLista}
                      </td>
                      <td className="py-2 px-2.5 font-mono text-[11px]">
                        {f.estudiante.cedulaEscolar}
                      </td>
                      <td className="py-2 px-2.5 font-medium">
                        {f.estudiante.apellidos}, {f.estudiante.nombres}
                      </td>
                      {asignaturasSeccion.map((asig) => {
                        const nota = f.notasPorAsig[asig.id]
                        const baja = !esPrimaria && Number(nota) < 10
                        return (
                          <td
                            key={asig.id}
                            className={`py-2 px-2 text-center font-mono tabular-nums ${
                              baja ? 'text-red-600 dark:text-red-400 font-semibold' : ''
                            }`}
                          >
                            {nota}
                          </td>
                        )
                      })}
                      <td className="py-2 px-2.5 text-center font-mono font-bold tabular-nums">
                        {f.resultadoFinal}
                      </td>
                      {tipoReporte === 'hoja_azul' && (
                        <td className="py-2 px-2.5 text-center text-[11px]">
                          {f.aprobado ? 'Aprob.' : 'Rev.'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pie de firmas */}
          <div className="pt-8 grid grid-cols-2 gap-10 text-center text-[11px] text-muted-foreground">
            <div className="border-t border-border pt-2">
              <p className="font-semibold text-foreground">{seccionSeleccionada.docenteGuia}</p>
              <p>Docente Guía / Evaluador</p>
            </div>
            <div className="border-t border-border pt-2">
              <p className="font-semibold text-foreground">Control de Estudios y Evaluación</p>
              <p>Sello y Firma Autorizada</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
