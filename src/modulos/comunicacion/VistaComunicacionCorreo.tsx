import { useState, useEffect } from 'react'
import {
  Send,
  Loader2,
  Mail,
  School,
  Users,
  UserCheck,
  History,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { PestanasSubrayadas, type ItemPestana } from '@/components/ui/pestanas-subrayadas'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { TextareaEstilizado } from '@/components/ui/textarea-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { servicioAcademico } from '@/servicios/academico'
import { servicioComunicacion } from '@/servicios/comunicacion'
import type { Seccion } from '@/tipos/academico'
import type {
  AlcanceComunicado,
  ComunicadoCorreo,
  DestinatarioResuelto,
  PrioridadComunicado,
  ResultadoEnvioComunicado,
} from '@/tipos/comunicacion'
import { ModalDetalleComunicado } from './ModalDetalleComunicado'

const ALCANCES: { id: AlcanceComunicado; titulo: string; descripcion: string; icono: typeof School }[] = [
  { id: 'toda_escuela', titulo: 'Toda la escuela', descripcion: 'Todos los representantes', icono: School },
  { id: 'secciones', titulo: 'Varios salones', descripcion: 'Representantes de las secciones elegidas', icono: Users },
  { id: 'individual', titulo: 'Selección individual', descripcion: 'Representantes específicos', icono: UserCheck },
]

const ETIQUETA_ALCANCE: Record<AlcanceComunicado, string> = {
  toda_escuela: 'Toda la escuela',
  secciones: 'Salones seleccionados',
  individual: 'Individual',
}

const COLOR_ESTADO: Record<string, string> = {
  enviado: 'text-emerald-700 border-emerald-500/40 bg-emerald-500/10 dark:text-emerald-300',
  parcial: 'text-amber-700 border-amber-500/40 bg-amber-500/10 dark:text-amber-300',
  error: 'text-destructive border-destructive/40 bg-destructive/10',
  procesando: 'text-muted-foreground',
}

const nombreSeccion = (s: Seccion) => `${s.grado?.nombre ?? ''} "${s.letra}"`

export function VistaComunicacionCorreo() {
  const { rolActivo } = useAutenticacion()
  const esPersonal = rolActivo === 'admin' || rolActivo === 'coordinador' || rolActivo === 'profesor'

  const [pestana, setPestana] = useState<'redactar' | 'historial'>(esPersonal ? 'redactar' : 'historial')
  const [secciones, setSecciones] = useState<Seccion[]>([])
  const [alcance, setAlcance] = useState<AlcanceComunicado>('toda_escuela')
  const [seccionesSel, setSeccionesSel] = useState<string[]>([])
  const [seccionIndividual, setSeccionIndividual] = useState<string>('todas')
  const [repsIndividual, setRepsIndividual] = useState<DestinatarioResuelto[]>([])
  const [repSel, setRepSel] = useState<string[]>([])
  const [busquedaRep, setBusquedaRep] = useState('')
  const [asunto, setAsunto] = useState('')
  const [cuerpo, setCuerpo] = useState('')
  const [prioridad, setPrioridad] = useState<PrioridadComunicado>('informativo')
  const [vistaPrevia, setVistaPrevia] = useState<DestinatarioResuelto[] | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultado, setResultado] = useState<ResultadoEnvioComunicado | null>(null)
  const [historial, setHistorial] = useState<ComunicadoCorreo[] | null>(null)
  const [recarga, setRecarga] = useState(0)
  const [detalle, setDetalle] = useState<ComunicadoCorreo | null>(null)

  // Carga de salones (solo personal)
  useEffect(() => {
    if (!esPersonal) return
    let activo = true
    const cargar = async () => {
      try {
        const periodo = await servicioAcademico.obtenerPeriodoActivo()
        const lista = periodo ? await servicioAcademico.obtenerSecciones(periodo.id) : []
        if (!activo) return
        setSecciones(lista)
      } catch (err) {
        console.error('Error al cargar datos de comunicación:', err)
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [esPersonal])

  // Lista de representantes para selección individual (por salón o toda la escuela)
  useEffect(() => {
    if (!esPersonal || alcance !== 'individual') return
    let activo = true
    const cargarReps = async () => {
      try {
        const datos =
          seccionIndividual === 'todas'
            ? await servicioComunicacion.resolverDestinatarios('toda_escuela', [], [])
            : await servicioComunicacion.resolverDestinatarios('secciones', [seccionIndividual], [])
        if (activo) setRepsIndividual(datos)
      } catch (err) {
        console.error('Error al cargar representantes:', err)
        if (activo) setRepsIndividual([])
      }
    }
    void cargarReps()
    return () => {
      activo = false
    }
  }, [esPersonal, alcance, seccionIndividual, recarga])

  // Vista previa en vivo de destinatarios
  useEffect(() => {
    if (!esPersonal) return
    let activo = true
    const cargar = async () => {
      try {
        const vacio =
          (alcance === 'secciones' && seccionesSel.length === 0) ||
          (alcance === 'individual' && repSel.length === 0)
        const datos = vacio
          ? await Promise.resolve([] as DestinatarioResuelto[])
          : await servicioComunicacion.resolverDestinatarios(alcance, seccionesSel, repSel)
        if (activo) setVistaPrevia(datos)
      } catch (err) {
        console.error('Error al resolver destinatarios:', err)
        if (activo) setVistaPrevia([])
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [esPersonal, alcance, seccionesSel, repSel, recarga])

  // Historial / bandeja
  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const datos = await servicioComunicacion.obtenerHistorial()
        if (activo) setHistorial(datos)
      } catch (err) {
        console.error('Error al cargar historial:', err)
        if (activo) setHistorial([])
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [recarga])

  const alternar = (lista: string[], id: string) =>
    lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]

  const seleccionarNivel = (nivel: 'inicial' | 'primaria') =>
    setSeccionesSel(secciones.filter((s) => s.grado?.nivel === nivel).map((s) => s.id))

  const repsFiltrados = repsIndividual.filter((r) =>
    `${r.nombre} ${r.correo} ${r.estudiantesAsociados}`
      .toLowerCase()
      .includes(busquedaRep.toLowerCase())
  )

  const puedeEnviar =
    Boolean(asunto.trim()) && Boolean(cuerpo.trim()) && Boolean(vistaPrevia && vistaPrevia.length > 0) && !enviando

  const enviar = async () => {
    setEnviando(true)
    setError(null)
    setResultado(null)
    try {
      const res = await servicioComunicacion.enviarComunicado({
        asunto: asunto.trim(),
        cuerpo: cuerpo.trim(),
        prioridad,
        alcance,
        seccionesIds: seccionesSel,
        representantesIds: repSel,
      })
      setResultado(res)
      setAsunto('')
      setCuerpo('')
      setRecarga((n) => n + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar el comunicado')
    } finally {
      setEnviando(false)
      setConfirmando(false)
    }
  }

  const itemsPestanas: ItemPestana<'redactar' | 'historial'>[] = [
    ...(esPersonal ? [{ id: 'redactar' as const, label: 'Redactar Comunicado', icono: Send }] : []),
    {
      id: 'historial' as const,
      label: esPersonal ? 'Historial de Envíos' : 'Bandeja de Comunicados',
      icono: History,
      conteo: historial?.length,
    },
  ]

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Comunicaciones Institucionales"
        subtitulo={
          esPersonal
            ? 'Envío masivo de correos a representantes de toda la escuela, por salones específicos o individuales.'
            : 'Circulares y comunicados oficiales enviados por la institución educativa a tu correo.'
        }
        icono={Mail}
      />

      {esPersonal && (
        <PestanasSubrayadas
          pestanas={itemsPestanas}
          activa={pestana}
          alCambiar={(id) => setPestana(id)}
        />
      )}

      {esPersonal && pestana === 'redactar' && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Columna 1: Alcance y Destinatarios */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">1. Destinatarios del correo</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Selecciona a qué grupo de representantes deseas dirigir el mensaje.
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {ALCANCES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAlcance(a.id)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    alcance === a.id
                      ? 'border-foreground bg-accent/60 shadow-xs'
                      : 'border-border/80 hover:bg-muted/40'
                  }`}
                >
                  <a.icono className="h-4 w-4 text-foreground mb-1.5" />
                  <p className="text-xs font-semibold text-foreground">{a.titulo}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                    {a.descripcion}
                  </p>
                </button>
              ))}
            </div>

            {alcance === 'secciones' && (
              <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-7 rounded-lg border-border/80"
                    onClick={() => seleccionarNivel('inicial')}
                  >
                    Todo Inicial
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-7 rounded-lg border-border/80"
                    onClick={() => seleccionarNivel('primaria')}
                  >
                    Todo Primaria
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7 text-muted-foreground"
                    onClick={() => setSeccionesSel([])}
                  >
                    Limpiar
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {secciones.map((s) => {
                    const sel = seccionesSel.includes(s.id)
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSeccionesSel((l) => alternar(l, s.id))}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                          sel
                            ? 'bg-foreground text-background border-foreground shadow-xs'
                            : 'border-border/80 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                        }`}
                      >
                        {nombreSeccion(s)}
                      </button>
                    )
                  })}
                  {secciones.length === 0 && (
                    <p className="text-xs text-muted-foreground">No hay secciones en el período activo.</p>
                  )}
                </div>
              </div>
            )}

            {alcance === 'individual' && (
              <div className="rounded-2xl border border-border/80 bg-card p-4 space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <SelectEstilizado
                    value={seccionIndividual}
                    onChange={(e) => setSeccionIndividual(e.target.value)}
                  >
                    <option value="todas">Todos los salones</option>
                    {secciones.map((s) => (
                      <option key={s.id} value={s.id}>
                        {nombreSeccion(s)}
                      </option>
                    ))}
                  </SelectEstilizado>
                  <Input
                    placeholder="Buscar representante..."
                    value={busquedaRep}
                    onChange={(e) => setBusquedaRep(e.target.value)}
                    className="h-9 text-xs rounded-lg"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-border/60">
                  {repsFiltrados.map((r) => (
                    <label
                      key={r.representanteId}
                      className="flex items-start gap-2.5 py-2 text-xs cursor-pointer hover:bg-muted/30 px-1 rounded-md"
                    >
                      <input
                        type="checkbox"
                        className="mt-0.5 rounded border-border"
                        checked={repSel.includes(r.representanteId)}
                        onChange={() => setRepSel((l) => alternar(l, r.representanteId))}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{r.nombre}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{r.correo}</p>
                        {r.estudiantesAsociados && (
                          <p className="text-[10px] text-muted-foreground/80 truncate">
                            {r.estudiantesAsociados}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                  {repsFiltrados.length === 0 && (
                    <p className="py-4 text-xs text-center text-muted-foreground">
                      No hay representantes vinculados con correo para esta selección.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Vista previa de destinatarios */}
            <div className="rounded-2xl border border-border/80 bg-muted/20 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Destinatarios calculados:
                </span>
                <span className="font-mono text-xs font-bold text-foreground">
                  {vistaPrevia === null ? '...' : `${vistaPrevia.length} correos únicos`}
                </span>
              </div>
              {vistaPrevia && vistaPrevia.length > 0 && (
                <div className="max-h-36 overflow-y-auto space-y-1.5 pt-2 border-t border-border/60">
                  {vistaPrevia.map((d) => (
                    <p key={d.representanteId} className="text-[11px] text-muted-foreground truncate">
                      <span className="font-medium text-foreground">{d.nombre}</span> &bull; {d.correo}
                      {d.estudiantesAsociados ? ` (${d.estudiantesAsociados})` : ''}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Columna 2: Redacción del Mensaje */}
          <div className="lg:col-span-7 rounded-2xl border border-border/80 bg-card p-5 space-y-4 shadow-xs">
            <div>
              <h3 className="text-sm font-semibold text-foreground">2. Contenido del comunicado</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                El mensaje será entregado en el correo del representante con formato oficial del colegio.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
                Nivel de Prioridad
              </label>
              <div className="flex gap-2">
                {(['informativo', 'importante', 'urgente'] as const).map((p) => {
                  const sel = prioridad === p
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPrioridad(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize border transition-all ${
                        sel
                          ? p === 'urgente'
                            ? 'bg-destructive text-white border-destructive shadow-xs'
                            : p === 'importante'
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-foreground text-background border-foreground shadow-xs'
                          : 'border-border/80 text-muted-foreground hover:bg-muted/40'
                      }`}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>
            </div>

            <CampoFormulario etiqueta="Asunto del correo" requerido>
              <Input
                placeholder="Ej. Convocatoria a Asamblea General de Padres y Representantes"
                value={asunto}
                maxLength={200}
                onChange={(e) => setAsunto(e.target.value)}
                className="h-9 rounded-lg text-[13px]"
                required
              />
            </CampoFormulario>

            <CampoFormulario etiqueta="Cuerpo del mensaje" requerido>
              <TextareaEstilizado
                placeholder="Escribe aquí el comunicado oficial..."
                value={cuerpo}
                maxLength={10000}
                onChange={(e) => setCuerpo(e.target.value)}
                rows={9}
                required
              />
            </CampoFormulario>

            {error && <BannerAlerta tipo="error" mensaje={error} />}

            {resultado && (
              <BannerAlerta
                tipo="exito"
                titulo={resultado.modo === 'simulado' ? 'Envío simulado' : 'Comunicado enviado'}
                mensaje={
                  resultado.modo === 'simulado'
                    ? `${resultado.enviados} de ${resultado.total} correos registrados (modo simulado: configura RESEND_API_KEY para despacho real).`
                    : `${resultado.enviados} correos enviados con éxito.${resultado.errores ? ` Hubo ${resultado.errores} errores.` : ''}`
                }
              />
            )}

            {confirmando ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
                <p className="text-xs text-foreground leading-relaxed">
                  ¿Confirmas el envío de <strong>&ldquo;{asunto}&rdquo;</strong> a los{' '}
                  <strong>{vistaPrevia?.length}</strong> representantes seleccionados?
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => void enviar()}
                    disabled={enviando}
                    className="h-8 gap-1.5 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium"
                  >
                    {enviando ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>Confirmar y enviar</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmando(false)}
                    disabled={enviando}
                    className="h-8 text-xs rounded-lg border-border/80"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={() => {
                  setResultado(null)
                  setError(null)
                  setConfirmando(true)
                }}
                disabled={!puedeEnviar}
                className="h-9 px-4 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium gap-1.5 shadow-xs"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Enviar comunicado masivo</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {(pestana === 'historial' || !esPersonal) && (
        <div className="space-y-4">
          {historial === null ? (
            <div className="py-20 text-center text-xs text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
              Cargando historial de comunicados...
            </div>
          ) : historial.length === 0 ? (
            <EstadoVacio
              icono={History}
              titulo="Bandeja de comunicados vacía"
              descripcion={
                esPersonal
                  ? 'Aún no se han redactado comunicados en este período escolar.'
                  : 'No has recibido comunicados institucionales todavía.'
              }
            />
          ) : (
            <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/20 text-muted-foreground font-medium uppercase text-[11px] border-b border-border/80">
                    <tr>
                      <th className="px-5 py-3">Fecha</th>
                      <th className="px-4 py-3">Asunto</th>
                      {esPersonal && <th className="px-4 py-3">Alcance</th>}
                      {esPersonal && <th className="px-4 py-3 text-center">Entrega</th>}
                      <th className="px-5 py-3 text-right">Prioridad / Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/80">
                    {historial.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setDetalle(c)}
                        className="cursor-pointer hover:bg-muted/40 transition-colors"
                      >
                        <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap font-mono text-[11px]">
                          {new Date(c.creadoEn).toLocaleDateString('es-VE')}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-foreground max-w-md">
                          <p className="truncate">{c.asunto}</p>
                        </td>
                        {esPersonal && (
                          <td className="px-4 py-3.5 text-muted-foreground">
                            {ETIQUETA_ALCANCE[c.alcance]}
                          </td>
                        )}
                        {esPersonal && (
                          <td className="px-4 py-3.5 text-center font-mono tabular-nums">
                            {c.totalEnviados} / {c.totalDestinatarios}
                          </td>
                        )}
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Badge
                              variant="outline"
                              className={`text-[10px] capitalize ${COLOR_ESTADO[c.estado]}`}
                            >
                              {c.estado}
                            </Badge>
                            {c.modoEnvio === 'simulado' && (
                              <Badge variant="outline" className="text-[10px] font-mono">
                                simulado
                              </Badge>
                            )}
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {detalle && <ModalDetalleComunicado comunicado={detalle} alCerrar={() => setDetalle(null)} />}
    </div>
  )
}
