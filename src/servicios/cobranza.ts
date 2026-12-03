import { supabase } from './supabase'
import type {
  TasaBcv,
  ConceptoCobro,
  CargoEstudiante,
  PagoReportado,
  MetodoPago,
  TipoConcepto,
  NivelAplicable,
} from '@/tipos/cobranza'

interface FilaEstudiante {
  nombres: string
  apellidos: string
  numero_documento?: string
}

export const servicioCobranza = {
  async obtenerTasaVigente(): Promise<TasaBcv | null> {
    const { data } = await supabase
      .from('tasas_cambio_bcv')
      .select('*')
      .order('fecha_vigencia', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (!data) return null
    return { id: data.id, tasaVesPorUsd: Number(data.tasa_ves_por_usd), fechaVigencia: data.fecha_vigencia }
  },

  async registrarTasa(institucionId: string, tasa: number, registradoPor: string) {
    const { error } = await supabase.from('tasas_cambio_bcv').upsert(
      {
        institucion_id: institucionId,
        tasa_ves_por_usd: tasa,
        fecha_vigencia: new Date().toISOString().slice(0, 10),
        registrado_por: registradoPor,
      },
      { onConflict: 'institucion_id,fecha_vigencia' }
    )
    return error ? { exito: false, mensaje: error.message } : { exito: true, mensaje: 'Tasa BCV actualizada.' }
  },

  async obtenerConceptos(periodoId: string): Promise<ConceptoCobro[]> {
    const { data } = await supabase
      .from('conceptos_cobro')
      .select('*')
      .eq('periodo_lectivo_id', periodoId)
      .order('creado_en', { ascending: true })
    return (data || []).map((c) => ({
      id: c.id,
      periodoLectivoId: c.periodo_lectivo_id,
      nombre: c.nombre,
      tipo: c.tipo as TipoConcepto,
      montoUsd: Number(c.monto_usd),
      nivelAplicable: c.nivel_aplicable as NivelAplicable,
      estaActivo: c.esta_activo,
    }))
  },

  async crearConcepto(datos: {
    institucionId: string
    periodoId: string
    nombre: string
    tipo: TipoConcepto
    montoUsd: number
    nivelAplicable: NivelAplicable
  }) {
    const { error } = await supabase.from('conceptos_cobro').insert({
      institucion_id: datos.institucionId,
      periodo_lectivo_id: datos.periodoId,
      nombre: datos.nombre.trim(),
      tipo: datos.tipo,
      monto_usd: datos.montoUsd,
      nivel_aplicable: datos.nivelAplicable,
    })
    return error ? { exito: false, mensaje: error.message } : { exito: true, mensaje: 'Concepto creado.' }
  },

  async generarCargos(conceptoId: string, mes: string, vencimiento: string) {
    const { data, error } = await supabase.rpc('generar_cargos_concepto', {
      p_concepto_id: conceptoId,
      p_mes_referencia: mes,
      p_fecha_vencimiento: vencimiento,
    })
    if (error) return { exito: false, mensaje: error.message }
    return data as { exito: boolean; mensaje: string }
  },

  async obtenerCargos(): Promise<CargoEstudiante[]> {
    const { data } = await supabase
      .from('cargos_estudiante')
      .select('*, estudiante:estudiantes(nombres, apellidos, numero_documento), concepto:conceptos_cobro(nombre)')
      .order('fecha_vencimiento', { ascending: true })
    return (data || []).map((c) => {
      const est = c.estudiante as unknown as FilaEstudiante | null
      const con = c.concepto as unknown as { nombre: string } | null
      return {
        id: c.id,
        matriculaId: c.matricula_id,
        estudianteId: c.estudiante_id,
        conceptoId: c.concepto_id,
        mesReferencia: c.mes_referencia,
        montoUsd: Number(c.monto_usd),
        montoPagadoUsd: Number(c.monto_pagado_usd),
        fechaVencimiento: c.fecha_vencimiento,
        estado: c.estado,
        estudianteNombre: est ? `${est.apellidos}, ${est.nombres}` : '—',
        estudianteDocumento: est?.numero_documento || '',
        conceptoNombre: con?.nombre || '—',
      }
    })
  },

  async obtenerPagos(): Promise<PagoReportado[]> {
    const { data } = await supabase
      .from('pagos_reportados')
      .select('*, cargo:cargos_estudiante(mes_referencia, estudiante:estudiantes(nombres, apellidos), concepto:conceptos_cobro(nombre))')
      .order('creado_en', { ascending: false })
    return (data || []).map((p) => {
      const cargo = p.cargo as unknown as {
        mes_referencia: string | null
        estudiante: FilaEstudiante | null
        concepto: { nombre: string } | null
      } | null
      return {
        id: p.id,
        cargoId: p.cargo_id,
        metodoPago: p.metodo_pago as MetodoPago,
        banco: p.banco,
        referencia: p.referencia,
        fechaPago: p.fecha_pago,
        montoVes: p.monto_ves !== null ? Number(p.monto_ves) : null,
        tasaBcvAplicada: p.tasa_bcv_aplicada !== null ? Number(p.tasa_bcv_aplicada) : null,
        montoEquivalenteUsd: Number(p.monto_equivalente_usd),
        comprobanteUrl: p.comprobante_url,
        estado: p.estado,
        motivoRechazo: p.motivo_rechazo,
        numeroRecibo: p.numero_recibo,
        creadoEn: p.creado_en,
        estudianteNombre: cargo?.estudiante ? `${cargo.estudiante.apellidos}, ${cargo.estudiante.nombres}` : '—',
        conceptoNombre: cargo?.concepto?.nombre || '—',
        mesReferencia: cargo?.mes_referencia || null,
      }
    })
  },

  async reportarPago(datos: {
    institucionId: string
    representanteId: string
    cargoId: string
    metodoPago: MetodoPago
    banco?: string
    referencia?: string
    fechaPago: string
    montoVes?: number
    tasaBcv?: number
    montoUsd: number
    comprobante?: File | null
  }) {
    let ruta: string | null = null
    if (datos.comprobante) {
      const ext = datos.comprobante.name.split('.').pop() || 'jpg'
      ruta = `${datos.representanteId}/${crypto.randomUUID()}.${ext}`
      const { error: errUp } = await supabase.storage.from('comprobantes').upload(ruta, datos.comprobante)
      if (errUp) return { exito: false, mensaje: `No se pudo subir el comprobante: ${errUp.message}` }
    }
    const { error } = await supabase.from('pagos_reportados').insert({
      institucion_id: datos.institucionId,
      cargo_id: datos.cargoId,
      representante_id: datos.representanteId,
      metodo_pago: datos.metodoPago,
      banco: datos.banco || null,
      referencia: datos.referencia || null,
      fecha_pago: datos.fechaPago,
      monto_ves: datos.montoVes ?? null,
      tasa_bcv_aplicada: datos.tasaBcv ?? null,
      monto_equivalente_usd: datos.montoUsd,
      comprobante_url: ruta,
    })
    return error ? { exito: false, mensaje: error.message } : { exito: true, mensaje: 'Pago reportado. Será verificado por administración.' }
  },

  async conciliarPago(pagoId: string, accion: 'aprobar' | 'rechazar', motivo?: string) {
    const { data, error } = await supabase.rpc('conciliar_pago', {
      p_pago_id: pagoId,
      p_accion: accion,
      p_motivo_rechazo: motivo || null,
    })
    if (error) return { exito: false, mensaje: error.message }
    return data as { exito: boolean; mensaje: string; numero_recibo?: string }
  },

  async urlComprobante(ruta: string): Promise<string | null> {
    const { data } = await supabase.storage.from('comprobantes').createSignedUrl(ruta, 300)
    return data?.signedUrl || null
  },
}
