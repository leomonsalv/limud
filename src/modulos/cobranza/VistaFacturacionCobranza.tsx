import { useState, useEffect } from 'react'
import {
  Receipt,
  Landmark,
  CheckCircle2,
  XCircle,
  FileImage,
  TrendingUp,
  Clock,
  Search,
  Plus,
  ArrowRight,
  DollarSign,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { EncabezadoModulo } from '@/components/ui/encabezado-modulo'
import { PestanasSubrayadas, type ItemPestana } from '@/components/ui/pestanas-subrayadas'
import { FranjaMetricas, type ItemMetrica } from '@/components/ui/franja-metricas'
import { CampoFormulario } from '@/components/ui/campo-formulario'
import { SelectEstilizado } from '@/components/ui/select-estilizado'
import { BannerAlerta } from '@/components/ui/banner-alerta'
import { EstadoVacio } from '@/components/ui/estado-vacio'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { servicioAcademico } from '@/servicios/academico'
import { servicioCobranza } from '@/servicios/cobranza'
import {
  ETIQUETAS_METODO_PAGO,
  type TasaBcv,
  type ConceptoCobro,
  type CargoEstudiante,
  type PagoReportado,
  type TipoConcepto,
  type NivelAplicable,
} from '@/tipos/cobranza'
import { ModalReportarPago } from './ModalReportarPago'
import { ModalReciboPago } from './ModalReciboPago'

type Pestana = 'resumen' | 'conciliacion' | 'cuentas' | 'tarifario'

const fmtUsd = (n: number) => `$${n.toFixed(2)}`
const fmtVes = (n: number) =>
  `Bs. ${n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const COLOR_ESTADO: Record<string, string> = {
  pendiente: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
  parcial: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
  pagado: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  aprobado: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  rechazado: 'bg-destructive/10 text-destructive border-destructive/30',
  exonerado: 'bg-muted text-muted-foreground border-border',
}

export function VistaFacturacionCobranza() {
  const { usuario, rolActivo } = useAutenticacion()
  const esAdmin = rolActivo === 'admin'
  const institucionId = usuario?.institucion?.id || usuario?.perfil?.institucionId || ''
  const nombreInstitucion = usuario?.institucion?.nombre || 'Colegio Limud'

  const [pestana, setPestana] = useState<Pestana>(esAdmin ? 'resumen' : 'cuentas')
  const [recarga, setRecarga] = useState(0)
  const [periodoId, setPeriodoId] = useState('')
  const [tasa, setTasa] = useState<TasaBcv | null>(null)
  const [conceptos, setConceptos] = useState<ConceptoCobro[]>([])
  const [cargos, setCargos] = useState<CargoEstudiante[]>([])
  const [pagos, setPagos] = useState<PagoReportado[]>([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null)

  const [nuevaTasa, setNuevaTasa] = useState('')
  const [filtroPagos, setFiltroPagos] = useState<'pendiente' | 'aprobado' | 'rechazado'>('pendiente')
  const [busqueda, setBusqueda] = useState('')
  const [cargoParaPago, setCargoParaPago] = useState<CargoEstudiante | null>(null)
  const [pagoRecibo, setPagoRecibo] = useState<PagoReportado | null>(null)

  const [nc, setNc] = useState({
    nombre: '',
    tipo: 'mensualidad' as TipoConcepto,
    monto: '',
    nivel: 'todos' as NivelAplicable,
  })
  const [mesGen, setMesGen] = useState('')
  const [vencGen, setVencGen] = useState('')

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const periodo = await servicioAcademico.obtenerPeriodoActivo()
        const [t, cs, cg, pg] = await Promise.all([
          servicioCobranza.obtenerTasaVigente(),
          periodo ? servicioCobranza.obtenerConceptos(periodo.id) : Promise.resolve([]),
          servicioCobranza.obtenerCargos(),
          servicioCobranza.obtenerPagos(),
        ])
        if (!activo) return
        setPeriodoId(periodo?.id || '')
        setTasa(t)
        setConceptos(cs)
        setCargos(cg)
        setPagos(pg)
      } catch (err) {
        console.error('Error al cargar cobranza:', err)
      } finally {
        if (activo) setCargando(false)
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [recarga])

  const refrescar = () => setRecarga((n) => n + 1)
  const avisar = (ok: boolean, texto: string) => {
    setMensaje({ ok, texto })
    setTimeout(() => setMensaje(null), 4000)
  }

  const tasaNum = tasa?.tasaVesPorUsd || 0
  const recaudadoUsd = pagos
    .filter((p) => p.estado === 'aprobado')
    .reduce((a, p) => a + p.montoEquivalenteUsd, 0)
  const porConciliar = pagos.filter((p) => p.estado === 'pendiente').length
  const deudaUsd = cargos
    .filter((c) => c.estado !== 'exonerado')
    .reduce((a, c) => a + Math.max(0, c.montoUsd - c.montoPagadoUsd), 0)

  const handleActualizarTasa = async () => {
    const valor = Number(nuevaTasa)
    if (!valor || valor <= 0 || !usuario) return avisar(false, 'Ingresa una tasa válida.')
    const res = await servicioCobranza.registrarTasa(institucionId, valor, usuario.id)
    avisar(res.exito, res.mensaje)
    if (res.exito) {
      setNuevaTasa('')
      refrescar()
    }
  }

  const handleConciliar = async (p: PagoReportado, accion: 'aprobar' | 'rechazar') => {
    let motivo: string | undefined
    if (accion === 'rechazar') {
      const m = window.prompt('Motivo del rechazo (visible para el representante):')
      if (m === null) return
      motivo = m
    }
    const res = await servicioCobranza.conciliarPago(p.id, accion, motivo)
    avisar(
      res.exito,
      res.exito && res.numero_recibo ? `Pago aprobado. Recibo ${res.numero_recibo}` : res.mensaje
    )
    refrescar()
  }

  const handleVerComprobante = async (ruta: string) => {
    const url = await servicioCobranza.urlComprobante(ruta)
    if (url) window.open(url, '_blank')
    else avisar(false, 'No se pudo abrir el comprobante.')
  }

  const handleCrearConcepto = async (e: React.FormEvent) => {
    e.preventDefault()
    const monto = Number(nc.monto)
    if (!nc.nombre.trim() || monto < 0 || !periodoId) {
      return avisar(false, 'Completa nombre y monto.')
    }
    const res = await servicioCobranza.crearConcepto({
      institucionId,
      periodoId,
      nombre: nc.nombre,
      tipo: nc.tipo,
      montoUsd: monto,
      nivelAplicable: nc.nivel,
    })
    avisar(res.exito, res.mensaje)
    if (res.exito) {
      setNc({ nombre: '', tipo: 'mensualidad', monto: '', nivel: 'todos' })
      refrescar()
    }
  }

  const handleGenerar = async (c: ConceptoCobro) => {
    if (!mesGen.trim() || !vencGen) {
      return avisar(false, 'Indica el mes de referencia y la fecha de vencimiento.')
    }
    const res = await servicioCobranza.generarCargos(c.id, mesGen.trim(), vencGen)
    avisar(res.exito, res.mensaje)
    refrescar()
  }

  const itemsPestanas: ItemPestana<Pestana>[] = [
    ...(esAdmin
      ? ([
          { id: 'resumen', label: 'Resumen y Tasa BCV', icono: TrendingUp },
          { id: 'conciliacion', label: 'Conciliación', conteo: porConciliar, icono: Clock },
        ] as ItemPestana<Pestana>[])
      : []),
    {
      id: 'cuentas',
      label: esAdmin ? 'Estados de Cuenta' : 'Mis Cuentas y Pagos',
      icono: Receipt,
    },
    ...(esAdmin
      ? ([{ id: 'tarifario', label: 'Tarifario USD', icono: DollarSign }] as ItemPestana<Pestana>[])
      : []),
  ]

  const metricasResumen: ItemMetrica[] = [
    {
      etiqueta: 'Recaudado (conciliado)',
      valor: fmtUsd(recaudadoUsd),
      detalle: fmtVes(recaudadoUsd * tasaNum),
      ayuda: 'Total abonado y validado administrativamente en el período.',
    },
    {
      etiqueta: 'Cuentas por cobrar',
      valor: fmtUsd(deudaUsd),
      detalle: fmtVes(deudaUsd * tasaNum),
      ayuda: 'Suma de cargos pendientes y parciales de los estudiantes.',
    },
    {
      etiqueta: 'Pagos por conciliar',
      valor: String(porConciliar),
      detalle: porConciliar === 1 ? '1 comprobante pendiente' : `${porConciliar} comprobantes`,
      ayuda: 'Comprobantes enviados por representantes en espera de revisión.',
    },
    {
      etiqueta: 'Tasa oficial BCV',
      valor: tasaNum ? `Bs. ${tasaNum.toFixed(2)}` : 'Sin registrar',
      detalle: tasa ? `Vigente ${tasa.fechaVigencia}` : 'Configurar tasa',
      ayuda: 'Referencia oficial del Banco Central de Venezuela para cobros en Bolívares.',
    },
  ]

  const cargosFiltrados = cargos.filter((c) =>
    `${c.estudianteNombre} ${c.estudianteDocumento} ${c.conceptoNombre}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  )
  const pagosFiltrados = pagos.filter((p) => p.estado === filtroPagos)

  return (
    <div className="space-y-6">
      <EncabezadoModulo
        titulo="Facturación y Cobranza"
        subtitulo="Tarifas escolares referenciadas en USD con conversión automática a Bolívares a tasa oficial BCV."
        icono={Receipt}
        insignia={
          <Badge variant="outline" className="text-xs gap-1.5 py-0.5 border-border/80">
            <Landmark className="h-3.5 w-3.5 text-muted-foreground" />
            {tasa ? `Tasa BCV: Bs. ${tasaNum.toFixed(2)}` : 'Sin tasa BCV'}
          </Badge>
        }
      />

      {mensaje && (
        <BannerAlerta
          tipo={mensaje.ok ? 'exito' : 'error'}
          mensaje={mensaje.texto}
        />
      )}

      <PestanasSubrayadas
        pestanas={itemsPestanas}
        activa={pestana}
        alCambiar={(id) => setPestana(id)}
      />

      {cargando ? (
        <div className="py-16 text-center text-xs text-muted-foreground">
          Cargando información financiera...
        </div>
      ) : (
        <>
          {pestana === 'resumen' && esAdmin && (
            <div className="space-y-6">
              <FranjaMetricas metricas={metricasResumen} />

              <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Actualizar tasa oficial BCV</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Ingresa el valor del dólar oficial publicado por el BCV para el día.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.0001"
                      min="0"
                      placeholder="Bs. por USD (ej. 52.35)"
                      value={nuevaTasa}
                      onChange={(e) => setNuevaTasa(e.target.value)}
                      className="h-9 w-44 rounded-lg text-xs"
                    />
                    <Button
                      onClick={handleActualizarTasa}
                      size="sm"
                      className="h-9 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium shrink-0"
                    >
                      Guardar tasa
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {pestana === 'conciliacion' && esAdmin && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex gap-1.5">
                  {(['pendiente', 'aprobado', 'rechazado'] as const).map((estado) => (
                    <button
                      key={estado}
                      onClick={() => setFiltroPagos(estado)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                        filtroPagos === estado
                          ? 'bg-foreground text-background font-semibold'
                          : 'text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {estado === 'pendiente' ? `En revisión (${porConciliar})` : estado}
                    </button>
                  ))}
                </div>
              </div>

              {pagosFiltrados.length === 0 ? (
                <EstadoVacio
                  icono={Clock}
                  titulo={`No hay pagos con estado "${filtroPagos}"`}
                  descripcion="Los pagos reportados por los representantes aparecerán aquí listos para su validación administrativa."
                />
              ) : (
                <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border/80 bg-muted/20 text-muted-foreground font-medium">
                        <tr>
                          <th className="px-5 py-3">Fecha</th>
                          <th className="px-4 py-3">Estudiante / Concepto</th>
                          <th className="px-4 py-3">Método y Referencia</th>
                          <th className="px-4 py-3 text-right">Monto (USD)</th>
                          <th className="px-4 py-3 text-right">Monto (VES)</th>
                          <th className="px-4 py-3 text-center">Comprobante</th>
                          <th className="px-5 py-3 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/80">
                        {pagosFiltrados.map((p) => (
                          <tr key={p.id} className="hover:bg-muted/40 transition-colors">
                            <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground">
                              {p.fechaPago}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-foreground">{p.estudianteNombre}</p>
                              <p className="text-[11px] text-muted-foreground">
                                {p.conceptoNombre}
                                {p.mesReferencia ? ` (${p.mesReferencia})` : ''}
                              </p>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-medium text-foreground">
                                {ETIQUETAS_METODO_PAGO[p.metodoPago]}
                              </p>
                              <p className="text-[11px] text-muted-foreground font-mono">
                                {p.banco ? `${p.banco} · ` : ''}Ref: {p.referencia || 'N/A'}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-right font-semibold text-foreground tabular-nums">
                              {fmtUsd(p.montoEquivalenteUsd)}
                            </td>
                            <td className="px-4 py-3.5 text-right text-muted-foreground tabular-nums">
                              {p.montoVes ? fmtVes(p.montoVes) : '—'}
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              {p.comprobanteUrl ? (
                                <button
                                  onClick={() => handleVerComprobante(p.comprobanteUrl!)}
                                  className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-medium"
                                >
                                  <FileImage className="h-3.5 w-3.5" /> Ver soporte
                                </button>
                              ) : (
                                <span className="text-muted-foreground/60 text-[11px]">Sin soporte</span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              {p.estado === 'pendiente' ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <Button
                                    size="sm"
                                    onClick={() => handleConciliar(p, 'aprobar')}
                                    className="h-7 px-2.5 rounded-lg text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                                  >
                                    <CheckCircle2 className="h-3 w-3" /> Aprobar
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleConciliar(p, 'rechazar')}
                                    className="h-7 px-2.5 rounded-lg text-[11px] text-destructive hover:bg-destructive/10 gap-1 border-destructive/20"
                                  >
                                    <XCircle className="h-3 w-3" /> Rechazar
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-end gap-2">
                                  <Badge variant="outline" className={`text-[10px] capitalize ${COLOR_ESTADO[p.estado]}`}>
                                    {p.estado}
                                  </Badge>
                                  {p.estado === 'aprobado' && p.numeroRecibo && (
                                    <button
                                      onClick={() => setPagoRecibo(p)}
                                      className="text-primary hover:underline text-[11px] font-medium"
                                    >
                                      Recibo
                                    </button>
                                  )}
                                </div>
                              )}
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

          {pestana === 'cuentas' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por estudiante, cédula o arancel..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="h-8 pl-8 text-xs rounded-lg"
                  />
                </div>
              </div>

              {cargosFiltrados.length === 0 ? (
                <EstadoVacio
                  icono={Receipt}
                  titulo="No hay cuentas registradas"
                  descripcion="Los aranceles de matrícula o mensualidades generadas aparecerán listados aquí."
                />
              ) : (
                <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border/80 bg-muted/20 text-muted-foreground font-medium">
                        <tr>
                          <th className="px-5 py-3">Estudiante</th>
                          <th className="px-4 py-3">Concepto / Mes</th>
                          <th className="px-4 py-3 text-right">Monto total</th>
                          <th className="px-4 py-3 text-right">Abonado</th>
                          <th className="px-4 py-3 text-right">Saldo pendiente</th>
                          <th className="px-4 py-3 text-center">Estado</th>
                          <th className="px-5 py-3 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/80">
                        {cargosFiltrados.map((c) => {
                          const saldo = Math.max(0, c.montoUsd - c.montoPagadoUsd)
                          const saldoVes = saldo * tasaNum
                          return (
                            <tr key={c.id} className="hover:bg-muted/40 transition-colors">
                              <td className="px-5 py-3.5">
                                <p className="font-semibold text-foreground">{c.estudianteNombre}</p>
                                <p className="text-[11px] text-muted-foreground font-mono">
                                  {c.estudianteDocumento}
                                </p>
                              </td>
                              <td className="px-4 py-3.5">
                                <p className="font-medium text-foreground">{c.conceptoNombre}</p>
                                {c.mesReferencia && (
                                  <p className="text-[11px] text-muted-foreground capitalize">
                                    {c.mesReferencia}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-right font-medium tabular-nums text-foreground">
                                {fmtUsd(c.montoUsd)}
                              </td>
                              <td className="px-4 py-3.5 text-right font-medium tabular-nums text-emerald-600">
                                {fmtUsd(c.montoPagadoUsd)}
                              </td>
                              <td className="px-4 py-3.5 text-right tabular-nums">
                                <p className="font-semibold text-foreground">{fmtUsd(saldo)}</p>
                                {tasaNum > 0 && saldo > 0 && (
                                  <p className="text-[11px] text-muted-foreground">{fmtVes(saldoVes)}</p>
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-center">
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] capitalize ${COLOR_ESTADO[c.estado]}`}
                                >
                                  {c.estado}
                                </Badge>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                {saldo > 0.005 ? (
                                  <Button
                                    size="sm"
                                    onClick={() => setCargoParaPago(c)}
                                    className="h-7 px-3 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium"
                                  >
                                    Reportar pago
                                  </Button>
                                ) : (
                                  <span className="text-[11px] text-emerald-600 font-medium">Solvente</span>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {pestana === 'tarifario' && esAdmin && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 rounded-2xl border border-border/80 bg-card p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-foreground">Nuevo concepto de cobro</h3>
                  <form onSubmit={handleCrearConcepto} className="space-y-3.5">
                    <CampoFormulario etiqueta="Nombre del concepto" requerido>
                      <Input
                        placeholder="Ej. Mensualidad Octubre 2024"
                        value={nc.nombre}
                        onChange={(e) => setNc({ ...nc, nombre: e.target.value })}
                        className="h-9 rounded-lg text-xs"
                        required
                      />
                    </CampoFormulario>

                    <div className="grid grid-cols-2 gap-3">
                      <CampoFormulario etiqueta="Tipo" requerido>
                        <SelectEstilizado
                          value={nc.tipo}
                          onChange={(e) => setNc({ ...nc, tipo: e.target.value as TipoConcepto })}
                        >
                          <option value="mensualidad">Mensualidad</option>
                          <option value="matricula">Matrícula</option>
                          <option value="cuota_especial">Cuota especial</option>
                        </SelectEstilizado>
                      </CampoFormulario>

                      <CampoFormulario etiqueta="Monto (USD)" requerido>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={nc.monto}
                          onChange={(e) => setNc({ ...nc, monto: e.target.value })}
                          className="h-9 rounded-lg text-xs"
                          required
                        />
                      </CampoFormulario>
                    </div>

                    <CampoFormulario etiqueta="Nivel escolar aplicable" requerido>
                      <SelectEstilizado
                        value={nc.nivel}
                        onChange={(e) => setNc({ ...nc, nivel: e.target.value as NivelAplicable })}
                      >
                        <option value="todos">Todos los niveles</option>
                        <option value="inicial">Solo Educación Inicial</option>
                        <option value="primaria">Solo Educación Primaria</option>
                      </SelectEstilizado>
                    </CampoFormulario>

                    <Button
                      type="submit"
                      size="sm"
                      className="w-full h-9 rounded-lg text-xs bg-foreground text-background hover:bg-foreground/90 font-medium mt-1"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" /> Guardar concepto
                    </Button>
                  </form>
                </div>

                <div className="lg:col-span-7 rounded-2xl border border-border/80 bg-card p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-foreground">Tarifas configuradas</h3>
                  {conceptos.length === 0 ? (
                    <EstadoVacio
                      icono={DollarSign}
                      titulo="No hay conceptos registrados"
                      descripcion="Crea el primer arancel institucional desde el panel de la izquierda."
                    />
                  ) : (
                    <div className="space-y-3">
                      {conceptos.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-border/80 p-4 space-y-3 bg-muted/20"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-sm text-foreground">{c.nombre}</p>
                              <p className="text-[11px] text-muted-foreground capitalize">
                                {c.tipo} · Nivel: {c.nivelAplicable}
                              </p>
                            </div>
                            <span className="text-base font-bold text-foreground tabular-nums">
                              {fmtUsd(c.montoUsd)}
                            </span>
                          </div>

                          <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <Input
                                placeholder="Mes (ej. Octubre)"
                                value={mesGen}
                                onChange={(e) => setMesGen(e.target.value)}
                                className="h-7 text-xs w-32 rounded-lg"
                              />
                              <Input
                                type="date"
                                value={vencGen}
                                onChange={(e) => setVencGen(e.target.value)}
                                className="h-7 text-xs w-36 rounded-lg"
                              />
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleGenerar(c)}
                              className="h-7 text-[11px] rounded-lg gap-1 border-border/80"
                            >
                              Generar cargos a matrícula <ArrowRight className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {cargoParaPago && tasa && (
        <ModalReportarPago
          cargo={cargoParaPago}
          tasaBcv={tasaNum}
          institucionId={institucionId}
          representanteId={usuario?.id || ''}
          alCerrar={() => setCargoParaPago(null)}
          alExito={() => {
            refrescar()
            avisar(true, 'Pago reportado correctamente. En espera de conciliación.')
          }}
        />
      )}

      {pagoRecibo && (
        <ModalReciboPago
          pago={pagoRecibo}
          nombreInstitucion={nombreInstitucion}
          alCerrar={() => setPagoRecibo(null)}
        />
      )}
    </div>
  )
}
