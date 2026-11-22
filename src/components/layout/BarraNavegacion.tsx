import { GraduationCap, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTema } from '@/hooks/useTema'

interface BarraNavegacionProps {
  alAlternarMenu?: () => void
}

export function BarraNavegacion({ alAlternarMenu }: BarraNavegacionProps) {
  const { tema, cambiarTema } = useTema()

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
      <div className="flex items-center gap-3">
        {alAlternarMenu && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={alAlternarMenu}
            aria-label="Abrir menú"
          >
            <span className="text-xl">☰</span>
          </Button>
        )}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">Limud</span>
            <span className="hidden text-xs text-muted-foreground sm:inline-block sm:ml-2">
              Gestión Escolar
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="outline" className="hidden sm:inline-flex border-primary/20 text-xs">
          Año Lectivo 2026
        </Badge>
        <Badge variant="secondary" className="text-xs">
          Modo Demo
        </Badge>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => cambiarTema(tema === 'oscuro' ? 'claro' : 'oscuro')}
          title="Alternar tema"
          aria-label="Alternar tema claro y oscuro"
        >
          {tema === 'oscuro' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  )
}
