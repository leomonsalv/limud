import {
  Users,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  BookOpen,
  Check,
} from 'lucide-react'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import {
  ROLES,
  ETIQUETAS_ROLES,
  DESCRIPCIONES_ROLES,
  type RolUsuario,
} from '@/constantes/roles'

interface SelectorRolModalProps {
  abierto: boolean
  alCerrar: () => void
}

const ICONOS_ROL: Record<RolUsuario, React.ComponentType<{ className?: string }>> = {
  [ROLES.ADMIN]: ShieldCheck,
  [ROLES.COORDINADOR]: UserCheck,
  [ROLES.PROFESOR]: GraduationCap,
  [ROLES.ESTUDIANTE]: BookOpen,
  [ROLES.REPRESENTANTE]: Users,
}

export function SelectorRolModal({ abierto, alCerrar }: SelectorRolModalProps) {
  const { roles, rolActivo, cambiarRolActivo } = useAutenticacion()

  const handleSeleccionar = (rol: RolUsuario) => {
    cambiarRolActivo(rol)
    alCerrar()
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Cambiar Rol Activo"
      descripcion="Selecciona el perfil con el que deseas trabajar en esta sesión escolar:"
      tamano="md"
    >
      <div className="space-y-2">
        {roles.map((item) => {
          const Icono = ICONOS_ROL[item.rol] || Users
          const estaActivo = rolActivo === item.rol

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSeleccionar(item.rol)}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                estaActivo
                  ? 'border-primary bg-primary/10 shadow-xs'
                  : 'border-border/80 hover:border-foreground/30 hover:bg-muted/40'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                    estaActivo
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted/50 text-foreground border-border/80'
                  }`}
                >
                  <Icono className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-foreground">
                      {ETIQUETAS_ROLES[item.rol]}
                    </span>
                    {estaActivo && (
                      <span className="text-[10px] uppercase font-semibold tracking-wider text-primary">
                        Activo
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {DESCRIPCIONES_ROLES[item.rol]}
                  </p>
                </div>
              </div>

              {estaActivo && (
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3 w-3 stroke-[3]" />
                </div>
              )}
            </button>
          )
        })}
      </div>
    </DialogoBase>
  )
}
