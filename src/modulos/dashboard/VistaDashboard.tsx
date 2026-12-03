import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Circle,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  Info,
  Loader2,
  Mail,
  Plus,
  Receipt,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { ROLES } from '@/constantes/roles'
import { servicioAcademico } from '@/servicios/academico'
import { servicioCobranza } from '@/servicios/cobranza'
import { servicioComunicacion } from '@/servicios/comunicacion'
import { servicioEvaluacion } from '@/servicios/evaluacion'
import type { NivelEducativo, PeriodoLectivo, Seccion } from '@/tipos/academico'
import { ETIQUETAS_METODO_PAGO, type CargoEstudiante, type PagoReportado, type TasaBcv } from '@/tipos/cobranza'
import type { ComunicadoCorreo } from '@/tipos/comunicacion'
import type { MomentoPedagogico } from '@/tipos/evaluacion'

interface VistaDashboardProps {
  alIrAModulo: (id: string) => void
}

type PestanaDashboard = 'resumen' | 'academico' | 'finanzas' | 'actividad'
type FiltroNivel = 'todos' | NivelEducativo

interface DatosDashboard {
  periodo: PeriodoLectivo | null
  secciones: Seccion[]
  momentos: MomentoPedagogico[]
  tasaBcv: TasaBcv | null
  pagos: PagoReportado[]
  cargos: CargoEstudiante[]
  comunicados: ComunicadoCorreo[]
}

const DATOS_VACIOS: DatosDashboard = {
  periodo: null,
  secciones: [],
  momentos: [],
  tasaBcv: null,
  pagos: [],
  cargos: [],
  comunicados: [],
}

