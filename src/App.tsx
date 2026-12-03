import { useEffect, useState } from 'react'
import { ProveedorTema } from '@/contextos/ContextoTema'
import { ProveedorAutenticacion } from '@/contextos/ContextoAutenticacion'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { BarraNavegacion } from '@/components/layout/BarraNavegacion'
import { BarraLateral } from '@/components/layout/BarraLateral'
import { PaletaComandos } from '@/components/layout/PaletaComandos'
import { ITEMS_MENU } from '@/components/layout/menuNavegacion'
import {
  GraduationCap,
  Loader2,
} from 'lucide-react'
import { PaginaInicioSesion } from '@/modulos/autenticacion/PaginaInicioSesion'
import { PaginaEstablecerClave } from '@/modulos/autenticacion/PaginaEstablecerClave'
import { SelectorRolModal } from '@/modulos/autenticacion/SelectorRolModal'
import { ModalInvitarUsuario } from '@/modulos/autenticacion/ModalInvitarUsuario'
import { VistaEstructuraAcademica } from '@/modulos/academico'
import { ModuloControlEstudios } from '@/modulos/control-estudios'
import { VistaPlanillasOficiales } from '@/modulos/planillas'
import { VistaFacturacionCobranza } from '@/modulos/cobranza'
import { VistaAsistenciaLibroVida } from '@/modulos/asistencia'
import { VistaComunicacionCorreo } from '@/modulos/comunicacion'
import { VistaDashboard } from '@/modulos/dashboard'

function ContenidoPrincipal() {
  const [moduloActivo, setModuloActivo] = useState('dashboard')
  const [busquedaAbierta, setBusquedaAbierta] = useState(false)
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false)
  const [barraColapsada, setBarraColapsada] = useState(false)
  const [modalRolAbierto, setModalRolAbierto] = useState(false)
  const [modalInvitarAbierto, setModalInvitarAbierto] = useState(false)

  useEffect(() => {
    const manejarAtajo = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setBusquedaAbierta((prev) => !prev)
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        setBarraColapsada((prev) => !prev)
      }
    }
    window.addEventListener('keydown', manejarAtajo)
    return () => window.removeEventListener('keydown', manejarAtajo)
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground flex print:block">
      <BarraLateral
        moduloActivo={moduloActivo}
        alSeleccionarModulo={(id) => setModuloActivo(id)}
        abiertoMovil={menuMovilAbierto}
        alCerrarMovil={() => setMenuMovilAbierto(false)}
        colapsadoEscritorio={barraColapsada}
        alAbrirInvitar={() => setModalInvitarAbierto(true)}
        alAbrirSelectorRol={() => setModalRolAbierto(true)}
      />

      <div className="flex flex-1 flex-col min-w-0 min-h-screen">
        <BarraNavegacion
          moduloActivo={moduloActivo}
          alSeleccionarModulo={(id) => setModuloActivo(id)}
          alAlternarMenuMovil={() => setMenuMovilAbierto((v) => !v)}
          alAlternarBarraEscritorio={() => setBarraColapsada((v) => !v)}
          alAbrirBusqueda={() => setBusquedaAbierta(true)}
        />

        <main className="flex-1 p-5 sm:p-7 md:p-8 max-w-7xl w-full mx-auto">
          {/* Navegación y Encabezado de Módulo */}
          {moduloActivo !== 'dashboard' ? (
            <div className="space-y-6">
              {moduloActivo === 'control-estudios' ? (
                <ModuloControlEstudios />
              ) : moduloActivo === 'planillas-oficiales' ? (
                <VistaPlanillasOficiales />
              ) : moduloActivo === 'cobranzas' ? (
                <VistaFacturacionCobranza />
              ) : moduloActivo === 'asistencia' ? (
                <VistaAsistenciaLibroVida />
              ) : moduloActivo === 'comunicacion' ? (
                <VistaComunicacionCorreo />
              ) : moduloActivo === 'inscripcion' ? (
                <VistaEstructuraAcademica />
              ) : (
                <div className="rounded-xl border border-dashed border-border p-12 text-center">
                  <h3 className="text-lg font-semibold text-foreground">
                    {ITEMS_MENU.find((m) => m.id === moduloActivo)?.titulo || 'Módulo en desarrollo'}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                    Este módulo está planificado en la arquitectura y se conectará en las siguientes fases.
                  </p>
                  <button
                    onClick={() => setModuloActivo('dashboard')}
                    className="mt-4 text-xs font-semibold text-primary hover:underline"
                  >
                    Regresar al Inicio
                  </button>
                </div>
              )}
            </div>
          ) : (
            <VistaDashboard alIrAModulo={(id) => setModuloActivo(id)} />
          )}
        </main>
      </div>

      <PaletaComandos
        abierto={busquedaAbierta}
        alCerrar={() => setBusquedaAbierta(false)}
        alSeleccionarModulo={(id) => setModuloActivo(id)}
      />

      <SelectorRolModal
        abierto={modalRolAbierto}
        alCerrar={() => setModalRolAbierto(false)}
      />

      <ModalInvitarUsuario
        abierto={modalInvitarAbierto}
        alCerrar={() => setModalInvitarAbierto(false)}
      />
    </div>
  )
}

function ContenedorApp() {
  const { estaAutenticado, cargando } = useAutenticacion()
  const [vistaAuth, setVistaAuth] = useState<'login' | 'establecer-clave'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('invitacion')) return 'establecer-clave'
    }
    return 'login'
  })
  const [tokenInvitacion] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      return params.get('invitacion') || ''
    }
    return ''
  })

  if (cargando) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg animate-pulse">
          <GraduationCap className="h-8 w-8" />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Cargando Limud...</span>
        </div>
      </div>
    )
  }

  if (!estaAutenticado) {
    if (vistaAuth === 'establecer-clave') {
      return (
        <PaginaEstablecerClave
          tokenInicial={tokenInvitacion}
          alVolverAlLogin={() => setVistaAuth('login')}
          alExito={() => setVistaAuth('login')}
        />
      )
    }

    return <PaginaInicioSesion />
  }

  return <ContenidoPrincipal />
}

export default function App() {
  return (
    <ProveedorTema temaPorDefecto="sistema">
      <ProveedorAutenticacion>
        <ContenedorApp />
      </ProveedorAutenticacion>
    </ProveedorTema>
  )
}
