import { useState, useEffect } from 'react'
import {
  CalendarCheck2,
  BookOpen,
  Loader2,
  CheckCheck,
  Plus,
  Eye,
  EyeOff,
  Save,
  History,
  MessageSquare,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { PestanasSubrayadas, type ItemPestana } from '@/components/ui/pestanas-subrayadas'
import { FranjaMetricas, type ItemMetrica } from '@/components/ui/franja-metricas'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { servicioAcademico } from '@/servicios/academico'
import { servicioAsistencia } from '@/servicios/asistencia'
import type { Seccion, EstudianteEnSeccion } from '@/tipos/academico'
import {
  ETIQUETAS_ASISTENCIA,
  ETIQUETAS_LIBRO_VIDA,
  type EstadoAsistencia,
  type ResumenJornada,
  type RegistroLibroVida,
  type ResumenAsistencia,
} from '@/tipos/asistencia'
import { ModalNuevoRegistroLibroVida } from './ModalNuevoRegistroLibroVida'

type Pestana = 'lista' | 'historial' | 'libro'
type MapaAsistencia = Record<string, { estado: EstadoAsistencia; observacion: string }>

const hoy = () => new Date().toISOString().slice(0, 10)

function TarjetaResumen({ resumen }: { resumen: ResumenAsistencia | null }) {
  if (!resumen) return null
  const metricas: ItemMetrica[] = [
    {
      etiqueta: 'Jornadas de clase',
      valor: String(resumen.totalJornadas),
      detalle: 'Días con registro',
      ayuda: 'Total de días escolares impartidos.',
    },
    {
      etiqueta: 'Asistencias',
      valor: String(resumen.presentes),
      detalle: `${resumen.totalJornadas ? Math.round((resumen.presentes / resumen.totalJornadas) * 100) : 0}% de asistencia`,
      ayuda: 'Días asistidos en el plantel.',
    },
    {
      etiqueta: 'Retardos',
      valor: String(resumen.retardos),
      detalle: 'Llegadas tarde registradas',
      ayuda: 'Llegadas posteriores a la hora de entrada.',
    },
    {
      etiqueta: 'Inasistencias',
      valor: String(resumen.inasistenciasJustificadas + resumen.inasistenciasInjustificadas),
      detalle: `${resumen.inasistenciasJustificadas} justif. / ${resumen.inasistenciasInjustificadas} injustif.`,
      ayuda: 'Faltas acumuladas en el año lectivo.',
    },
  ]
  return <FranjaMetricas metricas={metricas} />
}

function LineaTiempo({
  registros,
  mostrarVisibilidad,
}: {
  registros: RegistroLibroVida[]
  mostrarVisibilidad: boolean
}) {
  if (registros.length === 0) {
    return (
      <EstadoVacio
        icono={BookOpen}
        titulo="Sin registros conductuales"
        descripcion="No se han registrado incidencias, felicitaciones u observaciones conductuales para este alumno."
      />
    )
  }
  return (
    <ol className="space-y-3 border-l-2 border-border/80 pl-4 py-2">
      {registros.map((r) => (
        <li
          key={r.id}
          className="relative rounded-2xl border border-border/80 bg-card p-4 space-y-2 shadow-xs"
        >
          <span className="absolute -left-[23px] top-5 h-2.5 w-2.5 rounded-full bg-foreground" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-[11px] px-2.5 py-0.5 rounded-full border font-medium ${ETIQUETAS_LIBRO_VIDA[r.categoria].color}`}
            >
              {ETIQUETAS_LIBRO_VIDA[r.categoria].titulo}
            </span>
            <span className="text-xs text-muted-foreground font-mono">{r.fecha}</span>
          </div>
          <h4 className="text-sm font-semibold text-foreground">{r.titulo}</h4>
          <p className="text-xs text-muted-foreground leading-relaxed">{r.descripcion}</p>
          {r.acuerdosCompromisos && (
            <p className="text-xs rounded-xl bg-muted/30 border border-border/60 p-2.5 text-foreground">
              <strong className="font-semibold">Acuerdos:</strong> {r.acuerdosCompromisos}
            </p>
          )}
          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
            <span>Registrado por {r.creadoPorNombre}</span>
            {mostrarVisibilidad && (
              <span className="flex items-center gap-1 print:hidden">
                {r.visibleRepresentante ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                {r.visibleRepresentante ? 'Visible al representante' : 'Solo personal'}
              </span>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

function PanelPersonal() {
  const { usuario } = useAutenticacion()
  const [secciones, setSecciones] = useState<Seccion[]>([])
  const [seccionId, setSeccionId] = useState('')
  const [fecha, setFecha] = useState(hoy())
  const [pestana, setPestana] = useState<Pestana>('lista')
  const [recarga, setRecarga] = useState(0)

  const [estudiantes, setEstudiantes] = useState<EstudianteEnSeccion[]>([])
  const [mapa, setMapa] = useState<MapaAsistencia>({})
  const [materia, setMateria] = useState('')
  const [actividades, setActividades] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [historial, setHistorial] = useState<ResumenJornada[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null)

  const [matriculaSel, setMatriculaSel] = useState('')
  const [registros, setRegistros] = useState<RegistroLibroVida[]>([])
  const [resumen, setResumen] = useState<ResumenAsistencia | null>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [observacionesExpandidas, setObservacionesExpandidas] = useState<Record<string, boolean>>({})

  const seccion = secciones.find((s) => s.id === seccionId) || null
  const estSel = estudiantes.find((e) => e.matriculaId === matriculaSel) || null

  useEffect(() => {
    let activo = true
    const init = async () => {
      const periodo = await servicioAcademico.obtenerPeriodoActivo()
      if (!activo || !periodo) return
      const lista = await servicioAcademico.obtenerSecciones(periodo.id)
      if (!activo) return
      setSecciones(lista)
      setSeccionId((lista.find((s) => s.grado?.orden === 5) || lista[0])?.id || '')
    }
    void init()
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    let activo = true
    if (!seccionId) return
    const cargar = async () => {
      try {
        const [lista, { jornada, asistencias }, hist] = await Promise.all([
          servicioAcademico.obtenerEstudiantesSeccion(seccionId),
          servicioAsistencia.obtenerJornada(seccionId, fecha),
          servicioAsistencia.obtenerHistorial(seccionId),
        ])
        if (!activo) return
        const previo = new Map(asistencias.map((a) => [a.matriculaId, a]))
        const nuevo: MapaAsistencia = {}
        lista.forEach((e) => {
          const a = previo.get(e.matriculaId)
          nuevo[e.matriculaId] = {
            estado: a?.estado || 'presente',
            observacion: a?.observacion || '',
          }
        })
        setEstudiantes(lista)
        setMapa(nuevo)
        setMateria(jornada?.materiaVista || '')
        setActividades(jornada?.actividadesRealizadas || '')
        setObservaciones(jornada?.observacionesGenerales || '')
        setHistorial(hist)
        setMatriculaSel((prev) =>
          lista.some((e) => e.matriculaId === prev) ? prev : lista[0]?.matriculaId || ''
        )
      } catch (err) {
        console.error('Error al cargar asistencia:', err)
      } finally {
        if (activo) setCargando(false)
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [seccionId, fecha, recarga])

  useEffect(() => {
    let activo = true
    if (!matriculaSel) return
    const cargar = async () => {
      const [r, s] = await Promise.all([
        servicioAsistencia.obtenerLibroVida(matriculaSel),
        servicioAsistencia.obtenerResumen(matriculaSel),
      ])
      if (!activo) return
      setRegistros(r)
      setResumen(s)
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [matriculaSel, recarga])

  const refrescar = () => setRecarga((n) => n + 1)

  const marcarTodos = () =>
    setMapa((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([k, v]) => [k, { ...v, estado: 'presente' as const }])
      )
    )

  const handleGuardar = async () => {
    setGuardando(true)
    const res = await servicioAsistencia.guardarJornada({
      seccionId,
      fecha,
      materiaVista: materia,
      actividades,
      observaciones,
      asistencias: estudiantes.map((e) => ({
        matriculaId: e.matriculaId,
        estudianteId: e.estudianteId,
        estado: mapa[e.matriculaId]?.estado || 'presente',
        observacion: mapa[e.matriculaId]?.observacion || '',
      })),
    })
    setGuardando(false)
    setMensaje({ ok: res.exito, texto: res.mensaje })
    setTimeout(() => setMensaje(null), 3500)
    if (res.exito) refrescar()
  }

  const itemsPestanas: ItemPestana<Pestana>[] = [
    { id: 'lista', label: 'Pase de Lista y Materia Vista', icono: CalendarCheck2 },
    { id: 'historial', label: 'Historial de Jornadas', icono: History },
    { id: 'libro', label: 'Libro de Vida e Incidencias', icono: BookOpen },
  ]

  const totalPresentes = Object.values(mapa).filter((m) => m.estado === 'presente').length
  const totalInasistencias = Object.values(mapa).filter((m) =>
    m.estado.startsWith('inasistencia')
  ).length

  return (
    <div className="space-y-6">
      {/* Controles de Salón y Fecha */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3.5 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
              Salón / Sección Escolar
            </label>
            <SelectEstilizado
              value={seccionId}
              onChange={(e) => setSeccionId(e.target.value)}
              aria-label="Seleccionar sección"
            >
              {secciones.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.grado?.nombre} — Sección &quot;{s.letra}&quot; (Turno {s.turno})
                </option>
              ))}
            </SelectEstilizado>
          </div>

          <div>
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
              Fecha de la Jornada
            </label>
            <Input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="h-9 rounded-lg text-xs"
            />
          </div>
        </div>
      </div>

      <PestanasSubrayadas
        pestanas={itemsPestanas}
        activa={pestana}
        alCambiar={(id) => setPestana(id)}
      />

      {mensaje && (
        <BannerAlerta
          tipo={mensaje.ok ? 'exito' : 'error'}
          mensaje={mensaje.texto}
        />
      )}

      {cargando ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
          Cargando registro de asistencia...
        </div>
      ) : (
        <>
          {pestana === 'lista' && (
            <div className="space-y-6">
              {/* Barra de estado rápido del día */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    {estudiantes.length} alumnos
                  </span>
                  <span className="text-muted-foreground text-xs">•</span>
                  <span className="text-xs text-emerald-600 font-medium">
                    {totalPresentes} presentes
                  </span>
                  {totalInasistencias > 0 && (
                    <>
                      <span className="text-muted-foreground text-xs">•</span>
                      <span className="text-xs text-destructive font-medium">
                        {totalInasistencias} inasistencias
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 print:hidden">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={marcarTodos}
                    className="h-8 gap-1.5 text-xs rounded-lg border-border/80"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Marcar todos presentes</span>
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleGuardar}
                    disabled={guardando}
                    className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium"
                  >
                    {guardando ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    <span>Guardar asistencia</span>
                  </Button>
                </div>
              </div>

              {/* Pase de lista con divulgación progresiva */}
              <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/20 border-b border-border/80 text-muted-foreground font-medium uppercase text-[11px]">
                      <tr>
                        <th className="px-3 py-3 w-10 text-center">N°</th>
                        <th className="px-4 py-3 min-w-[180px]">Apellidos y Nombres</th>
                        <th className="px-4 py-3 text-center">Estado de Asistencia</th>
                        <th className="px-4 py-3 w-12 text-center print:hidden">Nota</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/80">
                      {estudiantes.map((est) => {
                        const actual = mapa[est.matriculaId]?.estado || 'presente'
                        const obs = mapa[est.matriculaId]?.observacion || ''
                        const expandida =
                          observacionesExpandidas[est.matriculaId] || Boolean(obs.trim())

                        return (
                          <tr key={est.matriculaId} className="hover:bg-muted/40 transition-colors">
                            <td className="px-3 py-3 text-center font-mono font-medium text-muted-foreground">
                              {est.numeroLista}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-foreground">
                                {est.apellidos}, {est.nombres}
                              </p>
                              <p className="text-[11px] text-muted-foreground font-mono">
                                {est.numeroDocumento}
                              </p>
                              {expandida && (
                                <div className="mt-2 print:hidden">
                                  <Input
                                    value={obs}
                                    placeholder="Observación o motivo de inasistencia/retardo..."
                                    onChange={(e) =>
                                      setMapa((prev) => ({
                                        ...prev,
                                        [est.matriculaId]: {
                                          estado: actual,
                                          observacion: e.target.value,
                                        },
                                      }))
                                    }
                                    className="h-7 text-[11px] rounded-lg"
                                  />
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-1">
                                {(
                                  [
                                    'presente',
                                    'retardo',
                                    'inasistencia_justificada',
                                    'inasistencia_injustificada',
                                  ] as EstadoAsistencia[]
                                ).map((st) => {
                                  const activo = actual === st
                                  const labels: Record<EstadoAsistencia, string> = {
                                    presente: 'P',
                                    retardo: 'R',
                                    inasistencia_justificada: 'IJ',
                                    inasistencia_injustificada: 'II',
                                  }
                                  return (
                                    <button
                                      key={st}
                                      type="button"
                                      title={ETIQUETAS_ASISTENCIA[st].larga}
                                      onClick={() => {
                                        setMapa((prev) => ({
                                          ...prev,
                                          [est.matriculaId]: {
                                            ...prev[est.matriculaId],
                                            estado: st,
                                          },
                                        }))
                                        if (st !== 'presente') {
                                          setObservacionesExpandidas((prev) => ({
                                            ...prev,
                                            [est.matriculaId]: true,
                                          }))
                                        }
                                      }}
                                      className={`h-7 px-2.5 rounded-lg text-xs font-semibold transition-all ${
                                        activo
                                          ? st === 'presente'
                                            ? 'bg-emerald-600 text-white shadow-xs'
                                            : st === 'retardo'
                                            ? 'bg-amber-600 text-white shadow-xs'
                                            : 'bg-destructive text-white shadow-xs'
                                          : 'bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground'
                                      }`}
                                    >
                                      {labels[st]}
                                    </button>
                                  )
                                })}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center print:hidden">
                              <button
                                type="button"
                                title="Agregar observación o justificación"
                                onClick={() =>
                                  setObservacionesExpandidas((prev) => ({
                                    ...prev,
                                    [est.matriculaId]: !prev[est.matriculaId],
                                  }))
                                }
                                className={`rounded-lg p-1.5 transition-colors ${
                                  obs.trim()
                                    ? 'text-primary bg-primary/10'
                                    : 'text-muted-foreground/60 hover:text-foreground hover:bg-muted'
                                }`}
                              >
                                <MessageSquare className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Registro de Materia Vista y Diario de Clase */}
              <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Diario de Clase — Materia Vista</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Contenido curricular impartido y actividades realizadas en la jornada escolar.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-medium text-foreground block">
                      Materia y Contenido Visto
                    </label>
                    <TextareaEstilizado
                      rows={3}
                      value={materia}
                      onChange={(e) => setMateria(e.target.value)}
                      placeholder="Ej. Matemática: Resolución de problemas de adición y sustracción con números decimales..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-medium text-foreground block">
                      Actividades Realizadas
                    </label>
                    <TextareaEstilizado
                      rows={3}
                      value={actividades}
                      onChange={(e) => setActividades(e.target.value)}
                      placeholder="Ej. Ejercicios en pizarra, trabajo grupal con material concreto y guía pedagógica..."
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-foreground block">
                    Observaciones Generales de la Jornada
                  </label>
                  <TextareaEstilizado
                    rows={2}
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder="Incidencias generales, eventos climáticos o acuerdos grupales del día..."
                  />
                </div>
              </div>
            </div>
          )}

          {pestana === 'historial' && (
            <div className="space-y-4">
              {historial.length === 0 ? (
                <EstadoVacio
                  icono={History}
                  titulo="Sin jornadas registradas"
                  descripcion="Las jornadas de clase guardadas para este salón aparecerán listadas cronológicamente aquí."
                />
              ) : (
                <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/20 border-b border-border/80 text-muted-foreground font-medium uppercase text-[11px]">
                        <tr>
                          <th className="px-5 py-3">Fecha</th>
                          <th className="px-4 py-3">Materia Vista</th>
                          <th className="px-4 py-3 text-center">Presentes</th>
                          <th className="px-4 py-3 text-center">Inasistencias</th>
                          <th className="px-5 py-3 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/80">
                        {historial.map((j) => (
                          <tr key={j.id} className="hover:bg-muted/40 transition-colors">
                            <td className="px-5 py-3.5 font-mono text-muted-foreground whitespace-nowrap">
                              {j.fecha}
                            </td>
                            <td className="px-4 py-3.5 max-w-md">
                              <p className="font-semibold text-foreground truncate">
                                {j.materiaVista || 'Sin registrar'}
                              </p>
                              {j.actividadesRealizadas && (
                                <p className="text-[11px] text-muted-foreground truncate">
                                  {j.actividadesRealizadas}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-center font-semibold text-emerald-600">
                              {j.presentes}
                            </td>
                            <td className="px-4 py-3.5 text-center font-semibold text-destructive">
                              {j.inasistencias}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setFecha(j.fecha)
                                  setPestana('lista')
                                }}
                                className="h-7 text-[11px] rounded-lg border-border/80"
                              >
                                Ver jornada
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {pestana === 'libro' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 max-w-sm">
                  <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
                    Seleccionar Alumno
                  </label>
                  <SelectEstilizado
                    value={matriculaSel}
                    onChange={(e) => setMatriculaSel(e.target.value)}
                  >
                    {estudiantes.map((e) => (
                      <option key={e.matriculaId} value={e.matriculaId}>
                        {e.apellidos}, {e.nombres} ({e.numeroDocumento})
                      </option>
                    ))}
                  </SelectEstilizado>
                </div>

                <Button
                  size="sm"
                  onClick={() => setModalAbierto(true)}
                  disabled={!estSel}
                  className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium shrink-0 self-end"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Nuevo registro</span>
                </Button>
              </div>

              <TarjetaResumen resumen={resumen} />
              <LineaTiempo registros={registros} mostrarVisibilidad />
            </div>
          )}
        </>
      )}

      {modalAbierto && estSel && seccion && usuario && (
        <ModalNuevoRegistroLibroVida
          institucionId={seccion.institucionId}
          periodoLectivoId={seccion.periodoLectivoId}
          matriculaId={estSel.matriculaId}
          estudianteId={estSel.estudianteId}
          nombreEstudiante={`${estSel.apellidos}, ${estSel.nombres}`}
          creadoPor={usuario.id}
          alCerrar={() => setModalAbierto(false)}
          alGuardar={refrescar}
        />
      )}
    </div>
  )
}

function PanelFamilia() {
  const [hijos, setHijos] = useState<{ matriculaId: string; nombre: string }[]>([])
  const [sel, setSel] = useState('')
  const [registros, setRegistros] = useState<RegistroLibroVida[]>([])
  const [resumen, setResumen] = useState<ResumenAsistencia | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    const init = async () => {
      try {
        const lista = await servicioAsistencia.obtenerMisMatriculas()
        if (!activo) return
        setHijos(lista)
        setSel(lista[0]?.matriculaId || '')
      } finally {
        if (activo) setCargando(false)
      }
    }
    void init()
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    let activo = true
    if (!sel) return
    const cargar = async () => {
      const [r, s] = await Promise.all([
        servicioAsistencia.obtenerLibroVida(sel),
        servicioAsistencia.obtenerResumen(sel),
      ])
      if (!activo) return
      setRegistros(r)
      setResumen(s)
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [sel])

  if (cargando) {
    return (
      <div className="py-20 text-center text-xs text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
        Cargando expediente escolar...
      </div>
    )
  }

  if (hijos.length === 0) {
    return (
      <EstadoVacio
        icono={BookOpen}
        titulo="Sin alumnos vinculados"
        descripcion="No hay estudiantes inscritos vinculados a tu cuenta en el período activo."
      />
    )
  }

  return (
    <div className="space-y-6">
      {hijos.length > 1 && (
        <div className="max-w-xs">
          <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
            Seleccionar Estudiante
          </label>
          <SelectEstilizado
            value={sel}
            onChange={(e) => setSel(e.target.value)}
            aria-label="Seleccionar estudiante"
          >
            {hijos.map((h) => (
              <option key={h.matriculaId} value={h.matriculaId}>
                {h.nombre}
              </option>
            ))}
          </SelectEstilizado>
        </div>
      )}

      {hijos.length === 1 && (
        <h2 className="text-base font-semibold text-foreground">{hijos[0].nombre}</h2>
      )}

      <TarjetaResumen resumen={resumen} />
      <LineaTiempo registros={registros} mostrarVisibilidad={false} />
    </div>
  )
}

export function VistaAsistenciaLibroVida() {
  const { rolActivo } = useAutenticacion()
  const esPersonal = rolActivo === 'admin' || rolActivo === 'coordinador' || rolActivo === 'profesor'

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo={esPersonal ? 'Asistencia, Materia Vista y Libro de Vida' : 'Asistencia y Libro de Vida'}
        subtitulo={
          esPersonal
            ? 'Pase de lista diario por bloque, diario de clases y expediente conductual del alumno.'
            : 'Consulta de inasistencias justificadas/injustificadas y libro de vida de tus representados.'
        }
        icono={CalendarCheck2}
      />

      {esPersonal ? <PanelPersonal /> : <PanelFamilia />}
    </div>
  )
}