function saludoSegunHora(): string {
  const hora = new Date().getHours()
  if (hora < 12) return 'Buenos días'
  if (hora < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

export function VistaDashboard({ alIrAModulo }: VistaDashboardProps) {
  const { usuario, rolActivo } = useAutenticacion()
  const [pestana, setPestana] = useState<PestanaDashboard>('resumen')
  const [filtroNivel, setFiltroNivel] = useState<FiltroNivel>('todos')
  const [cargando, setCargando] = useState(true)
  const [datos, setDatos] = useState<DatosDashboard>(DATOS_VACIOS)

  const esPersonal =
    rolActivo === ROLES.ADMIN || rolActivo === ROLES.COORDINADOR || rolActivo === ROLES.PROFESOR
  const esAdmin = rolActivo === ROLES.ADMIN
  const esAdminOCoord = rolActivo === ROLES.ADMIN || rolActivo === ROLES.COORDINADOR
  const veFinanzas = rolActivo === ROLES.ADMIN || rolActivo === ROLES.REPRESENTANTE

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const periodo = await servicioAcademico.obtenerPeriodoActivo().catch(() => null)
        const [secciones, momentos, tasaBcv, pagos, cargos, comunicados] = await Promise.all([
          periodo && esPersonal
            ? servicioAcademico.obtenerSecciones(periodo.id).catch(() => [])
            : Promise.resolve([]),
          periodo
            ? servicioEvaluacion.obtenerMomentos(periodo.id).catch(() => [])
            : Promise.resolve([]),
          servicioCobranza.obtenerTasaVigente().catch(() => null),
          veFinanzas ? servicioCobranza.obtenerPagos().catch(() => []) : Promise.resolve([]),
          veFinanzas ? servicioCobranza.obtenerCargos().catch(() => []) : Promise.resolve([]),
          servicioComunicacion.obtenerHistorial().catch(() => []),
        ])
        if (!activo) return
        setDatos({ periodo, secciones, momentos, tasaBcv, pagos, cargos, comunicados })
      } catch (err) {
        console.error('Error al cargar resumen del panel:', err)
      } finally {
        if (activo) setCargando(false)
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [esPersonal, veFinanzas])

  const primerNombre = usuario?.perfil?.nombres?.split(' ')[0] || 'Usuario'
  const nombreInstitucion = usuario?.institucion?.nombre || 'Colegio Limud'

  const seccionesFiltradas = useMemo(() => {
    if (filtroNivel === 'todos') return datos.secciones
    return datos.secciones.filter((s) => s.grado?.nivel === filtroNivel)
  }, [datos.secciones, filtroNivel])

  const totalMatriculados = useMemo(
    () => seccionesFiltradas.reduce((acc, s) => acc + (s.totalMatriculados ?? 0), 0),
    [seccionesFiltradas]
  )
  const totalCapacidad = useMemo(
    () => seccionesFiltradas.reduce((acc, s) => acc + (s.capacidadMaxima || 0), 0),
    [seccionesFiltradas]
  )
  const porcentajeOcupacion =
    totalCapacidad > 0 ? Math.round((totalMatriculados / totalCapacidad) * 100) : 0

  const pagosPendientes = useMemo(
    () => datos.pagos.filter((p) => p.estado === 'pendiente'),
    [datos.pagos]
  )
  const cargosPendientes = useMemo(
    () => datos.cargos.filter((c) => c.estado === 'pendiente' || c.estado === 'parcial'),
    [datos.cargos]
  )
  const saldoPendienteUsd = useMemo(
    () => cargosPendientes.reduce((acc, c) => acc + Math.max(0, c.montoUsd - c.montoPagadoUsd), 0),
    [cargosPendientes]
  )

  const momentoActivo = useMemo(
    () => datos.momentos.find((m) => m.esActivo) || datos.momentos[0] || null,
    [datos.momentos]
  )

  // Checklist dinámico estilo Stripe para Admin / Coordinador
  const checklist = useMemo(
    () => [
      {
        id: 'periodo',
        titulo: 'Período lectivo activo',
        completado: !!datos.periodo,
        modulo: 'control-estudios',
      },
      {
        id: 'secciones',
        titulo: 'Secciones de Inicial y Primaria creadas',
        completado: datos.secciones.length > 0,
        modulo: 'inscripcion',
      },
      {
        id: 'matricula',
        titulo: 'Estudiantes inscritos en nómina',
        completado: datos.secciones.some((s) => (s.totalMatriculados ?? 0) > 0),
        modulo: 'inscripcion',
      },
      {
        id: 'tasa',
        titulo: 'Tasa oficial BCV registrada',
        completado: !!datos.tasaBcv,
        modulo: 'cobranzas',
      },
      {
        id: 'comunicado',
        titulo: 'Primer comunicado enviado por correo',
        completado: datos.comunicados.length > 0,
        modulo: 'comunicacion',
      },
    ],
    [datos]
  )
  const completadosChecklist = checklist.filter((c) => c.completado).length

  // Acción principal contextual en la cabecera
  const accionPrincipal = useMemo(() => {
    if (rolActivo === ROLES.ADMIN || rolActivo === ROLES.COORDINADOR) {
      return { label: 'Redactar comunicado', modulo: 'comunicacion', icono: Plus }
    }
    if (rolActivo === ROLES.PROFESOR) {
      return { label: 'Pasar asistencia', modulo: 'asistencia', icono: CalendarCheck2 }
    }
    if (rolActivo === ROLES.REPRESENTANTE) {
      return { label: 'Reportar pago', modulo: 'cobranzas', icono: Receipt }
    }
    return { label: 'Ver evaluaciones', modulo: 'control-estudios', icono: ClipboardCheck }
  }, [rolActivo])

  const accesosRapidos = useMemo(() => {
    const lista: { titulo: string; subtitulo: string; modulo: string; icono: typeof Users }[] = []
    if (esPersonal) {
      lista.push(
        {
          titulo: 'Control de Estudios',
          subtitulo: 'Planes de evaluación y boletas MPPE',
          modulo: 'control-estudios',
          icono: ClipboardCheck,
        },
        {
          titulo: 'Asistencia y Libro de Vida',
          subtitulo: 'Registro diario y materia vista',
          modulo: 'asistencia',
          icono: CalendarCheck2,
        }
      )
    }
    if (esAdminOCoord) {
      lista.push({
        titulo: 'Planillas Oficiales MPPE',
        subtitulo: 'Matrícula inicial y resúmenes',
        modulo: 'planillas-oficiales',
        icono: FileSpreadsheet,
      })
    }
    if (veFinanzas) {
      lista.push({
        titulo: esAdmin ? 'Conciliación y Tasa BCV' : 'Estado de Cuenta y Pagos',
        subtitulo: esAdmin ? 'Aprobar transferencias y pago móvil' : 'Consultar mensualidades y reportar',
        modulo: 'cobranzas',
        icono: Receipt,
      })
    }
    lista.push({
      titulo: esPersonal ? 'Correos Institucionales' : 'Bandeja de Comunicados',
      subtitulo: esPersonal ? 'Envío masivo a representantes' : 'Mensajes recibidos del colegio',
      modulo: 'comunicacion',
      icono: Mail,
    })
    return lista.slice(0, 4)
  }, [esPersonal, esAdminOCoord, veFinanzas, esAdmin])

  const pestanasDisponibles: { id: PestanaDashboard; label: string }[] = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'academico', label: 'Académico' },
    ...(veFinanzas ? [{ id: 'finanzas' as const, label: 'Finanzas' }] : []),
    { id: 'actividad', label: 'Comunicaciones' },
  ]

  const IconoPrincipal = accionPrincipal.icono

  return (
    <div className="space-y-6">
      {/* Cabecera limpia estilo Stripe / Mercury */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {saludoSegunHora()}, {primerNombre}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {nombreInstitucion}
            {datos.periodo ? ` · Año escolar ${datos.periodo.nombre}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => alIrAModulo(accionPrincipal.modulo)}
            className="gap-1.5 rounded-lg bg-foreground text-background hover:bg-foreground/90 h-8 px-3 text-xs font-medium"
          >
            <IconoPrincipal className="h-3.5 w-3.5" />
            {accionPrincipal.label}
          </Button>
        </div>
      </div>

      {/* Pestañas subrayadas (Progressive Disclosure estilo Stripe / Searchable) */}
      <div className="border-b border-border flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-6">
          {pestanasDisponibles.map((p) => {
            const activa = pestana === p.id
            return (
              <button
                key={p.id}
                onClick={() => setPestana(p.id)}
                className={`relative pb-3 text-xs font-medium whitespace-nowrap transition-colors ${
                  activa
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {p.label}
                {activa && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-foreground" />
                )}
              </button>
            )
          })}
        </div>

        {/* Selectores tipo píldora (Searchable / Stripe) */}
        {esPersonal && (pestana === 'resumen' || pestana === 'academico') && (
          <div className="hidden sm:flex items-center gap-1 pb-2">
            {(['todos', 'inicial', 'primaria'] as const).map((nivel) => (
              <button
                key={nivel}
                onClick={() => setFiltroNivel(nivel)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                  filtroNivel === nivel
                    ? 'bg-accent text-foreground border border-border'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {nivel === 'todos' ? 'Todos los niveles' : nivel}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Franja de 4 métricas principales (estilo Mercury / Stripe) */}
      {cargando ? (
        <div className="flex items-center justify-center py-14 text-muted-foreground gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-xs">Cargando resumen...</span>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-border bg-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
            {esPersonal ? (
              <>
                <MetricaCelda
                  etiqueta="Matrícula activa"
                  valor={totalMatriculados.toLocaleString('es-VE')}
                  detalle={`${porcentajeOcupacion}% de ${totalCapacidad} cupos`}
                  ayuda="Estudiantes inscritos en las secciones del filtro actual."
                />
                <MetricaCelda
                  etiqueta="Secciones operativas"
                  valor={String(seccionesFiltradas.length)}
                  detalle={
                    filtroNivel === 'todos'
                      ? 'Inicial y Primaria'
                      : `Nivel ${filtroNivel}`
                  }
                  ayuda="Cantidad de salones activos en el período."
                />
                <MetricaCelda
                  etiqueta={esAdmin ? 'Pagos por conciliar' : 'Momento activo'}
                  valor={
                    esAdmin
                      ? String(pagosPendientes.length)
                      : momentoActivo
                        ? `M${momentoActivo.numero}`
                        : '—'
                  }
                  detalle={
                    esAdmin
                      ? pagosPendientes.length === 1
                        ? '1 transferencia en revisión'
                        : `${pagosPendientes.length} en revisión`
                      : momentoActivo?.nombre || 'Sin momento activo'
                  }
                  ayuda={
                    esAdmin
                      ? 'Pagos reportados pendientes de verificación administrativa.'
                      : 'Momento pedagógico vigente del año escolar.'
                  }
                />
                <MetricaCelda
                  etiqueta="Tasa BCV vigente"
                  valor={
                    datos.tasaBcv
                      ? `Bs. ${datos.tasaBcv.tasaVesPorUsd.toLocaleString('es-VE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`
                      : 'Sin registrar'
                  }
                  detalle={
                    datos.tasaBcv
                      ? `Vigente ${new Date(datos.tasaBcv.fechaVigencia).toLocaleDateString('es-VE')}`
                      : 'Configurar en Cobranzas'
                  }
                  ayuda="Referencia oficial USD → VES para facturación escolar."
                />
              </>
            ) : (
              <>
                <MetricaCelda
                  etiqueta="Saldo pendiente"
                  valor={`$${saldoPendienteUsd.toLocaleString('es-VE', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
                  detalle={
                    datos.tasaBcv
                      ? `≈ Bs. ${(saldoPendienteUsd * datos.tasaBcv.tasaVesPorUsd).toLocaleString(
                          'es-VE',
                          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                        )}`
                      : `${cargosPendientes.length} cargo(s) pendiente(s)`
                  }
                  ayuda="Total de mensualidades o aranceles pendientes por pagar."
                />
                <MetricaCelda
                  etiqueta="Pagos en revisión"
                  valor={String(pagosPendientes.length)}
                  detalle="Pendientes de conciliación"
                  ayuda="Comprobantes enviados esperando validación del colegio."
                />
                <MetricaCelda
                  etiqueta="Momento pedagógico"
                  valor={momentoActivo ? `Momento ${momentoActivo.numero}` : '—'}
                  detalle={momentoActivo?.nombre || 'Período escolar activo'}
                  ayuda="Corte evaluativo actual."
                />
                <MetricaCelda
                  etiqueta="Comunicados"
                  valor={String(datos.comunicados.length)}
                  detalle="Mensajes institucionales"
                  ayuda="Circulares enviadas a tu correo."
                />
              </>
            )}
          </div>

          {/* Contenido principal asimétrico 8 / 4 (estilo Stripe) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Columna principal (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {pestana === 'resumen' && (
                <>
                  {esPersonal ? (
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                        <div>
                          <h2 className="text-sm font-semibold text-foreground">
                            Ocupación por sección
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            Distribución actual de matrícula por salón y turno
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => alIrAModulo('control-estudios')}
                          className="text-xs h-7 gap-1 text-muted-foreground hover:text-foreground"
                        >
                          Ver todo
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </div>

                      {seccionesFiltradas.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                          <GraduationCap className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                          <p className="text-sm font-medium text-foreground">
                            Sin secciones registradas
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Crea los grados y secciones en Control de Estudios para comenzar.
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-border text-muted-foreground bg-muted/20">
                              <tr>
                                <th className="px-5 py-2.5 font-medium">Grado y sección</th>
                                <th className="px-4 py-2.5 font-medium">Turno</th>
                                <th className="px-4 py-2.5 font-medium text-right">Matrícula</th>
                                <th className="px-5 py-2.5 font-medium w-40">Ocupación</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {seccionesFiltradas.slice(0, 8).map((sec) => {
                                const cant = sec.totalMatriculados ?? 0
                                const cap = sec.capacidadMaxima || 1
                                const pct = Math.min(100, Math.round((cant / cap) * 100))
                                return (
                                  <tr
                                    key={sec.id}
                                    onClick={() => alIrAModulo('control-estudios')}
                                    className="hover:bg-muted/40 cursor-pointer transition-colors"
                                  >
                                    <td className="px-5 py-3 font-medium text-foreground">
                                      {sec.grado?.nombre} &ldquo;{sec.letra}&rdquo;
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground capitalize">
                                      {sec.turno}
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums text-foreground">
                                      {cant} / {sec.capacidadMaxima}
                                    </td>
                                    <td className="px-5 py-3">
                                      <div className="flex items-center gap-2">
                                        <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                                          <div
                                            className="h-full rounded-full bg-foreground/80 transition-all"
                                            style={{ width: `${pct}%` }}
                                          />
                                        </div>
                                        <span className="tabular-nums text-[11px] text-muted-foreground w-8 text-right">
                                          {pct}%
                                        </span>
                                      </div>
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    <TablaComunicadosCompacta
                      comunicados={datos.comunicados}
                      alAbrirModulo={() => alIrAModulo('comunicacion')}
                    />
                  )}
                </>
              )}

              {pestana === 'academico' && (
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                    <div>
                      <h2 className="text-sm font-semibold text-foreground">
                        Momentos Pedagógicos MPPE
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Progreso de cortes evaluativos del período {datos.periodo?.nombre || ''}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => alIrAModulo('control-estudios')}
                      className="text-xs h-7 gap-1 text-muted-foreground hover:text-foreground"
                    >
                      Ir a Control de Estudios
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>

                  {datos.momentos.length === 0 ? (
                    <p className="px-5 py-10 text-center text-xs text-muted-foreground">
                      No hay momentos pedagógicos configurados para el período activo.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {datos.momentos.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between px-5 py-3.5 text-xs"
                        >
                          <div>
                            <p className="font-medium text-foreground">
                              Momento {m.numero}: {m.nombre}
                            </p>
                            <p className="text-muted-foreground mt-0.5">
                              {new Date(m.fechaInicio).toLocaleDateString('es-VE')} —{' '}
                              {new Date(m.fechaFin).toLocaleDateString('es-VE')}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={`text-[11px] ${
                              m.bloqueado
                                ? 'text-muted-foreground'
                                : 'text-emerald-700 border-emerald-500/40 bg-emerald-500/10 dark:text-emerald-400'
                            }`}
                          >
                            {m.bloqueado ? 'Cerrado' : m.esActivo ? 'En curso' : 'Programado'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {pestana === 'finanzas' && veFinanzas && (
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                    <div>
                      <h2 className="text-sm font-semibold text-foreground">
                        Pagos reportados recientes
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Movimientos en USD y Bolívares (tasa BCV)
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => alIrAModulo('cobranzas')}
                      className="text-xs h-7 gap-1 text-muted-foreground hover:text-foreground"
                    >
                      Abrir Cobranzas
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>

                  {datos.pagos.length === 0 ? (
                    <p className="px-5 py-10 text-center text-xs text-muted-foreground">
                      No hay pagos reportados todavía.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-border text-muted-foreground bg-muted/20">
                          <tr>
                            <th className="px-5 py-2.5 font-medium">Fecha</th>
                            <th className="px-4 py-2.5 font-medium">Referencia / Método</th>
                            <th className="px-4 py-2.5 font-medium text-right">Monto</th>
                            <th className="px-5 py-2.5 font-medium text-right">Estado</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {datos.pagos.slice(0, 8).map((p) => (
                            <tr
                              key={p.id}
                              onClick={() => alIrAModulo('cobranzas')}
                              className="hover:bg-muted/40 cursor-pointer transition-colors"
                            >
                              <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">
                                {new Date(p.fechaPago).toLocaleDateString('es-VE')}
                              </td>
                              <td className="px-4 py-3 font-medium text-foreground">
                                {p.referencia || 'Sin ref.'} ·{' '}
                                <span className="text-muted-foreground font-normal">
                                  {ETIQUETAS_METODO_PAGO[p.metodoPago]}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right tabular-nums text-foreground">
                                ${p.montoEquivalenteUsd.toFixed(2)}
                              </td>
                              <td className="px-5 py-3 text-right">
                                <Badge
                                  variant="outline"
                                  className={`text-[11px] capitalize ${
                                    p.estado === 'aprobado'
                                      ? 'text-emerald-700 border-emerald-500/40 bg-emerald-500/10 dark:text-emerald-400'
                                      : p.estado === 'rechazado'
                                        ? 'text-red-600 border-red-500/40 bg-red-500/10'
                                        : 'text-amber-700 border-amber-500/40 bg-amber-500/10 dark:text-amber-400'
                                  }`}
                                >
                                  {p.estado.replace('_', ' ')}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {pestana === 'actividad' && (
                <TablaComunicadosCompacta
                  comunicados={datos.comunicados}
                  alAbrirModulo={() => alIrAModulo('comunicacion')}
                />
              )}
            </div>

            {/* Columna derecha (4 cols) - Progressive Disclosure estilo Stripe */}
            <div className="lg:col-span-4 space-y-5">
              {esAdminOCoord && (
                <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-foreground">
                      Estado del plantel
                    </h3>
                    <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                      {completadosChecklist}/{checklist.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {checklist.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => alIrAModulo(item.modulo)}
                        className="flex w-full items-center gap-2.5 text-left text-xs group"
                      >
                        {item.completado ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground/50 group-hover:text-foreground shrink-0" />
                        )}
                        <span
                          className={
                            item.completado
                              ? 'text-muted-foreground line-through'
                              : 'text-foreground font-medium group-hover:underline'
                          }
                        >
                          {item.titulo}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="px-5 py-3.5 border-b border-border">
                  <h3 className="text-sm font-semibold text-foreground">Accesos directos</h3>
                </div>
                <div className="divide-y divide-border">
                  {accesosRapidos.map((acc) => {
                    const Icono = acc.icono
                    return (
                      <button
                        key={acc.modulo}
                        onClick={() => alIrAModulo(acc.modulo)}
                        className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-muted/40 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground group-hover:text-foreground">
                            <Icono className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">
                              {acc.titulo}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {acc.subtitulo}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/60 group-hover:text-foreground shrink-0" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function MetricaCelda({
  etiqueta,
  valor,
  detalle,
  ayuda,
}: {
  etiqueta: string
  valor: string
  detalle: string
  ayuda: string
}) {
  return (
    <div className="p-5">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <span>{etiqueta}</span>
        <span title={ayuda} className="cursor-help text-muted-foreground/70 hover:text-foreground">
          <Info className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
        {valor}
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground truncate">{detalle}</p>
    </div>
  )
}

function TablaComunicadosCompacta({
  comunicados,
  alAbrirModulo,
}: {
  comunicados: ComunicadoCorreo[]
  alAbrirModulo: () => void
}) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Comunicados recientes</h2>
          <p className="text-xs text-muted-foreground">
            Historial de avisos enviados por correo electrónico
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={alAbrirModulo}
          className="text-xs h-7 gap-1 text-muted-foreground hover:text-foreground"
        >
          Ver todos
          <ArrowRight className="h-3 w-3" />
        </Button>
      </div>

      {comunicados.length === 0 ? (
        <p className="px-5 py-10 text-center text-xs text-muted-foreground">
          Aún no hay comunicados registrados.
        </p>
      ) : (
        <div className="divide-y divide-border">
          {comunicados.slice(0, 6).map((c) => (
            <button
              key={c.id}
              onClick={alAbrirModulo}
              className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left hover:bg-muted/40 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{c.asunto}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {new Date(c.creadoEn).toLocaleDateString('es-VE')} ·{' '}
                  {c.totalEnviados}/{c.totalDestinatarios} destinatarios
                </p>
              </div>
              <Badge variant="outline" className="text-[10px] capitalize shrink-0">
                {c.prioridad}
              </Badge>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
