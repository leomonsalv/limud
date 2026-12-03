import {
  LayoutGrid,
  ClipboardList,
  PenLine,
  FileCheck2,
  FileSpreadsheet,
  SlidersHorizontal,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { ProveedorControlEstudios, useControlEstudios } from './ContextoControlEstudios'
import { VistaOverviewControlEstudios } from './VistaOverviewControlEstudios'
import { VistaPlanesEvaluacion } from './VistaPlanesEvaluacion'
import { VistaCargaNotas } from './VistaCargaNotas'
import { VistaBoletasCortes } from './VistaBoletasCortes'
import { VistaReportesActas } from './VistaReportesActas'
import { VistaConfiguracionMallas } from './VistaConfiguracionMallas'
import type { SubvistaControlEstudios } from './tipos'

interface ItemNavSecundaria {
  id: SubvistaControlEstudios
  label: string
  grupo: 'General' | 'Operación' | 'Emisión y Ajustes'
  icono: ComponentType<{ className?: string }>
  conteo?: number
  tonoConteo?: 'aviso' | 'peligro'
}

function ContenidoControlEstudios() {
  const { vistaActiva, setVistaActiva, planesFiltrados, boletasFiltradas } = useControlEstudios()

  const pendientesPlanes = planesFiltrados.filter(
    (p) => p.estado === 'en_revision' || p.estado === 'observado'
  ).length
  const bloqueadasBoletas = boletasFiltradas.filter((b) => b.bloqueadaAdministrativamente).length

  const itemsNav: ItemNavSecundaria[] = [
    { id: 'overview', label: 'Overview', grupo: 'General', icono: LayoutGrid },
    {
      id: 'planes',
      label: 'Planes de evaluación',
      grupo: 'Operación',
      icono: ClipboardList,
      conteo: pendientesPlanes > 0 ? pendientesPlanes : undefined,
      tonoConteo: 'aviso',
    },
    { id: 'notas', label: 'Carga de notas', grupo: 'Operación', icono: PenLine },
    {
      id: 'boletas',
      label: 'Boletas y cortes',
      grupo: 'Emisión y Ajustes',
      icono: FileCheck2,
      conteo: bloqueadasBoletas > 0 ? bloqueadasBoletas : undefined,
      tonoConteo: 'peligro',
    },
    { id: 'reportes', label: 'Reportes y actas', grupo: 'Emisión y Ajustes', icono: FileSpreadsheet },
    { id: 'configuracion', label: 'Configuración y mallas', grupo: 'Emisión y Ajustes', icono: SlidersHorizontal },
  ]

  const grupos: ItemNavSecundaria['grupo'][] = ['General', 'Operación', 'Emisión y Ajustes']

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      {/* Second-level navigation: Barra lateral secundaria del módulo */}
      <aside
        aria-label="Navegación de Control de Estudios"
        className="w-full lg:w-56 shrink-0 lg:sticky lg:top-20 print:hidden"
      >
        {/* Encabezado compacto en desktop */}
        <div className="hidden lg:block px-2.5 pb-3 mb-2 border-b border-border/60">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            Control de Estudios
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Gestión académica integral
          </p>
        </div>

        {/* Vista móvil/tablet: selector horizontal compacto */}
        <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1">
          {itemsNav.map((item) => {
            const Icono = item.icono
            const activa = vistaActiva === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setVistaActiva(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap transition-colors ${
                  activa
                    ? 'bg-foreground text-background font-medium'
                    : 'border border-border/80 bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icono className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
                {typeof item.conteo === 'number' && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-medium tabular-nums ${
                      activa
                        ? 'bg-background/20 text-background'
                        : 'bg-muted text-foreground'
                    }`}
                  >
                    {item.conteo}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Vista desktop: Second-level vertical sidebar */}
        <nav className="hidden lg:block space-y-4">
          {grupos.map((grupo) => {
            const itemsGrupo = itemsNav.filter((i) => i.grupo === grupo)
            return (
              <div key={grupo} className="space-y-0.5">
                {grupo !== 'General' && (
                  <p className="px-2.5 pb-1 text-[11px] font-medium text-muted-foreground/75">
                    {grupo}
                  </p>
                )}
                {itemsGrupo.map((item) => {
                  const Icono = item.icono
                  const activa = vistaActiva === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setVistaActiva(item.id)}
                      className={`group flex w-full items-center justify-between gap-2 rounded-lg px-2.5 h-8.5 text-[13px] transition-colors text-left ${
                        activa
                          ? 'bg-foreground/[0.07] text-foreground font-medium dark:bg-foreground/[0.12]'
                          : 'text-muted-foreground font-normal hover:bg-foreground/[0.04] hover:text-foreground'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icono
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            activa
                              ? 'text-foreground'
                              : 'text-muted-foreground/75 group-hover:text-foreground'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {typeof item.conteo === 'number' && (
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                            item.tonoConteo === 'peligro'
                              ? 'bg-red-500/15 text-red-700 dark:text-red-400'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {item.conteo}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </nav>
      </aside>

      {/* Contenido principal de la subvista */}
      <div className="flex-1 min-w-0 w-full space-y-5">
        {vistaActiva === 'overview' && <VistaOverviewControlEstudios />}
        {vistaActiva === 'planes' && <VistaPlanesEvaluacion />}
        {vistaActiva === 'notas' && <VistaCargaNotas />}
        {vistaActiva === 'boletas' && <VistaBoletasCortes />}
        {vistaActiva === 'reportes' && <VistaReportesActas />}
        {vistaActiva === 'configuracion' && <VistaConfiguracionMallas />}
      </div>
    </div>
  )
}

export function ModuloControlEstudios() {
  return (
    <ProveedorControlEstudios>
      <ContenidoControlEstudios />
    </ProveedorControlEstudios>
  )
}
