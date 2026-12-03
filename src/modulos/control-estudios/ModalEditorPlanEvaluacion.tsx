import { useState } from 'react'
import {
  ClipboardList,
  Plus,
  Trash2,
  Paperclip,
  FileText,
  Link as LinkIcon,
  CheckCircle2,
  AlertTriangle,
  Send,
  Save,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { useControlEstudios } from './ContextoControlEstudios'
import { ASIGNATURAS_MOCK, SECCIONES_CONTROL_MOCK } from './datosMock'
import type {
  EvaluacionPlanMock,
  GuiaAdjuntaMock,
  PlanEvaluacionMock,
  EstadoPlanEvaluacion,
} from './tipos'

interface ModalEditorPlanEvaluacionProps {
  abierto: boolean
  alCerrar: () => void
  planInicial?: PlanEvaluacionMock | null
}

const TIPOS_EVALUACION_SECUNDARIA = [
  'Prueba escrita',
  'Taller práctico',
  'Proyecto',
  'Laboratorio',
  'Exposición',
  'Defensa oral',
  'Ensayo',
  'Examen integral',
]

const TIPOS_EVALUACION_PRIMARIA = [
  'Observación directa',
  'Portafolio',
  'Lista de cotejo',
  'Guía práctica',
  'Proyecto de aula',
  'Conversatorio',
]

function crearEvaluacionVacia(esPrimaria: boolean): EvaluacionPlanMock {
  return {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    titulo: '',
    tipo: esPrimaria ? 'Observación directa' : 'Prueba escrita',
    pesoPorcentaje: 25,
    fechaProgramada: new Date().toISOString().slice(0, 10),
    tema: '',
    observacion: '',
    competencia: '',
    guias: [],
  }
}

export function ModalEditorPlanEvaluacion({
  abierto,
  alCerrar,
  planInicial,
}: ModalEditorPlanEvaluacionProps) {
  const { filtros, guardarPlan, setHayCambiosSinGuardar } = useControlEstudios()

  const esEdicion = Boolean(planInicial)

  const seccionPorDefecto = planInicial
    ? SECCIONES_CONTROL_MOCK.find((s) => s.id === planInicial.seccionId)
    : filtros.seccionId !== 'todas'
      ? SECCIONES_CONTROL_MOCK.find((s) => s.id === filtros.seccionId)
      : SECCIONES_CONTROL_MOCK.find((s) =>
          filtros.nivel === 'todos' ? true : s.nivel === filtros.nivel
        )
  const seccionIdInicial = planInicial?.seccionId || seccionPorDefecto?.id || SECCIONES_CONTROL_MOCK[0].id
  const asigsIniciales = ASIGNATURAS_MOCK.filter((a) => a.seccionesIds.includes(seccionIdInicial))
  const asigPorDefecto = planInicial
    ? ASIGNATURAS_MOCK.find((a) => a.id === planInicial.asignaturaId)
    : filtros.asignaturaId !== 'todas' &&
        asigsIniciales.some((a) => a.id === filtros.asignaturaId)
      ? asigsIniciales.find((a) => a.id === filtros.asignaturaId)
      : asigsIniciales[0]

  const [seccionId, setSeccionId] = useState<string>(seccionIdInicial)
  const [asignaturaId, setAsignaturaId] = useState<string>(asigPorDefecto?.id || '')
  const [docenteNombre, setDocenteNombre] = useState<string>(
    planInicial?.docenteNombre || asigPorDefecto?.docenteNombre || seccionPorDefecto?.docenteGuia || ''
  )
  const [evaluaciones, setEvaluaciones] = useState<EvaluacionPlanMock[]>(() =>
    planInicial
      ? planInicial.evaluaciones.map((e) => ({ ...e, guias: [...e.guias] }))
      : [
          crearEvaluacionVacia(seccionPorDefecto?.nivel === 'primaria'),
          crearEvaluacionVacia(seccionPorDefecto?.nivel === 'primaria'),
        ]
  )
  const [errorForm, setErrorForm] = useState<string | null>(null)
  const [nuevoAdjuntoTitulo, setNuevoAdjuntoTitulo] = useState<Record<string, string>>({})

  const seccionActual = SECCIONES_CONTROL_MOCK.find((s) => s.id === seccionId)
  const esPrimaria = seccionActual?.nivel === 'primaria'
  const asignaturasCompatibles = ASIGNATURAS_MOCK.filter((a) => a.seccionesIds.includes(seccionId))
  const tiposEvaluacion = esPrimaria ? TIPOS_EVALUACION_PRIMARIA : TIPOS_EVALUACION_SECUNDARIA

  const sumaPonderacion = evaluaciones.reduce(
    (acc, ev) => acc + (Number(ev.pesoPorcentaje) || 0),
    0
  )
  const diferencia100 = 100 - sumaPonderacion
  const ponderacionExacta = sumaPonderacion === 100

  const marcarCambio = () => {
    setHayCambiosSinGuardar(true)
    if (errorForm) setErrorForm(null)
  }

  const handleCambiarSeccion = (nuevoSecId: string) => {
    setSeccionId(nuevoSecId)
    const asigs = ASIGNATURAS_MOCK.filter((a) => a.seccionesIds.includes(nuevoSecId))
    const primera = asigs[0]
    setAsignaturaId(primera?.id || '')
    setDocenteNombre(primera?.docenteNombre || '')
    marcarCambio()
  }

  const handleCambiarAsignatura = (nuevoAsigId: string) => {
    setAsignaturaId(nuevoAsigId)
    const asig = ASIGNATURAS_MOCK.find((a) => a.id === nuevoAsigId)
    if (asig) setDocenteNombre(asig.docenteNombre)
    marcarCambio()
  }

  const actualizarEvaluacion = (id: string, parcial: Partial<EvaluacionPlanMock>) => {
    setEvaluaciones((prev) => prev.map((ev) => (ev.id === id ? { ...ev, ...parcial } : ev)))
    marcarCambio()
  }

  const agregarEvaluacion = () => {
    setEvaluaciones((prev) => [...prev, crearEvaluacionVacia(esPrimaria)])
    marcarCambio()
  }

  const eliminarEvaluacion = (id: string) => {
    if (evaluaciones.length <= 1) return
    setEvaluaciones((prev) => prev.filter((ev) => ev.id !== id))
    marcarCambio()
  }

  const agregarGuia = (evId: string) => {
    const nombre = (nuevoAdjuntoTitulo[evId] || '').trim() || `Guía_Estudio_${evaluaciones.length}.pdf`
    const nuevaGuia: GuiaAdjuntaMock = {
      id: `g-${Date.now()}`,
      nombreArchivo: nombre.includes('.') ? nombre : `${nombre}.pdf`,
      tamano: '420 KB',
      tipo: nombre.startsWith('http') ? 'enlace' : nombre.endsWith('.doc') || nombre.endsWith('.docx') ? 'doc' : 'pdf',
    }
    setEvaluaciones((prev) =>
      prev.map((ev) => (ev.id === evId ? { ...ev, guias: [...ev.guias, nuevaGuia] } : ev))
    )
    setNuevoAdjuntoTitulo((prev) => ({ ...prev, [evId]: '' }))
    marcarCambio()
  }

  const eliminarGuia = (evId: string, guiaId: string) => {
    setEvaluaciones((prev) =>
      prev.map((ev) =>
        ev.id === evId ? { ...ev, guias: ev.guias.filter((g) => g.id !== guiaId) } : ev
      )
    )
    marcarCambio()
  }

  const intentarGuardar = (nuevoEstado: EstadoPlanEvaluacion) => {
    if (!seccionId || !asignaturaId) {
      setErrorForm('Debes seleccionar una sección y una asignatura.')
      return
    }

    const evaluacionesValidas = evaluaciones.every(
      (ev) => ev.titulo.trim() !== '' && ev.tema.trim() !== '' && ev.pesoPorcentaje > 0
    )
    if (!evaluacionesValidas) {
      setErrorForm('Todas las evaluaciones deben tener título, tema y un peso mayor a 0%.')
      return
    }

    if (nuevoEstado === 'en_revision' && !ponderacionExacta) {
      setErrorForm(
        `Para enviar a revisión de Control de Estudios, la suma de ponderaciones debe ser exactamente 100% (actual: ${sumaPonderacion}%).`
      )
      return
    }

    const planGuardado: PlanEvaluacionMock = {
      id: planInicial?.id || `plan-${Date.now()}`,
      anoEscolarId: planInicial?.anoEscolarId || filtros.anoEscolarId,
      lapsoId: planInicial?.lapsoId || filtros.lapsoId,
      nivel: seccionActual?.nivel || 'secundaria',
      seccionId,
      asignaturaId,
      docenteNombre: docenteNombre.trim() || 'Docente asignado',
      estado: nuevoEstado,
      actualizadoEn: new Date().toISOString().slice(0, 10),
      comentarioRevision:
        nuevoEstado === 'en_revision' ? undefined : planInicial?.comentarioRevision,
      evaluaciones,
    }

    guardarPlan(planGuardado)
    setHayCambiosSinGuardar(false)
    alCerrar()
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={() => {
        setHayCambiosSinGuardar(false)
        alCerrar()
      }}
      titulo={esEdicion ? 'Editar plan de evaluación' : 'Nuevo plan de evaluación'}
      descripcion={
        esPrimaria
          ? 'Planificación por competencias, estrategias evaluativas, ponderación y guías de estudio.'
          : 'Define las evaluaciones del lapso, ponderación porcentual al 100% y guías adjuntas.'
      }
      icono={ClipboardList}
      tamano="xl"
      pie={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2 text-xs">
            {ponderacionExacta ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Ponderación completa: 100%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium tabular-nums">
                <AlertTriangle className="h-3.5 w-3.5" />
                Total actual: {sumaPonderacion}% (
                {diferencia100 > 0 ? `faltan ${diferencia100}%` : `excede ${Math.abs(diferencia100)}%`})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => intentarGuardar('borrador')}
              className="h-8 gap-1.5 text-xs rounded-lg"
            >
              <Save className="h-3.5 w-3.5" />
              Guardar borrador
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => intentarGuardar('en_revision')}
              className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
            >
              <Send className="h-3.5 w-3.5" />
              Enviar a revisión
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {errorForm && <BannerAlerta tipo="error" mensaje={errorForm} />}

        {planInicial?.estado === 'observado' && planInicial.comentarioRevision && (
          <BannerAlerta
            tipo="aviso"
            titulo="Observación de Control de Estudios"
            mensaje={planInicial.comentarioRevision}
          />
        )}

        {/* Contexto del plan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <CampoFormulario etiqueta="Grado y Sección" requerido>
            <SelectEstilizado
              value={seccionId}
              onChange={(e) => handleCambiarSeccion(e.target.value)}
              disabled={esEdicion}
            >
              {SECCIONES_CONTROL_MOCK.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.gradoNombre} &ldquo;{s.letra}&rdquo; ({s.nivel === 'primaria' ? 'Primaria' : 'Secundaria'})
                </option>
              ))}
            </SelectEstilizado>
          </CampoFormulario>

          <CampoFormulario etiqueta="Asignatura / Área" requerido>
            <SelectEstilizado
              value={asignaturaId}
              onChange={(e) => handleCambiarAsignatura(e.target.value)}
              disabled={esEdicion}
            >
              {asignaturasCompatibles.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre} ({a.codigo})
                </option>
              ))}
            </SelectEstilizado>
          </CampoFormulario>

          <CampoFormulario etiqueta="Docente responsable" requerido>
            <Input
              value={docenteNombre}
              onChange={(e) => {
                setDocenteNombre(e.target.value)
                marcarCambio()
              }}
              placeholder="Ej. Prof. Gabriel Torres"
              className="h-9 text-xs"
            />
          </CampoFormulario>
        </div>

        {/* Barra visual de ponderación */}
        <div className="rounded-xl border border-border/80 bg-muted/25 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Distribución de ponderación del lapso
            </span>
            <span
              className={`font-semibold tabular-nums ${
                ponderacionExacta
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : sumaPonderacion > 100
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {sumaPonderacion}% / 100%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                ponderacionExacta
                  ? 'bg-emerald-500'
                  : sumaPonderacion > 100
                    ? 'bg-red-500'
                    : 'bg-amber-500'
              }`}
              style={{ width: `${Math.min(100, sumaPonderacion)}%` }}
            />
          </div>
        </div>

        {/* Listado de evaluaciones */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Evaluaciones ({evaluaciones.length})
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={agregarEvaluacion}
              className="h-7 gap-1 text-xs rounded-lg"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar evaluación
            </Button>
          </div>

          {evaluaciones.map((ev, idx) => (
            <div
              key={ev.id}
              className="rounded-xl border border-border/80 bg-card p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground tabular-nums">
                  Evaluación #{idx + 1}
                </span>
                {evaluaciones.length > 1 && (
                  <button
                    type="button"
                    onClick={() => eliminarEvaluacion(ev.id)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                    Quitar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <CampoFormulario etiqueta="Título de la evaluación" requerido>
                    <Input
                      value={ev.titulo}
                      onChange={(e) => actualizarEvaluacion(ev.id, { titulo: e.target.value })}
                      placeholder={
                        esPrimaria
                          ? 'Ej. Lectura comprensiva de fábulas'
                          : 'Ej. Prueba escrita: Ecuaciones'
                      }
                      className="h-9 text-xs"
                    />
                  </CampoFormulario>
                </div>

                <div className="sm:col-span-3">
                  <CampoFormulario etiqueta="Estrategia / Tipo">
                    <SelectEstilizado
                      value={ev.tipo}
                      onChange={(e) => actualizarEvaluacion(ev.id, { tipo: e.target.value })}
                    >
                      {tiposEvaluacion.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </SelectEstilizado>
                  </CampoFormulario>
                </div>

                <div className="sm:col-span-2">
                  <CampoFormulario etiqueta="Peso %" requerido>
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      value={ev.pesoPorcentaje}
                      onChange={(e) =>
                        actualizarEvaluacion(ev.id, {
                          pesoPorcentaje: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                        })
                      }
                      className="h-9 text-xs tabular-nums"
                    />
                  </CampoFormulario>
                </div>

                <div className="sm:col-span-2">
                  <CampoFormulario etiqueta="Fecha">
                    <Input
                      type="date"
                      value={ev.fechaProgramada}
                      onChange={(e) =>
                        actualizarEvaluacion(ev.id, { fechaProgramada: e.target.value })
                      }
                      className="h-9 text-xs tabular-nums"
                    />
                  </CampoFormulario>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CampoFormulario etiqueta="Tema / Contenido" requerido>
                  <Input
                    value={ev.tema}
                    onChange={(e) => actualizarEvaluacion(ev.id, { tema: e.target.value })}
                    placeholder="Contenidos a evaluar en esta actividad"
                    className="h-9 text-xs"
                  />
                </CampoFormulario>

                <CampoFormulario
                  etiqueta={esPrimaria ? 'Competencia e indicador' : 'Observaciones / Recursos'}
                >
                  <TextareaEstilizado
                    rows={1}
                    value={esPrimaria ? ev.competencia || '' : ev.observacion || ''}
                    onChange={(e) =>
                      actualizarEvaluacion(
                        ev.id,
                        esPrimaria
                          ? { competencia: e.target.value }
                          : { observacion: e.target.value }
                      )
                    }
                    placeholder={
                      esPrimaria
                        ? 'Competencia del grado esperada...'
                        : 'Criterios, materiales o lineamientos...'
                    }
                    className="min-h-[36px] py-2 text-xs"
                  />
                </CampoFormulario>
              </div>

              {/* Guías de estudio adjuntas */}
              <div className="pt-2 border-t border-border/50 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <Paperclip className="h-3 w-3" />
                    Guías de estudio adjuntas ({ev.guias.length})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={nuevoAdjuntoTitulo[ev.id] || ''}
                      onChange={(e) =>
                        setNuevoAdjuntoTitulo((prev) => ({ ...prev, [ev.id]: e.target.value }))
                      }
                      placeholder="Nombre archivo o enlace (ej. Guía_Tema1.pdf)"
                      className="h-7 w-52 text-[11px]"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => agregarGuia(ev.id)}
                      className="h-7 px-2 text-[11px] rounded-md"
                    >
                      Adjuntar
                    </Button>
                  </div>
                </div>

                {ev.guias.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {ev.guias.map((g) => (
                      <span
                        key={g.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/40 px-2 py-1 text-[11px] text-foreground"
                      >
                        {g.tipo === 'enlace' ? (
                          <LinkIcon className="h-3 w-3 text-muted-foreground" />
                        ) : (
                          <FileText className="h-3 w-3 text-muted-foreground" />
                        )}
                        <span className="max-w-[180px] truncate">{g.nombreArchivo}</span>
                        <span className="text-[10px] text-muted-foreground tabular-nums">
                          ({g.tamano})
                        </span>
                        <button
                          type="button"
                          onClick={() => eliminarGuia(ev.id, g.id)}
                          className="ml-0.5 text-muted-foreground hover:text-destructive"
                          aria-label="Eliminar guía"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DialogoBase>
  )
}
