import { useState, useMemo } from 'react'
import {
  PenLine,
  Save,
  Send,
  Users,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { FranjaMetricas, type ItemMetrica } from '@/components/ui/franja-metricas'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { BarraSelectoresControlEstudios } from './BarraSelectoresControlEstudios'
import { useControlEstudios } from './ContextoControlEstudios'
import { ASIGNATURAS_MOCK, SECCIONES_CONTROL_MOCK } from './datosMock'
import { DrawerComentarioNota, ModalComentarioGrupal } from './DrawerComentarioNota'
import type {
  EstudianteControlMock,
  LiteralPrimaria,
  NivelLogroIndicador,
  PlanEvaluacionMock,
} from './tipos'

type FiltroEstadoNota = 'todos' | 'pendientes' | 'riesgo' | 'publicados'

const LITERALES_PRIMARIA: { valor: LiteralPrimaria; titulo: string; clase: string }[] = [
  { valor: 'A', titulo: 'Consolidado sobresaliente', clase: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' },
  { valor: 'B', titulo: 'Alcanzó competencias', clase: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  { valor: 'C', titulo: 'En proceso esperado', clase: 'border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-400' },
  { valor: 'D', titulo: 'Requiere refuerzo', clase: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  { valor: 'E', titulo: 'Sin consolidar', clase: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400' },
]

const LOGROS_CICLO: NivelLogroIndicador[] = ['consolidado', 'en_proceso', 'iniciado', 'pendiente']

const ETIQUETA_LOGRO: Record<NivelLogroIndicador, { corto: string; largo: string; clase: string }> = {
  consolidado: {
    corto: 'C',
    largo: 'Consolidado',
    clase: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  },
  en_proceso: {
    corto: 'EP',
    largo: 'En proceso',
    clase: 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400',
  },
  iniciado: {
    corto: 'I',
    largo: 'Iniciado',
    clase: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  },
  pendiente: {
    corto: '—',
    largo: 'Pendiente',
    clase: 'border-border bg-muted/50 text-muted-foreground',
  },
}

function calcularDefinitivaSecundaria(
  plan: PlanEvaluacionMock,
  notasPorEvaluacion: Record<string, number | null>
): { definitiva: number | null; pesoEvaluado: number; pendientes: number } {
  let acumulado = 0
  let pesoEvaluado = 0
  let pendientes = 0

  for (const ev of plan.evaluaciones) {
    const nota = notasPorEvaluacion[ev.id]
    if (typeof nota === 'number' && !Number.isNaN(nota)) {
      acumulado += (nota * ev.pesoPorcentaje) / 100
      pesoEvaluado += ev.pesoPorcentaje
    } else {
      pendientes += 1
    }
  }

  return {
    definitiva: pesoEvaluado > 0 ? Number(acumulado.toFixed(1)) : null,
    pesoEvaluado,
    pendientes,
  }
}

export function VistaCargaNotas() {
  const {
    filtros,
    planes,
    estudiantesFiltrados,
    indicadoresPrimaria,
    calificacionesSecundaria,
    setCalificacionesSecundaria,
    calificacionesPrimaria,
    setCalificacionesPrimaria,
    hayCambiosSinGuardar,
    setHayCambiosSinGuardar,
    irAVistaConContexto,
  } = useControlEstudios()

  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoNota>('todos')
  const [estudianteDrawer, setEstudianteDrawer] = useState<EstudianteControlMock | null>(null)
  const [modalGrupalAbierto, setModalGrupalAbierto] = useState(false)
  const [mensajeGuardado, setMensajeGuardado] = useState<string | null>(null)

  // Resolver el plan activo para la matriz según los filtros globales
  const planActivo = useMemo(() => {
    const candidatos = planes.filter((p) => {
      if (p.anoEscolarId !== filtros.anoEscolarId) return false
      if (p.lapsoId !== filtros.lapsoId) return false
      if (filtros.nivel !== 'todos' && p.nivel !== filtros.nivel) return false
      if (filtros.seccionId !== 'todas' && p.seccionId !== filtros.seccionId) return false
      if (filtros.asignaturaId !== 'todas' && p.asignaturaId !== filtros.asignaturaId) return false
      return true
    })

    // Priorizar un plan aprobado con datos cargados para demo inmediata
    return (
      candidatos.find((p) => p.id === 'plan-sec-3a-mat') ||
      candidatos.find((p) => p.id === 'plan-pri-3a-lengua') ||
      candidatos.find((p) => p.estado === 'aprobado') ||
      candidatos[0] ||
      null
    )
  }, [planes, filtros])

  const seccionActiva = planActivo
    ? SECCIONES_CONTROL_MOCK.find((s) => s.id === planActivo.seccionId)
    : undefined
  const asignaturaActiva = planActivo
    ? ASIGNATURAS_MOCK.find((a) => a.id === planActivo.asignaturaId)
    : undefined
  const esPrimaria = planActivo?.nivel === 'primaria'

  const estudiantesDeSeccion = useMemo(() => {
    if (!planActivo) return []
    return estudiantesFiltrados.filter((e) => e.seccionId === planActivo.seccionId)
  }, [estudiantesFiltrados, planActivo])

  // Datos Secundaria por estudiante
  const filasSecundaria = useMemo(() => {
    if (!planActivo || esPrimaria) return []
    return estudiantesDeSeccion.map((est) => {
      const reg = calificacionesSecundaria.find(
        (c) => c.estudianteId === est.id && c.planId === planActivo.id
      )
      const notas = reg?.notasPorEvaluacion || {}
      const { definitiva, pesoEvaluado, pendientes } = calcularDefinitivaSecundaria(
        planActivo,
        notas
      )
      const enRiesgo = definitiva !== null && definitiva < 10
      return {
        estudiante: est,
        notas,
        definitiva,
        pesoEvaluado,
        pendientes,
        enRiesgo,
        comentario: reg?.comentarioIndividual || '',
        publicada: reg?.publicada ?? false,
      }
    })
  }, [planActivo, esPrimaria, estudiantesDeSeccion, calificacionesSecundaria])

  // Datos Primaria por estudiante
  const filasPrimaria = useMemo(() => {
    if (!planActivo || !esPrimaria) return []
    return estudiantesDeSeccion.map((est) => {
      const reg = calificacionesPrimaria.find(
        (c) =>
          c.estudianteId === est.id &&
          c.seccionId === planActivo.seccionId &&
          c.asignaturaId === planActivo.asignaturaId &&
          c.lapsoId === planActivo.lapsoId
      )
      const logros = reg?.logrosPorIndicador || {}
      const pendientes = indicadoresPrimaria.filter(
        (ind) => !logros[ind.id] || logros[ind.id] === 'pendiente'
      ).length
      const literal = reg?.literal ?? null
      const enRiesgo = literal === 'D' || literal === 'E'
      return {
        estudiante: est,
        literal,
        logros,
        pendientes: pendientes + (literal === null ? 1 : 0),
        enRiesgo,
        comentario: reg?.comentarioDescriptivo || '',
        publicada: reg?.publicada ?? false,
      }
    })
  }, [planActivo, esPrimaria, estudiantesDeSeccion, calificacionesPrimaria, indicadoresPrimaria])

  // Filtrado por estado en la matriz
  const filasVisiblesSec = filasSecundaria.filter((f) => {
    if (filtroEstado === 'pendientes') return f.pendientes > 0
    if (filtroEstado === 'riesgo') return f.enRiesgo
    if (filtroEstado === 'publicados') return f.publicada
    return true
  })

  const filasVisiblesPri = filasPrimaria.filter((f) => {
    if (filtroEstado === 'pendientes') return f.pendientes > 0
    if (filtroEstado === 'riesgo') return f.enRiesgo
    if (filtroEstado === 'publicados') return f.publicada
    return true
  })

  // KPIs de la matriz activa
  const totalEst = estudiantesDeSeccion.length
  const totalPublicados = esPrimaria
    ? filasPrimaria.filter((f) => f.publicada).length
    : filasSecundaria.filter((f) => f.publicada).length
  const totalPendientes = esPrimaria
    ? filasPrimaria.filter((f) => f.pendientes > 0).length
    : filasSecundaria.filter((f) => f.pendientes > 0).length
  const totalRiesgo = esPrimaria
    ? filasPrimaria.filter((f) => f.enRiesgo).length
    : filasSecundaria.filter((f) => f.enRiesgo).length

  const promedioSeccionSec = useMemo(() => {
    if (esPrimaria) return '—'
    const validas = filasSecundaria.map((f) => f.definitiva).filter((d): d is number => d !== null)
    if (validas.length === 0) return '—'
    const sum = validas.reduce((a, b) => a + b, 0)
    return `${(sum / validas.length).toFixed(1)} pts`
  }, [esPrimaria, filasSecundaria])

  const metricas: ItemMetrica[] = [
    {
      etiqueta: esPrimaria ? 'Progreso cualitativo' : 'Promedio de sección',
      valor: esPrimaria
        ? `${totalEst > 0 ? Math.round(((totalEst - totalPendientes) / totalEst) * 100) : 0}%`
        : promedioSeccionSec,
      detalle: esPrimaria ? 'Logros y literales completos' : 'Escala 0–20 pts (ponderada)',
    },
    {
      etiqueta: 'Estudiantes publicados',
      valor: `${totalPublicados} / ${totalEst}`,
      detalle: 'Visibles en corte de notas',
      destacado: totalPublicados === totalEst && totalEst > 0,
    },
    {
      etiqueta: 'Notas pendientes',
      valor: totalPendientes,
      detalle: 'Alumnos con celdas por cargar',
      destacado: totalPendientes > 0,
    },
    {
      etiqueta: 'En riesgo académico',
      valor: totalRiesgo,
      detalle: esPrimaria ? 'Literal D o E' : 'Definitiva menor a 10 pts',
      destacado: totalRiesgo > 0,
    },
  ]

  // Mutadores Secundaria
  const actualizarNotaSec = (estudianteId: string, evaluacionId: string, raw: string) => {
    if (!planActivo) return
    const valorNum =
      raw.trim() === '' ? null : Math.max(0, Math.min(20, Number(raw)))

    setCalificacionesSecundaria((prev) => {
      const existe = prev.some(
        (c) => c.estudianteId === estudianteId && c.planId === planActivo.id
      )
      if (!existe) {
        return [
          ...prev,
          {
            estudianteId,
            planId: planActivo.id,
            notasPorEvaluacion: { [evaluacionId]: valorNum },
            publicada: false,
          },
        ]
      }
      return prev.map((c) =>
        c.estudianteId === estudianteId && c.planId === planActivo.id
          ? {
              ...c,
              notasPorEvaluacion: { ...c.notasPorEvaluacion, [evaluacionId]: valorNum },
              publicada: false,
            }
          : c
      )
    })
    setHayCambiosSinGuardar(true)
    setMensajeGuardado(null)
  }

  // Mutadores Primaria
  const actualizarLiteralPri = (estudianteId: string, literal: LiteralPrimaria) => {
    if (!planActivo) return
    setCalificacionesPrimaria((prev) => {
      const existe = prev.some(
        (c) =>
          c.estudianteId === estudianteId &&
          c.seccionId === planActivo.seccionId &&
          c.asignaturaId === planActivo.asignaturaId &&
          c.lapsoId === planActivo.lapsoId
      )
      if (!existe) {
        return [
          ...prev,
          {
            estudianteId,
            seccionId: planActivo.seccionId,
            asignaturaId: planActivo.asignaturaId,
            lapsoId: planActivo.lapsoId,
            literal,
            logrosPorIndicador: {},
            comentarioDescriptivo: '',
            publicada: false,
          },
        ]
      }
      return prev.map((c) =>
        c.estudianteId === estudianteId &&
        c.seccionId === planActivo.seccionId &&
        c.asignaturaId === planActivo.asignaturaId &&
        c.lapsoId === planActivo.lapsoId
          ? { ...c, literal, publicada: false }
          : c
      )
    })
    setHayCambiosSinGuardar(true)
    setMensajeGuardado(null)
  }

  const rotarLogroPri = (estudianteId: string, indicadorId: string) => {
    if (!planActivo) return
    setCalificacionesPrimaria((prev) => {
      const existe = prev.find(
        (c) =>
          c.estudianteId === estudianteId &&
          c.seccionId === planActivo.seccionId &&
          c.asignaturaId === planActivo.asignaturaId &&
          c.lapsoId === planActivo.lapsoId
      )
      const actual: NivelLogroIndicador = existe?.logrosPorIndicador[indicadorId] || 'pendiente'
      const siguiente = LOGROS_CICLO[(LOGROS_CICLO.indexOf(actual) + 1) % LOGROS_CICLO.length]

      if (!existe) {
        return [
          ...prev,
          {
            estudianteId,
            seccionId: planActivo.seccionId,
            asignaturaId: planActivo.asignaturaId,
            lapsoId: planActivo.lapsoId,
            literal: null,
            logrosPorIndicador: { [indicadorId]: siguiente },
            comentarioDescriptivo: '',
            publicada: false,
          },
        ]
      }
      return prev.map((c) =>
        c.estudianteId === estudianteId &&
        c.seccionId === planActivo.seccionId &&
        c.asignaturaId === planActivo.asignaturaId &&
        c.lapsoId === planActivo.lapsoId
          ? {
              ...c,
              logrosPorIndicador: { ...c.logrosPorIndicador, [indicadorId]: siguiente },
              publicada: false,
            }
          : c
      )
    })
    setHayCambiosSinGuardar(true)
    setMensajeGuardado(null)
  }

  const guardarComentarioIndividual = (estudianteId: string, comentario: string) => {
    if (!planActivo) return
    if (esPrimaria) {
      setCalificacionesPrimaria((prev) => {
        const existe = prev.some(
          (c) =>
            c.estudianteId === estudianteId &&
            c.seccionId === planActivo.seccionId &&
            c.asignaturaId === planActivo.asignaturaId &&
            c.lapsoId === planActivo.lapsoId
        )
        if (!existe) {
          return [
            ...prev,
            {
              estudianteId,
              seccionId: planActivo.seccionId,
              asignaturaId: planActivo.asignaturaId,
              lapsoId: planActivo.lapsoId,
              literal: null,
              logrosPorIndicador: {},
              comentarioDescriptivo: comentario,
              publicada: false,
            },
          ]
        }
        return prev.map((c) =>
          c.estudianteId === estudianteId &&
          c.seccionId === planActivo.seccionId &&
          c.asignaturaId === planActivo.asignaturaId &&
          c.lapsoId === planActivo.lapsoId
            ? { ...c, comentarioDescriptivo: comentario }
            : c
        )
      })
    } else {
      setCalificacionesSecundaria((prev) => {
        const existe = prev.some(
          (c) => c.estudianteId === estudianteId && c.planId === planActivo.id
        )
        if (!existe) {
          return [
            ...prev,
            {
              estudianteId,
              planId: planActivo.id,
              notasPorEvaluacion: {},
              comentarioIndividual: comentario,
              publicada: false,
            },
          ]
        }
        return prev.map((c) =>
          c.estudianteId === estudianteId && c.planId === planActivo.id
            ? { ...c, comentarioIndividual: comentario }
            : c
        )
      })
    }
    setHayCambiosSinGuardar(true)
  }

  const aplicarComentarioGrupal = (comentario: string, modo: 'reemplazar' | 'solo_vacios') => {
    if (!planActivo) return
    const ids = new Set(estudiantesDeSeccion.map((e) => e.id))
    if (esPrimaria) {
      setCalificacionesPrimaria((prev) => {
        const mapa = new Map(
          prev
            .filter(
              (c) =>
                c.seccionId === planActivo.seccionId &&
                c.asignaturaId === planActivo.asignaturaId &&
                c.lapsoId === planActivo.lapsoId
            )
            .map((c) => [c.estudianteId, c])
        )
        const siguientes = [...prev]
        for (const est of estudiantesDeSeccion) {
          const ex = mapa.get(est.id)
          if (ex) {
            const debeCambiar = modo === 'reemplazar' || !ex.comentarioDescriptivo.trim()
            if (debeCambiar) {
              const idx = siguientes.indexOf(ex)
              siguientes[idx] = { ...ex, comentarioDescriptivo: comentario }
            }
          } else {
            siguientes.push({
              estudianteId: est.id,
              seccionId: planActivo.seccionId,
              asignaturaId: planActivo.asignaturaId,
              lapsoId: planActivo.lapsoId,
              literal: null,
              logrosPorIndicador: {},
              comentarioDescriptivo: comentario,
              publicada: false,
            })
          }
        }
        return siguientes
      })
    } else {
      setCalificacionesSecundaria((prev) => {
        const existentes = prev.filter((c) => c.planId === planActivo.id && ids.has(c.estudianteId))
        const mapa = new Map(existentes.map((c) => [c.estudianteId, c]))
        const siguientes = [...prev]
        for (const est of estudiantesDeSeccion) {
          const ex = mapa.get(est.id)
          if (ex) {
            const debeCambiar = modo === 'reemplazar' || !(ex.comentarioIndividual || '').trim()
            if (debeCambiar) {
              const idx = siguientes.indexOf(ex)
              siguientes[idx] = { ...ex, comentarioIndividual: comentario }
            }
          } else {
            siguientes.push({
              estudianteId: est.id,
              planId: planActivo.id,
              notasPorEvaluacion: {},
              comentarioIndividual: comentario,
              publicada: false,
            })
          }
        }
        return siguientes
      })
    }
    setHayCambiosSinGuardar(true)
    setMensajeGuardado('Comentario grupal aplicado. Recuerda guardar o publicar.')
  }

  const handleGuardarBorrador = () => {
    setHayCambiosSinGuardar(false)
    setMensajeGuardado(`Borrador guardado a las ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`)
  }

  const handlePublicar = () => {
    if (!planActivo) return
    const ids = new Set(estudiantesDeSeccion.map((e) => e.id))
    if (esPrimaria) {
      setCalificacionesPrimaria((prev) =>
        prev.map((c) =>
          ids.has(c.estudianteId) &&
          c.seccionId === planActivo.seccionId &&
          c.asignaturaId === planActivo.asignaturaId &&
          c.lapsoId === planActivo.lapsoId
            ? { ...c, publicada: true }
            : c
        )
      )
    } else {
      setCalificacionesSecundaria((prev) =>
        prev.map((c) =>
          c.planId === planActivo.id && ids.has(c.estudianteId) ? { ...c, publicada: true } : c
        )
      )
    }
    setHayCambiosSinGuardar(false)
    setMensajeGuardado('Calificaciones publicadas correctamente en el corte del lapso.')
  }

  const comentarioActualDrawer = useMemo(() => {
    if (!estudianteDrawer || !planActivo) return ''
    if (esPrimaria) {
      return (
        calificacionesPrimaria.find(
          (c) =>
            c.estudianteId === estudianteDrawer.id &&
            c.seccionId === planActivo.seccionId &&
            c.asignaturaId === planActivo.asignaturaId &&
            c.lapsoId === planActivo.lapsoId
        )?.comentarioDescriptivo || ''
      )
    }
    return (
      calificacionesSecundaria.find(
        (c) => c.estudianteId === estudianteDrawer.id && c.planId === planActivo.id
      )?.comentarioIndividual || ''
    )
  }, [estudianteDrawer, planActivo, esPrimaria, calificacionesPrimaria, calificacionesSecundaria])

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Carga de notas"
        subtitulo={
          planActivo && asignaturaActiva && seccionActiva
            ? `${asignaturaActiva.nombre} · ${seccionActiva.gradoNombre} "${seccionActiva.letra}" · ${planActivo.docenteNombre}`
            : 'Matriz de calificaciones adaptada a Primaria (competencias/literales) y Secundaria (ponderación %).'
        }
        icono={PenLine}
        insignia={
          planActivo && (
            <Badge variant="secondary" className="text-[11px] font-medium">
              {esPrimaria ? 'Modo Cualitativo (Primaria)' : 'Modo Cuantitativo (0–20 pts)'}
            </Badge>
          )
        }
        acciones={
          planActivo && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalGrupalAbierto(true)}
                className="h-8 gap-1.5 text-xs rounded-lg"
              >
                <Users className="h-3.5 w-3.5" />
                Comentario grupal
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGuardarBorrador}
                className="h-8 gap-1.5 text-xs rounded-lg"
              >
                <Save className="h-3.5 w-3.5" />
                Guardar borrador
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handlePublicar}
                className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
              >
                <Send className="h-3.5 w-3.5" />
                Publicar notas
              </Button>
            </div>
          )
        }
      />

      <BarraSelectoresControlEstudios placeholderBusqueda="Buscar estudiante por nombre o cédula..." />

      {hayCambiosSinGuardar && (
        <BannerAlerta
          tipo="aviso"
          mensaje="Tienes calificaciones editadas sin guardar. Usa «Guardar borrador» o «Publicar notas» antes de salir."
        />
      )}

      {mensajeGuardado && !hayCambiosSinGuardar && (
        <BannerAlerta tipo="exito" mensaje={mensajeGuardado} />
      )}

      {!planActivo ? (
        <EstadoVacio
          icono={ClipboardList}
          titulo="No hay un plan de evaluación para los filtros actuales"
          descripcion="Selecciona otra sección o asignatura en los filtros superiores, o crea un plan de evaluación para habilitar la carga."
          accion={
            <Button
              type="button"
              size="sm"
              onClick={() => irAVistaConContexto('planes')}
              className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Ir a Planes de evaluación
            </Button>
          }
        />
      ) : (
        <>
          {planActivo.estado !== 'aprobado' && (
            <BannerAlerta
              tipo="info"
              titulo={`Plan en estado: ${planActivo.estado.replace('_', ' ')}`}
              mensaje="Puedes adelantar calificaciones en borrador, pero la publicación oficial requiere que el plan esté aprobado por Control de Estudios."
            />
          )}

          <FranjaMetricas metricas={metricas} />

          {/* Barra de filtro de filas y leyenda */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filtrar estudiantes en matriz"
              className="inline-flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5"
            >
              {(
                [
                  { id: 'todos', etiqueta: 'Todos', conteo: totalEst },
                  { id: 'pendientes', etiqueta: 'Pendientes', conteo: totalPendientes },
                  { id: 'riesgo', etiqueta: 'En riesgo', conteo: totalRiesgo },
                  { id: 'publicados', etiqueta: 'Publicados', conteo: totalPublicados },
                ] as { id: FiltroEstadoNota; etiqueta: string; conteo: number }[]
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

            {esPrimaria ? (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Clic en cada indicador para rotar:
                </span>
                <span className="font-medium text-foreground">C (Consolidado) · EP (En proceso) · I (Iniciado)</span>
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Cálculo automático ponderado en escala <strong className="text-foreground">0–20 pts</strong> · Mínimo aprobatorio <strong className="text-foreground">10.0 pts</strong>.
              </p>
            )}
          </div>

          {/* MATRIZ DE SECUNDARIA */}
          {!esPrimaria ? (
            <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/70 bg-muted/30 text-[11px] font-medium text-muted-foreground">
                      <th className="py-2.5 px-3 w-10 text-center">N°</th>
                      <th className="py-2.5 px-3 min-w-[200px]">Estudiante</th>
                      {planActivo.evaluaciones.map((ev, i) => (
                        <th key={ev.id} className="py-2.5 px-3 text-center min-w-[115px]">
                          <div className="text-foreground font-medium truncate max-w-[130px] mx-auto" title={ev.titulo}>
                            Ev.{i + 1} · {ev.titulo}
                          </div>
                          <div className="text-[10px] text-muted-foreground tabular-nums">
                            {ev.pesoPorcentaje}%
                          </div>
                        </th>
                      ))}
                      <th className="py-2.5 px-3 text-center min-w-[100px]">Definitiva</th>
                      <th className="py-2.5 px-3 text-center">Estado</th>
                      <th className="py-2.5 px-3 text-right">Obs.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-xs">
                    {filasVisiblesSec.map((fila) => {
                      const def = fila.definitiva
                      return (
                        <tr key={fila.estudiante.id} className="hover:bg-muted/20 transition-colors">
                          <td className="py-2.5 px-3 text-center font-mono text-[11px] text-muted-foreground tabular-nums">
                            {fila.estudiante.numeroLista}
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="font-medium text-foreground">
                              {fila.estudiante.apellidos}, {fila.estudiante.nombres}
                            </p>
                            <p className="text-[10px] text-muted-foreground font-mono">
                              {fila.estudiante.cedulaEscolar}
                            </p>
                          </td>

                          {planActivo.evaluaciones.map((ev) => {
                            const val = fila.notas[ev.id]
                            const pendiente = val === null || val === undefined
                            return (
                              <td key={ev.id} className="py-2 px-3 text-center">
                                <input
                                  type="number"
                                  min={0}
                                  max={20}
                                  step={0.5}
                                  value={pendiente ? '' : val}
                                  placeholder="—"
                                  onChange={(e) =>
                                    actualizarNotaSec(fila.estudiante.id, ev.id, e.target.value)
                                  }
                                  className={`h-8 w-16 rounded-lg border text-center text-xs font-medium tabular-nums outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30 ${
                                    pendiente
                                      ? 'border-dashed border-amber-500/40 bg-amber-500/5 text-muted-foreground'
                                      : val < 10
                                        ? 'border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-400'
                                        : 'border-border/80 bg-background text-foreground'
                                  }`}
                                />
                              </td>
                            )
                          })}

                          <td className="py-2.5 px-3 text-center">
                            {def === null ? (
                              <span className="text-[11px] text-muted-foreground">—</span>
                            ) : (
                              <div className="inline-flex flex-col items-center">
                                <span
                                  className={`text-sm font-semibold tabular-nums ${
                                    def < 10
                                      ? 'text-red-600 dark:text-red-400'
                                      : def >= 14
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-foreground'
                                  }`}
                                >
                                  {def.toFixed(1)}
                                </span>
                                <span className="text-[10px] text-muted-foreground tabular-nums">
                                  {fila.pesoEvaluado}% eval.
                                </span>
                              </div>
                            )}
                          </td>

                          <td className="py-2.5 px-3 text-center">
                            {fila.enRiesgo ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-700 dark:text-red-400">
                                <AlertTriangle className="h-2.5 w-2.5" />
                                Riesgo
                              </span>
                            ) : fila.pendientes > 0 ? (
                              <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                                {fila.pendientes} pend.
                              </span>
                            ) : fila.publicada ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="h-2.5 w-2.5" />
                                Publicada
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                Borrador
                              </span>
                            )}
                          </td>

                          <td className="py-2.5 px-3 text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setEstudianteDrawer(fila.estudiante)}
                              title={fila.comentario || 'Agregar comentario individual'}
                              className={`h-7 gap-1 px-2 text-[11px] rounded-md ${
                                fila.comentario
                                  ? 'text-foreground bg-accent/60'
                                  : 'text-muted-foreground'
                              }`}
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              {fila.comentario ? 'Editar' : 'Añadir'}
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* MATRIZ DE PRIMARIA */
            <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/70 bg-muted/30 text-[11px] font-medium text-muted-foreground">
                      <th className="py-2.5 px-3 w-10 text-center">N°</th>
                      <th className="py-2.5 px-3 min-w-[200px]">Estudiante</th>
                      {indicadoresPrimaria.map((ind, idx) => (
                        <th key={ind.id} className="py-2.5 px-3 text-center min-w-[130px]">
                          <div className="text-foreground font-medium" title={ind.descripcion}>
                            Ind.{idx + 1} · {ind.competencia}
                          </div>
                        </th>
                      ))}
                      <th className="py-2.5 px-3 text-center min-w-[165px]">Literal</th>
                      <th className="py-2.5 px-3 text-center">Estado</th>
                      <th className="py-2.5 px-3 text-right">Descriptivo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-xs">
                    {filasVisiblesPri.map((fila) => (
                      <tr key={fila.estudiante.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-2.5 px-3 text-center font-mono text-[11px] text-muted-foreground tabular-nums">
                          {fila.estudiante.numeroLista}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-foreground">
                            {fila.estudiante.apellidos}, {fila.estudiante.nombres}
                          </p>
                          <p className="text-[10px] text-muted-foreground font-mono">
                            {fila.estudiante.cedulaEscolar}
                          </p>
                        </td>

                        {indicadoresPrimaria.map((ind) => {
                          const nivel = fila.logros[ind.id] || 'pendiente'
                          const cfg = ETIQUETA_LOGRO[nivel]
                          return (
                            <td key={ind.id} className="py-2.5 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => rotarLogroPri(fila.estudiante.id, ind.id)}
                                title={`${ind.descripcion} (Clic para cambiar)`}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-transform active:scale-95 ${cfg.clase}`}
                              >
                                <span className="font-mono font-semibold">{cfg.corto}</span>
                                <span className="hidden xl:inline">· {cfg.largo}</span>
                              </button>
                            </td>
                          )
                        })}

                        <td className="py-2.5 px-3 text-center">
                          <div className="inline-flex items-center gap-1">
                            {LITERALES_PRIMARIA.map((lit) => {
                              const activo = fila.literal === lit.valor
                              return (
                                <button
                                  key={lit.valor}
                                  type="button"
                                  title={lit.titulo}
                                  onClick={() => actualizarLiteralPri(fila.estudiante.id, lit.valor)}
                                  className={`h-7 w-7 rounded-md border text-xs font-semibold transition-all ${
                                    activo
                                      ? lit.clase
                                      : 'border-border/70 bg-background text-muted-foreground hover:text-foreground'
                                  }`}
                                >
                                  {lit.valor}
                                </button>
                              )
                            })}
                          </div>
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          {fila.enRiesgo ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                              Seguimiento
                            </span>
                          ) : fila.publicada ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              Publicada
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                              Borrador
                            </span>
                          )}
                        </td>

                        <td className="py-2.5 px-3 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setEstudianteDrawer(fila.estudiante)}
                            title={fila.comentario || 'Redactar observación descriptiva'}
                            className={`h-7 gap-1 px-2 text-[11px] rounded-md ${
                              fila.comentario
                                ? 'text-foreground bg-accent/60'
                                : 'text-muted-foreground'
                            }`}
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            {fila.comentario ? 'Editar' : 'Redactar'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {estudianteDrawer && planActivo && (
        <DrawerComentarioNota
          key={`${estudianteDrawer.id}-${planActivo.id}`}
          estudiante={estudianteDrawer}
          comentarioInicial={comentarioActualDrawer}
          subtituloContexto={`${asignaturaActiva?.nombre || ''} · ${seccionActiva?.gradoNombre || ''}`}
          alCerrar={() => setEstudianteDrawer(null)}
          alGuardar={guardarComentarioIndividual}
        />
      )}

      <ModalComentarioGrupal
        abierto={modalGrupalAbierto}
        alCerrar={() => setModalGrupalAbierto(false)}
        totalEstudiantes={estudiantesDeSeccion.length}
        alAplicar={aplicarComentarioGrupal}
      />
    </div>
  )
}
