import { useState } from 'react'
import {
  SlidersHorizontal,
  BookOpen,
  CalendarRange,
  Scale,
  CheckCircle2,
  Save,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { useControlEstudios } from './ContextoControlEstudios'
import { ASIGNATURAS_MOCK } from './datosMock'

export function VistaConfiguracionMallas() {
  const { lapsos } = useControlEstudios()

  const [notaMinimaAprobatoria, setNotaMinimaAprobatoria] = useState(10)
  const [redondeoAutomatico, setRedondeoAutomatico] = useState(true)
  const [bloquearMorososAuto, setBloquearMorososAuto] = useState(true)
  const [planEstudioFiltro, setPlanEstudioFiltro] = useState<string>('todos')
  const [guardadoMsg, setGuardadoMsg] = useState<string | null>(null)

  const planesEstudioDisponibles = Array.from(
    new Set(ASIGNATURAS_MOCK.map((a) => a.planEstudio))
  )

  const asignaturasFiltradas = ASIGNATURAS_MOCK.filter((a) =>
    planEstudioFiltro === 'todos' ? true : a.planEstudio === planEstudioFiltro
  )

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Configuración y mallas curriculares"
        subtitulo="Parámetros de evaluación para Primaria y Secundaria, períodos/cortes y planes de estudio activos."
        icono={SlidersHorizontal}
        acciones={
          <Button
            type="button"
            size="sm"
            onClick={() =>
              setGuardadoMsg('Parámetros académicos guardados y sincronizados con el ciclo actual.')
            }
            className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
          >
            <Save className="h-3.5 w-3.5" />
            Guardar configuración
          </Button>
        }
      />

      {guardadoMsg && <BannerAlerta tipo="exito" mensaje={guardadoMsg} />}

      {/* Escalas de Calificación */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Secundaria */}
        <div className="rounded-xl border border-border/80 bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-[13px] font-semibold text-foreground">
                Escala Cuantitativa (Secundaria)
              </h2>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              0 – 20 pts
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CampoFormulario etiqueta="Nota mínima aprobatoria" ayuda="Escala MPPE">
              <Input
                type="number"
                min={1}
                max={20}
                value={notaMinimaAprobatoria}
                onChange={(e) => {
                  setNotaMinimaAprobatoria(Number(e.target.value) || 10)
                  setGuardadoMsg(null)
                }}
                className="h-9 text-xs tabular-nums"
              />
            </CampoFormulario>

            <CampoFormulario etiqueta="Regla de redondeo">
              <button
                type="button"
                onClick={() => {
                  setRedondeoAutomatico((v) => !v)
                  setGuardadoMsg(null)
                }}
                className={`flex h-9 w-full items-center justify-between rounded-lg border px-3 text-xs transition-colors ${
                  redondeoAutomatico
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium'
                    : 'border-border bg-background text-muted-foreground'
                }`}
              >
                <span>{redondeoAutomatico ? 'Redondeo al entero (>= .5)' : 'Mantener decimales'}</span>
                <CheckCircle2 className="h-3.5 w-3.5" />
              </button>
            </CampoFormulario>
          </div>

          <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              Bloquear visibilidad de boleta ante solvencia pendiente
            </span>
            <button
              type="button"
              onClick={() => {
                setBloquearMorososAuto((v) => !v)
                setGuardadoMsg(null)
              }}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-colors ${
                bloquearMorososAuto
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-muted text-muted-foreground'
              }`}
            >
              {bloquearMorososAuto ? 'Activo' : 'Desactivado'}
            </button>
          </div>
        </div>

        {/* Primaria */}
        <div className="rounded-xl border border-border/80 bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-[13px] font-semibold text-foreground">
                Escala Cualitativa (Primaria)
              </h2>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              Literales A – E
            </Badge>
          </div>

          <div className="space-y-1.5 text-xs">
            {[
              { lit: 'A', desc: 'Alcanzó todas las competencias con desempeño sobresaliente.' },
              { lit: 'B', desc: 'Alcanzó las competencias previstas para el grado.' },
              { lit: 'C', desc: 'Alcanzó la mayoría de competencias; continúa en proceso.' },
              { lit: 'D', desc: 'Alcanzó algunas competencias; requiere acompañamiento.' },
              { lit: 'E', desc: 'No alcanzó las competencias mínimas del momento.' },
            ].map((item) => (
              <div
                key={item.lit}
                className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-background px-3 py-1.5"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted font-mono text-[11px] font-bold">
                  {item.lit}
                </span>
                <span className="text-muted-foreground text-[11px]">{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cortes / Momentos */}
      <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border/60">
          <CalendarRange className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-[13px] font-semibold text-foreground">
            Cortes y momentos del año escolar
          </h2>
        </div>
        <div className="divide-y divide-border/60">
          {lapsos.map((lapso) => (
            <div
              key={lapso.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 text-xs"
            >
              <div>
                <p className="font-medium text-foreground">{lapso.nombre}</p>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  {lapso.fechaInicio} → {lapso.fechaFin}
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium self-start sm:self-center ${
                  lapso.estado === 'abierto'
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : lapso.estado === 'en_cierre'
                      ? 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      : 'border-border bg-muted text-muted-foreground'
                }`}
              >
                {lapso.estado === 'abierto'
                  ? 'Abierto para carga'
                  : lapso.estado === 'en_cierre'
                    ? 'Corte en cierre'
                    : 'Cerrado'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Múltiples Planes de Estudio / Mallas */}
      <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-[13px] font-semibold text-foreground">
              Planes de estudio y mallas curriculares
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center rounded-lg border border-border/80 bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => setPlanEstudioFiltro('todos')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                planEstudioFiltro === 'todos'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Todos
            </button>
            {planesEstudioDisponibles.map((plan) => (
              <button
                key={plan}
                type="button"
                onClick={() => setPlanEstudioFiltro(plan)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                  planEstudioFiltro === plan
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {plan}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/70 bg-muted/30 text-[11px] font-medium text-muted-foreground">
                <th className="py-2.5 px-4">Código</th>
                <th className="py-2.5 px-4">Asignatura / Área</th>
                <th className="py-2.5 px-4">Plan de estudio</th>
                <th className="py-2.5 px-4">Nivel</th>
                <th className="py-2.5 px-4 text-center">Horas / sem.</th>
                <th className="py-2.5 px-4">Docente titular</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {asignaturasFiltradas.map((asig) => (
                <tr key={asig.id} className="hover:bg-muted/20">
                  <td className="py-2.5 px-4 font-mono text-[11px] text-muted-foreground">
                    {asig.codigo}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-foreground">{asig.nombre}</td>
                  <td className="py-2.5 px-4 text-muted-foreground">{asig.planEstudio}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="text-[10px] font-normal">
                      {asig.nivel === 'primaria' ? 'Primaria' : 'Secundaria'}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4 text-center tabular-nums font-medium">
                    {asig.horasSemanales} h
                  </td>
                  <td className="py-2.5 px-4 text-muted-foreground">{asig.docenteNombre}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
