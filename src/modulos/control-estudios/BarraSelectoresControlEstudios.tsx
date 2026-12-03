import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check, Search, RotateCcw } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useControlEstudios } from './ContextoControlEstudios'
import type { FiltroNivel } from './tipos'

const OPCIONES_NIVEL: { id: FiltroNivel; etiqueta: string }[] = [
  { id: 'todos', etiqueta: 'Todos' },
  { id: 'primaria', etiqueta: 'Primaria' },
  { id: 'secundaria', etiqueta: 'Secundaria' },
]

interface OpcionPill {
  valor: string
  etiqueta: string
  detalle?: string
}

function SelectorPill({
  valor,
  opciones,
  alCambiar,
  etiquetaPrefijo,
  anchoMenu = 'w-56',
}: {
  valor: string
  opciones: OpcionPill[]
  alCambiar: (val: string) => void
  etiquetaPrefijo?: string
  anchoMenu?: string
}) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) return
    const manejarClickFuera = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAbierto(false)
      }
    }
    const manejarEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(false)
    }
    document.addEventListener('mousedown', manejarClickFuera)
    window.addEventListener('keydown', manejarEsc)
    return () => {
      document.removeEventListener('mousedown', manejarClickFuera)
      window.removeEventListener('keydown', manejarEsc)
    }
  }, [abierto])

  const seleccionada = opciones.find((o) => o.valor === valor) || opciones[0]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
          abierto
            ? 'border-foreground/40 bg-accent text-foreground'
            : 'border-border/80 bg-background text-foreground hover:bg-accent/50'
        }`}
      >
        {etiquetaPrefijo && (
          <span className="text-muted-foreground font-normal">{etiquetaPrefijo}</span>
        )}
        <span className="tabular-nums">{seleccionada?.etiqueta}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
            abierto ? 'rotate-180' : ''
          }`}
        />
      </button>

      {abierto && (
        <div
          className={`absolute left-0 top-full z-40 mt-1.5 ${anchoMenu} rounded-xl border border-border bg-popover p-1 shadow-lg`}
        >
          <div className="max-h-64 overflow-y-auto space-y-0.5">
            {opciones.map((op) => {
              const activa = op.valor === valor
              return (
                <button
                  key={op.valor}
                  type="button"
                  onClick={() => {
                    alCambiar(op.valor)
                    setAbierto(false)
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    activa
                      ? 'bg-accent text-foreground font-medium'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate">{op.etiqueta}</p>
                    {op.detalle && (
                      <p className="text-[10px] text-muted-foreground truncate">{op.detalle}</p>
                    )}
                  </div>
                  {activa && <Check className="h-3.5 w-3.5 shrink-0 text-foreground" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

interface BarraSelectoresControlEstudiosProps {
  mostrarAsignatura?: boolean
  mostrarBusqueda?: boolean
  placeholderBusqueda?: string
}

export function BarraSelectoresControlEstudios({
  mostrarAsignatura = true,
  mostrarBusqueda = true,
  placeholderBusqueda = 'Buscar alumno, docente o materia...',
}: BarraSelectoresControlEstudiosProps) {
  const {
    filtros,
    actualizarFiltros,
    restablecerFiltros,
    anosEscolares,
    lapsos,
    seccionesDisponibles,
    asignaturasDisponibles,
  } = useControlEstudios()

  const hayFiltrosPersonalizados =
    filtros.nivel !== 'todos' ||
    filtros.seccionId !== 'todas' ||
    filtros.asignaturaId !== 'todas' ||
    filtros.busqueda.trim() !== ''

  const opcionesAno: OpcionPill[] = anosEscolares.map((a) => ({
    valor: a.id,
    etiqueta: a.nombre,
    detalle: a.activo ? 'Año escolar en curso' : 'Histórico',
  }))

  const opcionesLapso: OpcionPill[] = lapsos.map((l) => ({
    valor: l.id,
    etiqueta: l.corto,
    detalle: `${l.nombre} · ${
      l.estado === 'abierto' ? 'Abierto' : l.estado === 'en_cierre' ? 'En cierre' : 'Cerrado'
    }`,
  }))

  const opcionesSeccion: OpcionPill[] = [
    {
      valor: 'todas',
      etiqueta: 'Todas las secciones',
      detalle: `${seccionesDisponibles.length} secciones disponibles`,
    },
    ...seccionesDisponibles.map((s) => ({
      valor: s.id,
      etiqueta: `${s.gradoNombre} "${s.letra}"`,
      detalle: `${s.nivel === 'primaria' ? 'Primaria' : 'Secundaria'} · ${s.docenteGuia}`,
    })),
  ]

  const opcionesAsignatura: OpcionPill[] = [
    {
      valor: 'todas',
      etiqueta: 'Todas las asignaturas',
      detalle: `${asignaturasDisponibles.length} materias en contexto`,
    },
    ...asignaturasDisponibles.map((a) => ({
      valor: a.id,
      etiqueta: a.nombre,
      detalle: `${a.codigo} · ${a.docenteNombre}`,
    })),
  ]

  return (
    <div
      aria-label="Filtros de contexto académico"
      className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 pb-1"
    >
      {/* Izquierda: Segmented Nivel + Pills de contexto */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Nivel educativo"
          className="inline-flex h-8 items-center rounded-lg border border-border/80 bg-muted/40 p-0.5"
        >
          {OPCIONES_NIVEL.map((op) => {
            const activo = filtros.nivel === op.id
            return (
              <button
                key={op.id}
                type="button"
                onClick={() => actualizarFiltros({ nivel: op.id })}
                className={`h-7 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-all ${
                  activo
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {op.etiqueta}
              </button>
            )
          })}
        </div>

        <SelectorPill
          valor={filtros.anoEscolarId}
          opciones={opcionesAno}
          alCambiar={(val) => actualizarFiltros({ anoEscolarId: val })}
          anchoMenu="w-44"
        />

        <SelectorPill
          valor={filtros.lapsoId}
          opciones={opcionesLapso}
          alCambiar={(val) => actualizarFiltros({ lapsoId: val })}
          anchoMenu="w-56"
        />

        <SelectorPill
          valor={filtros.seccionId}
          opciones={opcionesSeccion}
          alCambiar={(val) => actualizarFiltros({ seccionId: val })}
          anchoMenu="w-64"
        />

        {mostrarAsignatura && (
          <SelectorPill
            valor={filtros.asignaturaId}
            opciones={opcionesAsignatura}
            alCambiar={(val) => actualizarFiltros({ asignaturaId: val })}
            anchoMenu="w-64"
          />
        )}

        {hayFiltrosPersonalizados && (
          <button
            type="button"
            onClick={restablecerFiltros}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Restablecer
          </button>
        )}
      </div>

      {/* Derecha: Búsqueda compacta */}
      {mostrarBusqueda && (
        <div className="relative w-full xl:w-60 shrink-0">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={filtros.busqueda}
            onChange={(e) => actualizarFiltros({ busqueda: e.target.value })}
            placeholder={placeholderBusqueda}
            className="h-8 pl-8 text-xs rounded-lg bg-background"
          />
        </div>
      )}
    </div>
  )
}
