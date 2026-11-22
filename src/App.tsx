import { useState } from 'react'
import { ProveedorTema } from '@/contextos/ContextoTema'
import { ProveedorAutenticacion } from '@/contextos/ContextoAutenticacion'
import { BarraNavegacion } from '@/components/layout/BarraNavegacion'
import { BarraLateral } from '@/components/layout/BarraLateral'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  CalendarCheck2,
  Clock,
  ShieldCheck,
  FolderTree,
  Sparkles,
} from 'lucide-react'

const MODULOS_INFO = [
  {
    id: 'estudiantes',
    titulo: 'Estudiantes',
    descripcion: 'Gestión de expedientes, fichas personales y datos de contacto.',
    icono: Users,
    estado: 'Estructura lista',
  },
  {
    id: 'docentes',
    titulo: 'Docentes',
    descripcion: 'Cuerpo académico, especialidades y asignación de materias.',
    icono: GraduationCap,
    estado: 'Estructura lista',
  },
  {
    id: 'cursos',
    titulo: 'Cursos y Materias',
    descripcion: 'Malla curricular, grados, secciones y distribución horaria.',
    icono: BookOpen,
    estado: 'Estructura lista',
  },
  {
    id: 'calificaciones',
    titulo: 'Calificaciones',
    descripcion: 'Registro de evaluaciones, notas por periodo y boletines.',
    icono: ClipboardCheck,
    estado: 'Estructura lista',
  },
  {
    id: 'asistencia',
    titulo: 'Asistencia Escolar',
    descripcion: 'Control de presencia diaria, tardanzas y justificaciones.',
    icono: CalendarCheck2,
    estado: 'Estructura lista',
  },
  {
    id: 'horarios',
    titulo: 'Horarios y Aulas',
    descripcion: 'Planificación de bloques lectivos y asignación de espacios.',
    icono: Clock,
    estado: 'Estructura lista',
  },
]

function ContenidoPrincipal() {
  const [moduloActivo, setModuloActivo] = useState('dashboard')

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <BarraNavegacion />

      <div className="flex flex-1">
        <BarraLateral
          moduloActivo={moduloActivo}
          alSeleccionarModulo={(id) => setModuloActivo(id)}
        />

        <main className="flex-1 p-6 md:p-8 max-w-7xl">
          {/* Encabezado Principal */}
          <div className="mb-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="text-xs font-semibold uppercase tracking-wider text-primary border-primary/30">
                Sistema de Gestión Escolar
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Versión 0.1.0
              </Badge>
              <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
                Configuración Exitosa
              </Badge>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Bienvenido a <span className="text-primary">Limud</span>
            </h1>

            <p className="text-base text-muted-foreground max-w-2xl">
              Proyecto base configurado completamente en español con React, Tailwind CSS y Shadcn UI.
              La estructura de carpetas, tipos de datos, constantes y arquitectura modular están listas
              para iniciar el desarrollo de las funcionalidades.
            </p>
          </div>

          {/* Tarjeta de estado de configuración */}
          <Card className="mb-8 border-dashed">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Sparkles className="h-4 w-4" />
                <span>Estado de la Configuración Base</span>
              </div>
              <CardTitle className="text-xl">Entorno Preparado</CardTitle>
              <CardDescription>
                Se han configurado las herramientas fundamentales sin implementar lógica de negocio todavía.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground font-medium">Framework</p>
                  <p className="font-semibold mt-1">React + TypeScript</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground font-medium">Estilos</p>
                  <p className="font-semibold mt-1">Tailwind CSS v4</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground font-medium">Componentes UI</p>
                  <p className="font-semibold mt-1">Shadcn UI</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground font-medium">Idioma</p>
                  <p className="font-semibold mt-1">Español (100%)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Módulos Planificados */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Módulos Escolares Planificados</h2>
                <p className="text-xs text-muted-foreground">
                  Estructura modular lista en <code className="bg-muted px-1.5 py-0.5 rounded text-xs">src/modulos/</code>
                </p>
              </div>
              <Button variant="outline" size="sm" className="hidden sm:inline-flex gap-1.5 text-xs">
                <FolderTree className="h-3.5 w-3.5" />
                <span>src/</span>
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MODULOS_INFO.map((mod) => {
                const Icono = mod.icono
                return (
                  <Card key={mod.id} className="transition-all hover:shadow-sm">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icono className="h-5 w-5" />
                        </div>
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">
                          {mod.estado}
                        </Badge>
                      </div>
                      <CardTitle className="text-base mt-2">{mod.titulo}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {mod.descripcion}
                      </p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Nota informativa */}
          <div className="mt-8 flex items-center gap-3 rounded-lg border bg-card p-4 text-xs text-muted-foreground">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
            <p>
              <strong>Nota de configuración:</strong> Siguiendo las instrucciones, ningún módulo ni funcionalidad
              específica ha sido implementada todavía. La base de código cuenta con tipado estricto, constantes
              escolares y estructura por dominios.
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ProveedorTema temaPorDefecto="sistema">
      <ProveedorAutenticacion>
        <ContenidoPrincipal />
      </ProveedorAutenticacion>
    </ProveedorTema>
  )
}
