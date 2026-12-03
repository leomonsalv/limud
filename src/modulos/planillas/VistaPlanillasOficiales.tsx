import { useState, useEffect } from 'react'
import {
  FileSpreadsheet,
  FileText,
  Printer,
  Award,
  Building2,
  Loader2,
  CalendarDays,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { servicioAcademico } from '@/servicios/academico'
import type { Seccion, EstudianteEnSeccion, PeriodoLectivo } from '@/tipos/academico'
import { ModalPlanillaMatriculaInicial } from './ModalPlanillaMatriculaInicial'
import { ModalConstanciaEstudio } from './ModalConstanciaEstudio'

export function VistaPlanillasOficiales() {
  const [periodoActivo, setPeriodoActivo] = useState<PeriodoLectivo | null>(null)
  const [secciones, setSecciones] = useState<Seccion[]>([])
  const [seccionSeleccionada, setSeccionSeleccionada] = useState<Seccion | null>(null)
  const [estudiantes, setEstudiantes] = useState<EstudianteEnSeccion[]>([])
  const [cargando, setCargando] = useState(true)

  // Modales
  const [modalMatriculaInicialAbierto, setModalMatriculaInicialAbierto] = useState(false)
  const [matriculaParaConstancia, setMatriculaParaConstancia] = useState<{
    id: string
    tipo: 'estudio' | 'inscripcion'
  } | null>(null)

  useEffect(() => {
    let activo = true

    const inicializar = async () => {
      try {
        const periodo = await servicioAcademico.obtenerPeriodoActivo()
        if (!activo || !periodo) return
        setPeriodoActivo(periodo)

        const listaSecciones = await servicioAcademico.obtenerSecciones(periodo.id)
        if (!activo) return
        setSecciones(listaSecciones)

        const secInicial = listaSecciones.find((s) => s.grado?.orden === 5) || listaSecciones[0] || null
        setSeccionSeleccionada(secInicial)
      } catch (err) {
        console.error('Error al inicializar planillas oficiales:', err)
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

  useEffect(() => {
    let activo = true
    if (!seccionSeleccionada) return

    const cargarEstudiantes = async () => {
      try {
        const list = await servicioAcademico.obtenerEstudiantesSeccion(seccionSeleccionada.id)
        if (activo) {
          setEstudiantes(list)
        }
      } catch (err) {
        console.error('Error al cargar estudiantes para planillas:', err)
      }
    }

    void cargarEstudiantes()

    return () => {
      activo = false
    }
  }, [seccionSeleccionada])

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Planillas Oficiales y Certificaciones"
        subtitulo="Emisión de formatos regulatorios de Matrícula Inicial, Constancias de Estudio e Inscripción para Zonas Educativas."
        icono={FileSpreadsheet}
        insignia={
          <Badge variant="outline" className="text-xs gap-1.5 py-0.5 border-border/80">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            {periodoActivo ? `Año ${periodoActivo.nombre}` : 'Período activo'}
          </Badge>
        }
      />

      {/* Selector de Sección */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-2">
        <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
          Grado y Sección para emitir documentación
        </label>
        <SelectEstilizado
          value={seccionSeleccionada?.id || ''}
          onChange={(e) => {
            const sec = secciones.find((s) => s.id === e.target.value) || null
            setSeccionSeleccionada(sec)
          }}
          aria-label="Seleccionar grado y sección para planillas"
          className="max-w-md"
        >
          {secciones.map((s) => (
            <option key={s.id} value={s.id}>
              {s.grado?.nombre} — Sección &quot;{s.letra}&quot; ({s.grado?.nivel === 'inicial' ? 'Inicial' : 'Primaria'} • {s.turno})
            </option>
          ))}
        </SelectEstilizado>
      </div>

      {/* Tarjetas de Documentos Oficiales Disponibles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Documento 1: Planilla de Matrícula Inicial MPPE */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col justify-between space-y-4 shadow-xs hover:border-foreground/30 transition-colors">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/60 text-foreground border border-border/60">
                <FileSpreadsheet className="h-4.5 w-4.5" />
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                Folleto Extra Oficio
              </Badge>
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Planilla Oficial de Matrícula Inicial
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Formato reglamentario entregado a la Zona Educativa y Supervisión Escolar con datos patronímicos de alumnos y representantes.
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-border/60">
            <div className="text-[11px] text-muted-foreground space-y-1">
              <p>• Incluye Cédula Escolar MPPE, fecha y edad al inicio del lapso.</p>
              <p>• Resumen estadístico reglamentario por sexo (V/H).</p>
            </div>
            <Button
              className="w-full h-8 gap-2 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium"
              onClick={() => setModalMatriculaInicialAbierto(true)}
              disabled={!seccionSeleccionada || cargando}
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Generar Planilla Oficial MPPE</span>
            </Button>
          </div>
        </div>

        {/* Documento 2: Resumen de Rendimiento y Rendición */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col justify-between space-y-4 shadow-xs hover:border-foreground/30 transition-colors">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/60 text-foreground border border-border/60">
                <Award className="h-4.5 w-4.5" />
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                Art. 108 RLOE
              </Badge>
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Resumen Final de Rendimiento Escolar
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Consolida los literales cualitativos (A, B, C, D, E), días hábiles y situación final de promoción al grado inmediato superior.
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-border/60">
            <div className="text-[11px] text-muted-foreground space-y-1">
              <p>• Cuadro general de rendimiento por los 3 Momentos.</p>
              <p>• Válido para expedientes de traslado y prosecución escolar.</p>
            </div>
            <Button
              variant="outline"
              className="w-full h-8 gap-2 text-xs rounded-lg border-border/80"
              onClick={() => setModalMatriculaInicialAbierto(true)}
              disabled={!seccionSeleccionada || cargando}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Ver Resumen de Rendimiento</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Nómina de Alumnos y Emisión Directa de Constancias */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/80 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Emisión de Constancias por Estudiante
            </h3>
            <p className="text-xs text-muted-foreground">
              {seccionSeleccionada?.grado?.nombre} &ldquo;{seccionSeleccionada?.letra}&rdquo; &bull;{' '}
              {estudiantes.length} {estudiantes.length === 1 ? 'estudiante matriculado' : 'estudiantes matriculados'}
            </p>
          </div>
          <Badge variant="outline" className="text-[10px] w-fit font-mono">
            Válidas para SAIME, Bancos y Traslados
          </Badge>
        </div>

        {cargando ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
            Cargando nómina...
          </div>
        ) : estudiantes.length === 0 ? (
          <EstadoVacio
            icono={FileText}
            titulo="No hay estudiantes en esta nómina"
            descripcion="Esta sección aún no posee alumnos matriculados para emitir constancias."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/20 text-muted-foreground font-medium text-[11px] uppercase border-b border-border/80">
                <tr>
                  <th className="px-3 py-2.5 w-10 text-center">N°</th>
                  <th className="px-3 py-2.5 w-28">Documento</th>
                  <th className="px-4 py-2.5">Apellidos y Nombres</th>
                  <th className="px-3 py-2.5 text-center w-12">Sexo</th>
                  <th className="px-4 py-2.5 text-right">Emisión Inmediata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {estudiantes.map((est) => (
                  <tr key={est.matriculaId} className="hover:bg-muted/40 transition-colors">
                    <td className="px-3 py-2.5 text-center font-mono font-medium text-muted-foreground">
                      {est.numeroLista}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-foreground font-medium">
                      {est.numeroDocumento}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-foreground">
                      {est.apellidos}, {est.nombres}
                    </td>
                    <td className="px-3 py-2.5 text-center font-medium text-muted-foreground">
                      {est.genero}
                    </td>
                    <td className="px-4 py-2.5 text-right space-x-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setMatriculaParaConstancia({ id: est.matriculaId, tipo: 'estudio' })
                        }
                        className="h-7 text-[11px] gap-1 px-2.5 rounded-lg border-border/80"
                      >
                        <FileText className="h-3 w-3 text-primary" />
                        <span>Estudio</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setMatriculaParaConstancia({ id: est.matriculaId, tipo: 'inscripcion' })
                        }
                        className="h-7 text-[11px] gap-1 px-2.5 rounded-lg border-border/80"
                      >
                        <Building2 className="h-3 w-3 text-emerald-600" />
                        <span>Inscripción</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modales */}
      {modalMatriculaInicialAbierto && seccionSeleccionada && (
        <ModalPlanillaMatriculaInicial
          seccion={seccionSeleccionada}
          abierto={modalMatriculaInicialAbierto}
          alCerrar={() => setModalMatriculaInicialAbierto(false)}
        />
      )}

      {matriculaParaConstancia && (
        <ModalConstanciaEstudio
          matriculaId={matriculaParaConstancia.id}
          tipoConstancia={matriculaParaConstancia.tipo}
          abierto={Boolean(matriculaParaConstancia)}
          alCerrar={() => setMatriculaParaConstancia(null)}
        />
      )}
    </div>
  )
}
