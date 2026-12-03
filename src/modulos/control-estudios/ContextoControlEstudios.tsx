import { createContext, useContext, useState, useMemo, type ReactNode } from 'react'
import {
  ANOS_ESCOLARES_MOCK,
  PERIODOS_LAPSO_MOCK,
  SECCIONES_CONTROL_MOCK,
  ASIGNATURAS_MOCK,
  PLANES_EVALUACION_MOCK,
  ESTUDIANTES_CONTROL_MOCK,
  CALIFICACIONES_SECUNDARIA_MOCK,
  CALIFICACIONES_PRIMARIA_MOCK,
  BOLETAS_CONTROL_MOCK,
  ALERTAS_ACADEMICAS_MOCK,
  ACTIVIDAD_RECIENTE_MOCK,
  INDICADORES_PRIMARIA_MOCK,
} from './datosMock'
import type {
  FiltrosControlEstudios,
  SubvistaControlEstudios,
  PlanEvaluacionMock,
  EstadoPlanEvaluacion,
  SeccionControlMock,
  AsignaturaMock,
  EstudianteControlMock,
  BoletaControlMock,
  CalificacionSecundariaMock,
  CalificacionPrimariaMock,
  AlertaAcademicaMock,
  ActividadRecienteMock,
  PeriodoLapsoMock,
  AnoEscolarMock,
  IndicadorPrimariaMock,
} from './tipos'

interface ContextoControlEstudiosTipo {
  vistaActiva: SubvistaControlEstudios
  setVistaActiva: (vista: SubvistaControlEstudios) => void
  filtros: FiltrosControlEstudios
  actualizarFiltros: (parcial: Partial<FiltrosControlEstudios>) => void
  restablecerFiltros: () => void
  // Catálogos maestros
  anosEscolares: AnoEscolarMock[]
  lapsos: PeriodoLapsoMock[]
  seccionesDisponibles: SeccionControlMock[]
  asignaturasDisponibles: AsignaturaMock[]
  indicadoresPrimaria: IndicadorPrimariaMock[]
  // Colecciones filtradas por contexto global
  planesFiltrados: PlanEvaluacionMock[]
  estudiantesFiltrados: EstudianteControlMock[]
  boletasFiltradas: BoletaControlMock[]
  alertasFiltradas: AlertaAcademicaMock[]
  actividadesFiltradas: ActividadRecienteMock[]
  // Colecciones completas y mutadores para pasos 3, 4 y 5
  planes: PlanEvaluacionMock[]
  cambiarEstadoPlan: (planId: string, nuevoEstado: EstadoPlanEvaluacion, comentario?: string) => void
  guardarPlan: (plan: PlanEvaluacionMock) => void
  calificacionesSecundaria: CalificacionSecundariaMock[]
  setCalificacionesSecundaria: React.Dispatch<React.SetStateAction<CalificacionSecundariaMock[]>>
  calificacionesPrimaria: CalificacionPrimariaMock[]
  setCalificacionesPrimaria: React.Dispatch<React.SetStateAction<CalificacionPrimariaMock[]>>
  boletas: BoletaControlMock[]
  alternarBloqueoBoleta: (boletaId: string, motivo?: string) => void
  publicarBoletasSeccion: (seccionId: string) => void
  // Contexto derivado
  hayCambiosSinGuardar: boolean
  setHayCambiosSinGuardar: (val: boolean) => void
  irAVistaConContexto: (
    vista: SubvistaControlEstudios,
    contexto?: Partial<FiltrosControlEstudios>
  ) => void
}

const FILTROS_INICIALES: FiltrosControlEstudios = {
  nivel: 'todos',
  anoEscolarId: '2025-2026',
  lapsoId: 'lapso-2',
  seccionId: 'todas',
  asignaturaId: 'todas',
  busqueda: '',
}

const ContextoControlEstudios = createContext<ContextoControlEstudiosTipo | undefined>(undefined)

