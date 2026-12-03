import { useState, useEffect } from 'react'
import {
  ClipboardCheck,
  PlusCircle,
  Printer,
  Loader2,
  FileSpreadsheet,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { servicioAcademico } from '@/servicios/academico'
import { servicioEvaluacion } from '@/servicios/evaluacion'
import type { Seccion, EstudianteEnSeccion } from '@/tipos/academico'
import type {
  MomentoPedagogico,
  PlanEvaluacion,
  FilaCalificacionEstudiante,
  EscalaPrimaria,
  EscalaInicial,
} from '@/tipos/evaluacion'
import { ModalBoletaEstudiante } from './ModalBoletaEstudiante'
import { ModalNuevoIndicador } from './ModalNuevoIndicador'

interface VistaControlEvaluacionProps {
  nombreInstitucion: string
}

export function VistaControlEvaluacion({ nombreInstitucion }: VistaControlEvaluacionProps) {
  const [secciones, setSecciones] = useState<Seccion[]>([])
  const [seccionSeleccionada, setSeccionSeleccionada] = useState<Seccion | null>(null)
  const [momentos, setMomentos] = useState<MomentoPedagogico[]>([])
  const [momentoActivo, setMomentoActivo] = useState<MomentoPedagogico | null>(null)

  const [planes, setPlanes] = useState<PlanEvaluacion[]>([])
  const [filas, setFilas] = useState<FilaCalificacionEstudiante[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardandoNota, setGuardandoNota] = useState<string | null>(null)

  // Modales
  const [estudianteParaBoleta, setEstudianteParaBoleta] = useState<EstudianteEnSeccion | null>(null)
  const [modalNuevoIndicadorAbierto, setModalNuevoIndicadorAbierto] = useState(false)

  // Cargar períodos, momentos y secciones iniciales
  useEffect(() => {
    let activo = true

    const inicializar = async () => {
      try {
        const periodo = await servicioAcademico.obtenerPeriodoActivo()
        if (!activo || !periodo) return

        const [listaMomentos, listaSecciones] = await Promise.all([
          servicioEvaluacion.obtenerMomentos(periodo.id),
          servicioAcademico.obtenerSecciones(periodo.id),
        ])

        if (!activo) return
        setMomentos(listaMomentos)
        const activoMom = listaMomentos.find((m) => m.esActivo) || listaMomentos[0] || null
        setMomentoActivo(activoMom)

        setSecciones(listaSecciones)
        const secInicial = listaSecciones.find((s) => s.grado?.orden === 5) || listaSecciones[0] || null
        setSeccionSeleccionada(secInicial)
      } catch (err) {
        console.error('Error al inicializar control de evaluación:', err)
      } finally {
        if (activo) {
          setCargando(false)
        }
      }
    }

    void inicializar()

    return () => {
      activo = false
    }
  }, [])

  // Cargar sábana de notas cuando cambie sección o momento
  useEffect(() => {
    let activo = true
    if (!seccionSeleccionada || !momentoActivo) return

    const secId = seccionSeleccionada.id
    const momId = momentoActivo.id

    const cargar = async () => {
      try {
        const res = await servicioEvaluacion.obtenerSabana(secId, momId)
        if (activo) {
          setPlanes(res.planes)
          setFilas(res.filas)
          setCargando(false)
        }
      } catch (err) {
        console.error('Error al cargar sábana de calificaciones:', err)
        if (activo) {
          setCargando(false)
        }
      }
    }

    void cargar()

    return () => {
      activo = false
    }
  }, [seccionSeleccionada, momentoActivo])

  const refrescarSabana = async () => {
    if (!seccionSeleccionada || !momentoActivo) return
    setCargando(true)
    try {
      const res = await servicioEvaluacion.obtenerSabana(seccionSeleccionada.id, momentoActivo.id)
      setPlanes(res.planes)
      setFilas(res.filas)
    } catch (err) {
      console.error('Error al cargar sábana de calificaciones:', err)
    } finally {
      setCargando(false)
    }
  }

  const handleCambiarCalificacion = async (
    planId: string,
    matriculaId: string,
    nota: EscalaPrimaria | EscalaInicial
  ) => {
    setGuardandoNota(`${planId}-${matriculaId}`)
    try {
      const esInicial = seccionSeleccionada?.grado?.nivel === 'inicial'
      await servicioEvaluacion.calificarIndicador({
        planEvaluacionId: planId,
        matriculaId,
        escalaPrimaria: esInicial ? undefined : (nota as EscalaPrimaria),
        escalaInicial: esInicial ? (nota as EscalaInicial) : undefined,
      })

      setFilas((prev) =>
        prev.map((f) => {
          if (f.matriculaId === matriculaId) {
            return {
              ...f,
              calificaciones: {
                ...f.calificaciones,
                [planId]: nota,
              },
            }
          }
          return f
        })
      )
    } catch (err) {
      console.error('Error al calificar:', err)
    } finally {
      setGuardandoNota(null)
    }
  }

  const handleImprimir = () => {
    window.print()
  }

  const esInicial = seccionSeleccionada?.grado?.nivel === 'inicial'

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Control de Evaluación y Boletas"
        subtitulo="Carga de calificaciones por proyectos de aprendizaje (P.A.), competencias e informes de rendimiento escolar."
        icono={ClipboardCheck}
        acciones={
          <div className="flex items-center gap-2 print:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={handleImprimir}
              disabled={cargando || filas.length === 0}
              className="h-8 gap-1.5 text-xs rounded-lg border-border/80"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir sábana</span>
            </Button>
            <Button
              size="sm"
              onClick={() => setModalNuevoIndicadorAbierto(true)}
              disabled={!seccionSeleccionada || !momentoActivo}
              className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>+ Nuevo Indicador</span>
            </Button>
          </div>
        }
      />

      {/* Barra de Filtros: Momento Pedagógico y Sección */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3.5 print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
              Momento Pedagógico (Lapso Oficial)
            </label>
            <div className="flex gap-1.5">
              {momentos.map((m) => {
                const activo = momentoActivo?.id === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMomentoActivo(m)}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-colors text-center border ${
                      activo
                        ? 'bg-foreground text-background border-foreground font-semibold shadow-xs'
                        : 'border-border/80 hover:bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>{m.nombre}</span>
                    {m.esActivo && (
                      <span className="ml-1 text-[10px] opacity-80 font-normal">• En curso</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
              Grado y Sección a Evaluar
            </label>
            <SelectEstilizado
              value={seccionSeleccionada?.id || ''}
              onChange={(e) => {
                const sec = secciones.find((s) => s.id === e.target.value) || null
                setSeccionSeleccionada(sec)
              }}
              aria-label="Seleccionar grado y sección"
            >
              {secciones.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.grado?.nombre} — Sección &quot;{s.letra}&quot; ({s.grado?.nivel === 'inicial' ? 'Inicial' : 'Primaria'} • {s.turno})
                </option>
              ))}
            </SelectEstilizado>
          </div>
        </div>

        {planes.length > 0 && planes[0].tituloProyecto && (
          <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-muted-foreground">Proyecto activo:</span>
              <span className="font-semibold text-foreground">{planes[0].tituloProyecto}</span>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono">
              {planes.length} {planes.length === 1 ? 'indicador' : 'indicadores'}
            </Badge>
          </div>
        )}
      </div>

      {/* Sábana de Notas / Matriz Interactiva */}
      {cargando ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
          Cargando sábana de calificaciones...
        </div>
      ) : filas.length === 0 ? (
        <EstadoVacio
          icono={FileSpreadsheet}
          titulo="No hay estudiantes en esta nómina"
          descripcion="Esta sección aún no posee alumnos matriculados en el período lectivo actual."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border/80 bg-card shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/20 text-muted-foreground uppercase font-medium text-[11px] border-b border-border/80">
              <tr>
                <th className="px-3 py-3 w-10 text-center">N°</th>
                <th className="px-3 py-3 w-28">Cédula / CE</th>
                <th className="px-4 py-3 min-w-[170px]">Apellidos y Nombres</th>

                {/* Columnas por cada indicador del plan */}
                {planes.map((p, idx) => (
                  <th key={p.id} className="px-2.5 py-3 min-w-[120px] text-center" title={p.indicador}>
                    <div className="text-[11px] font-bold text-foreground">Ind. {idx + 1}</div>
                    <div className="text-[9px] text-muted-foreground truncate max-w-[110px]">
                      {p.areaAprendizaje?.nombre || 'Área'}
                    </div>
                  </th>
                ))}

                <th className="px-3 py-3 w-16 text-center font-bold text-foreground">Literal</th>
                <th className="px-4 py-3 w-28 text-center print:hidden">Boleta MPPE</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/80">
              {filas.map((fila) => {
                const estParaBoleta: EstudianteEnSeccion = {
                  matriculaId: fila.matriculaId,
                  numeroLista: fila.numeroLista,
                  estudianteId: fila.estudianteId,
                  nombres: fila.nombres,
                  apellidos: fila.apellidos,
                  tipoDocumento: 'V',
                  numeroDocumento: fila.numeroDocumento,
                  fechaNacimiento: '',
                  genero: 'M',
                  condicion: 'regular',
                  estadoMatricula: 'inscrito',
                }

                return (
                  <tr key={fila.matriculaId} className="hover:bg-muted/40 transition-colors">
                    <td className="px-3 py-2.5 text-center font-mono font-medium text-muted-foreground">
                      {fila.numeroLista}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] font-medium text-foreground">
                      {fila.numeroDocumento}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-foreground">
                      {fila.apellidos}, {fila.nombres}
                    </td>

                    {/* Calificaciones por indicador */}
                    {planes.map((p) => {
                      const notaActual = fila.calificaciones[p.id]
                      const guardando = guardandoNota === `${p.id}-${fila.matriculaId}`

                      return (
                        <td key={p.id} className="px-2 py-2 text-center">
                          {guardando ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary mx-auto" />
                          ) : (
                            <select
                              value={notaActual || ''}
                              onChange={(e) =>
                                handleCambiarCalificacion(
                                  p.id,
                                  fila.matriculaId,
                                  e.target.value as EscalaPrimaria | EscalaInicial
                                )
                              }
                              aria-label={`Calificación para indicador ${p.indicador}`}
                              className={`h-7 w-11 rounded-md font-bold text-center text-xs shadow-2xs border transition-colors cursor-pointer ${
                                notaActual === 'A' || notaActual === 'C'
                                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                                  : notaActual === 'B' || notaActual === 'EP'
                                  ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30'
                                  : 'bg-background text-foreground border-input'
                              }`}
                            >
                              <option value="">-</option>
                              {esInicial ? (
                                <>
                                  <option value="C">C</option>
                                  <option value="EP">EP</option>
                                  <option value="I">I</option>
                                </>
                              ) : (
                                <>
                                  <option value="A">A</option>
                                  <option value="B">B</option>
                                  <option value="C">C</option>
                                  <option value="D">D</option>
                                  <option value="E">E</option>
                                </>
                              )}
                            </select>
                          )}
                        </td>
                      )
                    })}

                    <td className="px-3 py-2.5 text-center font-bold text-foreground">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-muted text-xs font-semibold">
                        {fila.literalGeneral || '-'}
                      </span>
                    </td>

                    <td className="px-4 py-2.5 text-center print:hidden">
                      <button
                        onClick={() => setEstudianteParaBoleta(estParaBoleta)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>Ver boleta</span>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modales */}
      {seccionSeleccionada && momentoActivo && modalNuevoIndicadorAbierto && (
        <ModalNuevoIndicador
          seccion={seccionSeleccionada}
          momento={momentoActivo}
          abierto={modalNuevoIndicadorAbierto}
          alCerrar={() => setModalNuevoIndicadorAbierto(false)}
          alCrearExitoso={() => {
            refrescarSabana()
          }}
        />
      )}

      {seccionSeleccionada && momentoActivo && estudianteParaBoleta && (
        <ModalBoletaEstudiante
          seccion={seccionSeleccionada}
          estudiante={estudianteParaBoleta}
          momento={momentoActivo}
          nombreInstitucion={nombreInstitucion}
          abierto={Boolean(estudianteParaBoleta)}
          alCerrar={() => setEstudianteParaBoleta(null)}
          alGuardar={() => {
            refrescarSabana()
          }}
        />
      )}
    </div>
  )
}
