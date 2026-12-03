import { useState, useEffect } from 'react'
import {
  GraduationCap,
  Users,
  UserPlus,
  RefreshCw,
  Baby,
  BookOpen,
  CalendarDays,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { FranjaMetricas, type ItemMetrica } from '@/components/ui/franja-metricas'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { servicioAcademico } from '@/servicios/academico'
import type { PeriodoLectivo, Seccion, NivelEducativo } from '@/tipos/academico'
import { ModalInscribirEstudiante } from './ModalInscribirEstudiante'
import { ModalNominaSeccion } from './ModalNominaSeccion'

export function VistaEstructuraAcademica() {
  const [periodoActivo, setPeriodoActivo] = useState<PeriodoLectivo | null>(null)
  const [secciones, setSecciones] = useState<Seccion[]>([])
  const [cargando, setCargando] = useState(true)
  const [nivelSeleccionado, setNivelSeleccionado] = useState<NivelEducativo>('primaria')

  // Modales
  const [seccionParaNomina, setSeccionParaNomina] = useState<Seccion | null>(null)
  const [seccionParaInscribir, setSeccionParaInscribir] = useState<Seccion | null>(null)

  const refrescar = async () => {
    setCargando(true)
    try {
      const periodo = await servicioAcademico.obtenerPeriodoActivo()
      setPeriodoActivo(periodo)

      if (periodo) {
        const secs = await servicioAcademico.obtenerSecciones(periodo.id)
        setSecciones(secs)
      }
    } catch (err) {
      console.error('Error al cargar estructura académica:', err)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let activo = true

    const inicializar = async () => {
      try {
        const periodo = await servicioAcademico.obtenerPeriodoActivo()
        if (!activo) return
        setPeriodoActivo(periodo)

        if (periodo) {
          const secs = await servicioAcademico.obtenerSecciones(periodo.id)
          if (!activo) return
          setSecciones(secs)
        }
      } catch (err) {
        console.error('Error al cargar estructura académica:', err)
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

  const seccionesFiltradas = secciones.filter(
    (s) => s.grado?.nivel === nivelSeleccionado
  )

  const totalEstudiantes = secciones.reduce((acc, s) => acc + (s.totalMatriculados || 0), 0)
  const seccionesInicial = secciones.filter((s) => s.grado?.nivel === 'inicial').length
  const seccionesPrimaria = secciones.filter((s) => s.grado?.nivel === 'primaria').length
  const totalCapacidad = secciones.reduce((acc, s) => acc + (s.capacidadMaxima || 0), 0)

  const metricas: ItemMetrica[] = [
    {
      etiqueta: 'Matrícula total activa',
      valor: totalEstudiantes.toLocaleString('es-VE'),
      detalle: `${totalCapacidad ? Math.round((totalEstudiantes / totalCapacidad) * 100) : 0}% de ocupación global`,
      ayuda: 'Total de alumnos inscritos en las secciones del período escolar.',
    },
    {
      etiqueta: 'Total de salones',
      valor: String(secciones.length),
      detalle: 'Inicial y Primaria',
      ayuda: 'Salones operativos configurados en el sistema.',
    },
    {
      etiqueta: 'Educación Inicial',
      valor: String(seccionesInicial),
      detalle: 'Maternal y Preescolar',
      ayuda: 'Salones de nivel inicial.',
    },
    {
      etiqueta: 'Educación Primaria',
      valor: String(seccionesPrimaria),
      detalle: '1° a 6° Grado',
      ayuda: 'Salones de educación primaria.',
    },
  ]

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Estructura y Matrícula Escolar"
        subtitulo="Gestión de grados, secciones y nóminas oficiales de Educación Inicial y Primaria MPPE."
        icono={GraduationCap}
        insignia={
          <Badge variant="outline" className="text-xs gap-1.5 py-0.5 border-border/80">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            {periodoActivo ? `Año ${periodoActivo.nombre}` : 'Período escolar'}
          </Badge>
        }
        acciones={
          <Button
            variant="outline"
            size="sm"
            onClick={refrescar}
            disabled={cargando}
            className="h-8 gap-1.5 rounded-lg text-xs border-border/80"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${cargando ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </Button>
        }
      />

      <FranjaMetricas metricas={metricas} />

      {/* Selector de nivel educativo en píldoras */}
      <div className="flex items-center justify-between border-b border-border/80 pb-3 gap-4 flex-wrap">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setNivelSeleccionado('primaria')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              nivelSeleccionado === 'primaria'
                ? 'bg-foreground text-background font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Educación Primaria (1° a 6°)</span>
          </button>
          <button
            type="button"
            onClick={() => setNivelSeleccionado('inicial')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              nivelSeleccionado === 'inicial'
                ? 'bg-foreground text-background font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            }`}
          >
            <Baby className="h-3.5 w-3.5" />
            <span>Educación Inicial (Maternal y Preescolar)</span>
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          {seccionesFiltradas.length} {seccionesFiltradas.length === 1 ? 'sección' : 'secciones'}
        </p>
      </div>

      {/* Grid de Secciones */}
      {cargando ? (
        <div className="py-16 text-center text-xs text-muted-foreground">
          Cargando estructura escolar...
        </div>
      ) : seccionesFiltradas.length === 0 ? (
        <EstadoVacio
          icono={GraduationCap}
          titulo="No hay secciones configuradas"
          descripcion="No se encontraron secciones activas para este nivel en el período escolar actual."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {seccionesFiltradas.map((sec) => {
            const ocupacion = sec.totalMatriculados || 0
            const cap = sec.capacidadMaxima || 1
            const porcentaje = Math.min(100, Math.round((ocupacion / cap) * 100))

            return (
              <div
                key={sec.id}
                className="group rounded-2xl border border-border/80 bg-card p-5 space-y-4 hover:border-foreground/30 transition-all duration-200 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium text-muted-foreground block">
                        Turno {sec.turno}
                      </span>
                      <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                        {sec.grado?.nombre}
                      </h3>
                      <p className="text-xs text-muted-foreground">Sección &ldquo;{sec.letra}&rdquo;</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted/60 text-foreground font-bold text-base border border-border/60">
                      {sec.letra}
                    </span>
                  </div>

                  <div className="text-xs space-y-1.5 rounded-xl bg-muted/30 border border-border/60 p-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Docente guía:</span>
                      <span className="font-medium text-foreground truncate max-w-[140px] text-right">
                        {sec.docenteGuia
                          ? `${sec.docenteGuia.nombres} ${sec.docenteGuia.apellidos}`
                          : 'Sin asignar'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Aula:</span>
                      <span className="font-medium text-foreground">{sec.aula || 'No asignada'}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Matrícula:</span>
                      <span className="font-semibold text-foreground tabular-nums">
                        {ocupacion} / {sec.capacidadMaxima} cupos
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-foreground/80 transition-all duration-300"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-border/60">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSeccionParaNomina(sec)}
                    className="flex-1 h-8 rounded-lg text-xs gap-1.5 border-border/80"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>Ver nómina</span>
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setSeccionParaInscribir(sec)}
                    className="h-8 rounded-lg text-xs gap-1.5 bg-foreground text-background hover:bg-foreground/90 font-medium px-3"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Inscribir</span>
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modales */}
      {seccionParaNomina && (
        <ModalNominaSeccion
          seccion={seccionParaNomina}
          abierto={Boolean(seccionParaNomina)}
          alCerrar={() => setSeccionParaNomina(null)}
          alInscribirNuevo={() => {
            const sec = seccionParaNomina
            setSeccionParaNomina(null)
            setSeccionParaInscribir(sec)
          }}
        />
      )}

      {seccionParaInscribir && (
        <ModalInscribirEstudiante
          seccion={seccionParaInscribir}
          abierto={Boolean(seccionParaInscribir)}
          alCerrar={() => setSeccionParaInscribir(null)}
          alInscribirExitoso={() => {
            refrescar()
          }}
        />
      )}
    </div>
  )
}
