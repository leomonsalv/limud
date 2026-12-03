import { useState, useEffect } from 'react'
import { X, MessageSquare, CheckCircle2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { DialogoBase } from '@/components/ui/dialogo-base'
import type { EstudianteControlMock } from './tipos'

interface DrawerComentarioNotaProps {
  estudiante: EstudianteControlMock | null
  comentarioInicial: string
  subtituloContexto: string
  alCerrar: () => void
  alGuardar: (estudianteId: string, comentario: string) => void
}

const PLANTILLAS_RAPIDAS = [
  'Excelente desempeño y participación constante en clase.',
  'Cumple con las asignaciones; se sugiere reforzar la práctica en casa.',
  'Requiere acompañamiento y nivelación en los contenidos del momento.',
  'Pendiente por evaluación diferida con justificativo.',
]

export function DrawerComentarioNota({
  estudiante,
  comentarioInicial,
  subtituloContexto,
  alCerrar,
  alGuardar,
}: DrawerComentarioNotaProps) {
  const [texto, setTexto] = useState(comentarioInicial)

  useEffect(() => {
    if (!estudiante) return
    const manejarEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', manejarEsc)
    return () => window.removeEventListener('keydown', manejarEsc)
  }, [estudiante, alCerrar])

  if (!estudiante) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={alCerrar} />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-card border-l border-border shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-border/80 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground truncate">
              {estudiante.apellidos}, {estudiante.nombres}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Lista #{estudiante.numeroLista} · {estudiante.cedulaEscolar} · {subtituloContexto}
            </p>
          </div>
          <button
            type="button"
            onClick={alCerrar}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            aria-label="Cerrar panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <CampoFormulario
            etiqueta="Observación o comentario pedagógico individual"
            ayuda="Visible en la boleta y corte del estudiante."
          >
            <TextareaEstilizado
              rows={5}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe fortalezas, recomendaciones o seguimiento académico del estudiante..."
            />
          </CampoFormulario>

          <div className="space-y-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              Sugerencias rápidas
            </p>
            <div className="space-y-1.5">
              {PLANTILLAS_RAPIDAS.map((plantilla) => (
                <button
                  key={plantilla}
                  type="button"
                  onClick={() =>
                    setTexto((prev) => (prev.trim() ? `${prev.trim()} ${plantilla}` : plantilla))
                  }
                  className="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-left text-xs text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
                >
                  + {plantilla}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-border/80 bg-muted/20 px-5 py-3.5 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={alCerrar}
            className="h-8 text-xs rounded-lg"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              alGuardar(estudiante.id, texto.trim())
              alCerrar()
            }}
            className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Guardar comentario
          </Button>
        </div>
      </aside>
    </div>
  )
}

interface ModalComentarioGrupalProps {
  abierto: boolean
  alCerrar: () => void
  totalEstudiantes: number
  alAplicar: (comentario: string, modo: 'reemplazar' | 'solo_vacios') => void
}

export function ModalComentarioGrupal({
  abierto,
  alCerrar,
  totalEstudiantes,
  alAplicar,
}: ModalComentarioGrupalProps) {
  const [texto, setTexto] = useState('')
  const [modo, setModo] = useState<'solo_vacios' | 'reemplazar'>('solo_vacios')

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Comentario grupal para la sección"
      descripcion={`Aplica una observación compartida a los ${totalEstudiantes} estudiantes en contexto.`}
      icono={Users}
      tamano="md"
      pie={
        <div className="flex items-center justify-end gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={alCerrar}
            className="h-8 text-xs rounded-lg"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!texto.trim()}
            onClick={() => {
              alAplicar(texto.trim(), modo)
              setTexto('')
              alCerrar()
            }}
            className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Aplicar comentario
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <CampoFormulario etiqueta="Texto del comentario grupal" requerido>
          <TextareaEstilizado
            rows={4}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ej. Felicitaciones por su participación en el proyecto científico del 2do Momento..."
          />
        </CampoFormulario>

        <div className="space-y-2">
          <p className="text-xs font-medium text-foreground">Modo de aplicación</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setModo('solo_vacios')}
              className={`rounded-xl border p-3 text-left transition-colors ${
                modo === 'solo_vacios'
                  ? 'border-foreground bg-accent/50'
                  : 'border-border/80 hover:bg-muted/40'
              }`}
            >
              <p className="text-xs font-medium text-foreground">Solo estudiantes sin comentario</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Respeta las observaciones individuales existentes.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setModo('reemplazar')}
              className={`rounded-xl border p-3 text-left transition-colors ${
                modo === 'reemplazar'
                  ? 'border-foreground bg-accent/50'
                  : 'border-border/80 hover:bg-muted/40'
              }`}
            >
              <p className="text-xs font-medium text-foreground">Aplicar a toda la sección</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Sobrescribe el comentario en los {totalEstudiantes} alumnos.
              </p>
            </button>
          </div>
        </div>
      </div>
    </DialogoBase>
  )
}
