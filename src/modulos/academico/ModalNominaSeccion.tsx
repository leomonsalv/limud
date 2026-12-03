import { useState, useEffect } from 'react'
import { Users, Loader2, Printer, Search, FileText, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { servicioAcademico } from '@/servicios/academico'
import { servicioComunicacion } from '@/servicios/comunicacion'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import type { Seccion, EstudianteEnSeccion, Parentesco } from '@/tipos/academico'
import type { RepresentanteListado } from '@/tipos/comunicacion'

interface ModalNominaSeccionProps {
  seccion: Seccion
  abierto: boolean
  alCerrar: () => void
  alInscribirNuevo: () => void
}

export function ModalNominaSeccion({
  seccion,
  abierto,
  alCerrar,
  alInscribirNuevo,
}: ModalNominaSeccionProps) {
  const { rolActivo } = useAutenticacion()
  const puedeVincular = rolActivo === 'admin' || rolActivo === 'coordinador'

  const [estudiantes, setEstudiantes] = useState<EstudianteEnSeccion[]>([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [recarga, setRecarga] = useState(0)

  const [estVincular, setEstVincular] = useState<EstudianteEnSeccion | null>(null)
  const [representantes, setRepresentantes] = useState<RepresentanteListado[]>([])
  const [repId, setRepId] = useState('')
  const [parentesco, setParentesco] = useState<Parentesco>('madre')
  const [esLegal, setEsLegal] = useState(true)
  const [guardandoVinc, setGuardandoVinc] = useState(false)
  const [errorVinc, setErrorVinc] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    if (!abierto) return

    const cargar = async () => {
      try {
        const datos = await servicioAcademico.obtenerEstudiantesSeccion(seccion.id)
        if (activo) {
          setEstudiantes(datos)
          setCargando(false)
        }
      } catch (err) {
        console.error('Error al cargar nómina:', err)
        if (activo) {
          setCargando(false)
        }
      }
    }

    void cargar()

    return () => {
      activo = false
    }
  }, [abierto, seccion.id, recarga])

  useEffect(() => {
    if (!estVincular || !puedeVincular) return
    let activo = true
    const cargarReps = async () => {
      try {
        const lista = await servicioComunicacion.listarRepresentantes()
        if (activo) setRepresentantes(lista)
      } catch (err) {
        console.error('Error al cargar representantes:', err)
      }
    }
    void cargarReps()
    return () => {
      activo = false
    }
  }, [estVincular, puedeVincular])

  const guardarVinculacion = async () => {
    if (!estVincular || !repId) return
    setGuardandoVinc(true)
    setErrorVinc(null)
    try {
      await servicioComunicacion.vincularRepresentante({
        estudianteId: estVincular.estudianteId,
        representanteId: repId,
        parentesco,
        esRepresentanteLegal: esLegal,
      })
      setEstVincular(null)
      setRepId('')
      setRecarga((n) => n + 1)
    } catch (err) {
      setErrorVinc(err instanceof Error ? err.message : 'No se pudo vincular el representante')
    } finally {
      setGuardandoVinc(false)
    }
  }

  const filtrados = estudiantes.filter((e) => {
    const texto = `${e.nombres} ${e.apellidos} ${e.numeroDocumento}`.toLowerCase()
    return texto.includes(busqueda.toLowerCase())
  })

  return (
    <>
      <DialogoBase
        abierto={abierto}
        alCerrar={alCerrar}
        titulo={`Nómina de Estudiantes — ${seccion.grado?.nombre} "${seccion.letra}"`}
        descripcion={`Total Matriculados: ${estudiantes.length} / ${seccion.capacidadMaxima} cupos · Turno ${seccion.turno}`}
        icono={Users}
        tamano="3xl"
        imprimible
        pie={
          <div className="flex items-center justify-between w-full">
            <p className="text-[11px] text-muted-foreground">
              Formato oficial de nómina preliminar según directrices del MPPE.
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="h-8 gap-1.5 text-xs rounded-lg border-border/80"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Imprimir nómina</span>
              </Button>
              <Button
                size="sm"
                onClick={alInscribirNuevo}
                className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>+ Inscribir Estudiante</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={alCerrar}
                className="h-8 text-xs rounded-lg"
              >
                Cerrar
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 print:hidden">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, apellido o número de documento / cédula escolar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="h-8 pl-8 text-xs rounded-lg"
              />
            </div>
          </div>

          {cargando ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
              <p className="text-xs">Cargando nómina oficial...</p>
            </div>
          ) : filtrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center text-muted-foreground border border-dashed rounded-xl p-6">
              <FileText className="h-10 w-10 text-muted-foreground/40 mb-2" />
              <h3 className="font-semibold text-foreground text-sm">No hay estudiantes en esta nómina</h3>
              <p className="text-xs max-w-sm mt-1">
                {busqueda
                  ? 'No se encontraron alumnos que coincidan con la búsqueda.'
                  : 'Esta sección aún no tiene estudiantes inscritos en el período escolar actual.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/20 border-b border-border/80 text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-3 py-2.5 w-10 text-center">N°</th>
                    <th className="px-4 py-2.5">Documento (CI / CE)</th>
                    <th className="px-4 py-2.5">Apellidos y Nombres</th>
                    <th className="px-3 py-2.5 text-center">Sexo</th>
                    <th className="px-3 py-2.5 text-center">Condición</th>
                    <th className="px-4 py-2.5">Representante Legal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80">
                  {filtrados.map((est) => (
                    <tr key={est.matriculaId} className="hover:bg-muted/40 transition-colors">
                      <td className="px-3 py-3 text-center font-mono font-medium text-muted-foreground">
                        {est.numeroLista}
                      </td>
                      <td className="px-4 py-3 font-mono text-foreground font-medium">
                        {est.numeroDocumento}
                      </td>
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {est.apellidos}, {est.nombres}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            est.genero === 'F'
                              ? 'bg-pink-500/10 text-pink-600 dark:text-pink-400'
                              : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          }`}
                        >
                          {est.genero}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <Badge variant="outline" className="capitalize text-[10px] py-0">
                          {est.condicion}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <div className="flex items-center justify-between gap-2">
                          {est.representanteNombres && est.representanteApellidos ? (
                            <div>
                              <p className="font-semibold text-foreground">
                                {est.representanteNombres} {est.representanteApellidos}
                              </p>
                              {est.representanteTelefono && (
                                <p className="text-[11px] text-muted-foreground">
                                  {est.representanteTelefono}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="italic text-muted-foreground/60 text-[11px]">
                              No registrado
                            </span>
                          )}
                          {puedeVincular && (
                            <button
                              onClick={() => {
                                setErrorVinc(null)
                                setEstVincular(est)
                              }}
                              title="Vincular representante"
                              className="print:hidden inline-flex items-center gap-1 rounded-md border border-border/80 px-2 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted transition-colors shrink-0"
                            >
                              <UserPlus className="h-3 w-3" />
                              <span>Vincular</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DialogoBase>

      {/* Modal secundario para vincular representante */}
      {estVincular && (
        <DialogoBase
          abierto={Boolean(estVincular)}
          alCerrar={() => setEstVincular(null)}
          titulo="Vincular Representante"
          descripcion={`Asignar representante legal o contacto para ${estVincular.apellidos}, ${estVincular.nombres}`}
          tamano="md"
          pie={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEstVincular(null)}
                disabled={guardandoVinc}
                className="h-8 rounded-lg text-xs"
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                onClick={() => void guardarVinculacion()}
                disabled={!repId || guardandoVinc}
                className="h-8 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium"
              >
                {guardandoVinc ? 'Guardando...' : 'Guardar vínculo'}
              </Button>
            </>
          }
        >
          <div className="space-y-3.5">
            {errorVinc && <BannerAlerta tipo="error" mensaje={errorVinc} />}

            <CampoFormulario etiqueta="Representante registrado" requerido>
              <SelectEstilizado
                value={repId}
                onChange={(e) => setRepId(e.target.value)}
              >
                <option value="">Selecciona un representante...</option>
                {representantes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.apellidos}, {r.nombres} ({r.correo})
                  </option>
                ))}
              </SelectEstilizado>
            </CampoFormulario>

            <CampoFormulario etiqueta="Parentesco con el estudiante" requerido>
              <SelectEstilizado
                value={parentesco}
                onChange={(e) => setParentesco(e.target.value as Parentesco)}
                className="capitalize"
              >
                {(
                  ['madre', 'padre', 'abuelo', 'abuela', 'tio', 'tia', 'tutor_legal', 'otro'] as Parentesco[]
                ).map((p) => (
                  <option key={p} value={p}>
                    {p.replace('_', ' ')}
                  </option>
                ))}
              </SelectEstilizado>
            </CampoFormulario>

            <label className="flex items-center gap-2 cursor-pointer pt-1 text-xs text-foreground">
              <input
                type="checkbox"
                checked={esLegal}
                onChange={(e) => setEsLegal(e.target.checked)}
                className="rounded border-border"
              />
              <span className="font-medium">Es representante legal oficial ante el colegio</span>
            </label>
          </div>
        </DialogoBase>
      )}
    </>
  )
}