export function ProveedorControlEstudios({ children }: { children: ReactNode }) {
  const [vistaActiva, setVistaActivaState] = useState<SubvistaControlEstudios>('overview')
  const [filtros, setFiltros] = useState<FiltrosControlEstudios>(FILTROS_INICIALES)
  const [planes, setPlanes] = useState<PlanEvaluacionMock[]>(PLANES_EVALUACION_MOCK)
  const [calificacionesSecundaria, setCalificacionesSecundaria] = useState<CalificacionSecundariaMock[]>(
    CALIFICACIONES_SECUNDARIA_MOCK
  )
  const [calificacionesPrimaria, setCalificacionesPrimaria] = useState<CalificacionPrimariaMock[]>(
    CALIFICACIONES_PRIMARIA_MOCK
  )
  const [boletas, setBoletas] = useState<BoletaControlMock[]>(BOLETAS_CONTROL_MOCK)
  const [hayCambiosSinGuardar, setHayCambiosSinGuardar] = useState(false)

  const setVistaActiva = (nuevaVista: SubvistaControlEstudios) => {
    if (nuevaVista === vistaActiva) return
    if (hayCambiosSinGuardar) {
      const confirmar = window.confirm(
        'Tienes cambios sin guardar en la vista actual. ¿Deseas salir y descartarlos?'
      )
      if (!confirmar) return
      setHayCambiosSinGuardar(false)
    }
    setVistaActivaState(nuevaVista)
  }

  const actualizarFiltros = (parcial: Partial<FiltrosControlEstudios>) => {
    setFiltros((prev) => {
      const siguiente = { ...prev, ...parcial }

      // Si cambia el nivel, validar que sección y asignatura sigan siendo compatibles
      if (parcial.nivel !== undefined && parcial.nivel !== prev.nivel) {
        if (parcial.nivel !== 'todos') {
          const seccionActual = SECCIONES_CONTROL_MOCK.find((s) => s.id === siguiente.seccionId)
          if (seccionActual && seccionActual.nivel !== parcial.nivel) {
            siguiente.seccionId = 'todas'
          }
          const asigActual = ASIGNATURAS_MOCK.find((a) => a.id === siguiente.asignaturaId)
          if (asigActual && asigActual.nivel !== parcial.nivel) {
            siguiente.asignaturaId = 'todas'
          }
        }
      }

      // Si cambia la sección, limpiar asignatura si no pertenece a esa sección
      if (parcial.seccionId !== undefined && parcial.seccionId !== 'todas') {
        const sec = SECCIONES_CONTROL_MOCK.find((s) => s.id === parcial.seccionId)
        if (sec) {
          if (siguiente.nivel !== 'todos' && sec.nivel !== siguiente.nivel) {
            siguiente.nivel = sec.nivel
          }
          const asigActual = ASIGNATURAS_MOCK.find((a) => a.id === siguiente.asignaturaId)
          if (asigActual && !asigActual.seccionesIds.includes(sec.id)) {
            siguiente.asignaturaId = 'todas'
          }
        }
      }

      return siguiente
    })
  }

  const restablecerFiltros = () => {
    setFiltros(FILTROS_INICIALES)
  }

  const irAVistaConContexto = (
    vista: SubvistaControlEstudios,
    contexto?: Partial<FiltrosControlEstudios>
  ) => {
    if (contexto) {
      actualizarFiltros(contexto)
    }
    setVistaActiva(vista)
  }

  const seccionesDisponibles = useMemo(() => {
    return SECCIONES_CONTROL_MOCK.filter((s) => {
      if (filtros.nivel !== 'todos' && s.nivel !== filtros.nivel) return false
      return true
    })
  }, [filtros.nivel])

  const asignaturasDisponibles = useMemo(() => {
    return ASIGNATURAS_MOCK.filter((a) => {
      if (filtros.nivel !== 'todos' && a.nivel !== filtros.nivel) return false
      if (filtros.seccionId !== 'todas' && !a.seccionesIds.includes(filtros.seccionId)) return false
      return true
    })
  }, [filtros.nivel, filtros.seccionId])

  const planesFiltrados = useMemo(() => {
    const q = filtros.busqueda.trim().toLowerCase()
    return planes.filter((p) => {
      if (p.anoEscolarId !== filtros.anoEscolarId) return false
      if (p.lapsoId !== filtros.lapsoId) return false
      if (filtros.nivel !== 'todos' && p.nivel !== filtros.nivel) return false
      if (filtros.seccionId !== 'todas' && p.seccionId !== filtros.seccionId) return false
      if (filtros.asignaturaId !== 'todas' && p.asignaturaId !== filtros.asignaturaId) return false
      if (q) {
        const asig = ASIGNATURAS_MOCK.find((a) => a.id === p.asignaturaId)?.nombre.toLowerCase() ?? ''
        const sec = SECCIONES_CONTROL_MOCK.find((s) => s.id === p.seccionId)
        const secNombre = sec ? `${sec.gradoNombre} ${sec.letra}`.toLowerCase() : ''
        const coincide =
          p.docenteNombre.toLowerCase().includes(q) ||
          asig.includes(q) ||
          secNombre.includes(q) ||
          p.evaluaciones.some((ev) => ev.titulo.toLowerCase().includes(q))
        if (!coincide) return false
      }
      return true
    })
  }, [planes, filtros])

  const estudiantesFiltrados = useMemo(() => {
    const q = filtros.busqueda.trim().toLowerCase()
    const idsSeccionesPermitidas = new Set(seccionesDisponibles.map((s) => s.id))
    return ESTUDIANTES_CONTROL_MOCK.filter((e) => {
      if (!idsSeccionesPermitidas.has(e.seccionId)) return false
      if (filtros.seccionId !== 'todas' && e.seccionId !== filtros.seccionId) return false
      if (q) {
        const nombre = `${e.nombres} ${e.apellidos}`.toLowerCase()
        if (!nombre.includes(q) && !e.cedulaEscolar.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [seccionesDisponibles, filtros.seccionId, filtros.busqueda])

  const boletasFiltradas = useMemo(() => {
    const idsEstudiantes = new Set(estudiantesFiltrados.map((e) => e.id))
    return boletas.filter((b) => {
      if (b.anoEscolarId !== filtros.anoEscolarId) return false
      if (b.lapsoId !== filtros.lapsoId) return false
      if (!idsEstudiantes.has(b.estudianteId)) return false
      return true
    })
  }, [boletas, estudiantesFiltrados, filtros.anoEscolarId, filtros.lapsoId])

  const alertasFiltradas = useMemo(() => {
    return ALERTAS_ACADEMICAS_MOCK.filter((a) => {
      if (filtros.nivel !== 'todos' && a.nivel !== filtros.nivel) return false
      if (filtros.seccionId !== 'todas' && a.seccionId && a.seccionId !== filtros.seccionId) return false
      return true
    })
  }, [filtros.nivel, filtros.seccionId])

  const actividadesFiltradas = useMemo(() => {
    return ACTIVIDAD_RECIENTE_MOCK.filter((a) => {
      if (filtros.nivel !== 'todos' && a.nivel !== filtros.nivel) return false
      return true
    })
  }, [filtros.nivel])

  const cambiarEstadoPlan = (
    planId: string,
    nuevoEstado: EstadoPlanEvaluacion,
    comentario?: string
  ) => {
    setPlanes((prev) =>
      prev.map((p) =>
        p.id === planId
          ? {
              ...p,
              estado: nuevoEstado,
              comentarioRevision: comentario ?? p.comentarioRevision,
              actualizadoEn: new Date().toISOString().slice(0, 10),
            }
          : p
      )
    )
  }

  const guardarPlan = (plan: PlanEvaluacionMock) => {
    setPlanes((prev) => {
      const existe = prev.some((p) => p.id === plan.id)
      if (existe) {
        return prev.map((p) => (p.id === plan.id ? plan : p))
      }
      return [plan, ...prev]
    })
  }

  const alternarBloqueoBoleta = (boletaId: string, motivo?: string) => {
    setBoletas((prev) =>
      prev.map((b) => {
        if (b.id !== boletaId) return b
        const nuevoBloqueo = !b.bloqueadaAdministrativamente
        return {
          ...b,
          bloqueadaAdministrativamente: nuevoBloqueo,
          estado: nuevoBloqueo ? 'bloqueada' : 'publicada',
          motivoBloqueo: nuevoBloqueo ? motivo || 'Restricción administrativa' : undefined,
          actualizadaEn: new Date().toISOString().slice(0, 10),
        }
      })
    )
  }

  const publicarBoletasSeccion = (seccionId: string) => {
    setBoletas((prev) =>
      prev.map((b) =>
        b.seccionId === seccionId && !b.bloqueadaAdministrativamente
          ? { ...b, estado: 'publicada', actualizadaEn: new Date().toISOString().slice(0, 10) }
          : b
      )
    )
  }

  return (
    <ContextoControlEstudios.Provider
      value={{
        vistaActiva,
        setVistaActiva,
        filtros,
        actualizarFiltros,
        restablecerFiltros,
        anosEscolares: ANOS_ESCOLARES_MOCK,
        lapsos: PERIODOS_LAPSO_MOCK,
        seccionesDisponibles,
        asignaturasDisponibles,
        indicadoresPrimaria: INDICADORES_PRIMARIA_MOCK,
        planesFiltrados,
        estudiantesFiltrados,
        boletasFiltradas,
        alertasFiltradas,
        actividadesFiltradas,
        planes,
        cambiarEstadoPlan,
        guardarPlan,
        calificacionesSecundaria,
        setCalificacionesSecundaria,
        calificacionesPrimaria,
        setCalificacionesPrimaria,
        boletas,
        alternarBloqueoBoleta,
        publicarBoletasSeccion,
        hayCambiosSinGuardar,
        setHayCambiosSinGuardar,
        irAVistaConContexto,
      }}
    >
      {children}
    </ContextoControlEstudios.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useControlEstudios() {
  const ctx = useContext(ContextoControlEstudios)
  if (!ctx) {
    throw new Error('useControlEstudios debe usarse dentro de un ProveedorControlEstudios')
  }
  return ctx
}
