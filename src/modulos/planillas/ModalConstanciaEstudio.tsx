import { useState, useEffect } from 'react'
import { Printer, Loader2, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { servicioPlanillas } from '@/servicios/planillas'
import type { DatosConstanciaEstudio } from '@/tipos/planillas'

interface ModalConstanciaEstudioProps {
  matriculaId: string
  tipoConstancia?: 'estudio' | 'inscripcion'
  abierto: boolean
  alCerrar: () => void
}

export function ModalConstanciaEstudio({
  matriculaId,
  tipoConstancia = 'estudio',
  abierto,
  alCerrar,
}: ModalConstanciaEstudioProps) {
  const [datos, setDatos] = useState<DatosConstanciaEstudio | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    if (!abierto) return

    const cargar = async () => {
      try {
        const res = await servicioPlanillas.obtenerConstanciaEstudio(matriculaId)
        if (activo) {
          setDatos(res)
          setCargando(false)
        }
      } catch (err) {
        console.error('Error al cargar constancia:', err)
        if (activo) {
          setCargando(false)
        }
      }
    }

    void cargar()

    return () => {
      activo = false
    }
  }, [abierto, matriculaId])

  const handleImprimir = () => {
    window.print()
  }

  const esEstudio = tipoConstancia === 'estudio'
  const titulo = esEstudio ? 'CONSTANCIA DE ESTUDIO' : 'CONSTANCIA DE INSCRIPCIÓN'

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={titulo}
      descripcion="Certificación oficial membretada para trámites administrativos y consulares"
      icono={FileText}
      tamano="xl"
      imprimible
      pie={
        <div className="flex items-center justify-between w-full">
          <p className="text-[11px] text-muted-foreground">
            Formato oficial válido con sello húmedo del plantel educativo.
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleImprimir}
              className="h-8 gap-1.5 text-xs rounded-lg border-border/80"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir en Carta / Oficio</span>
            </Button>
            <Button
              type="button"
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
      {cargando || !datos ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="text-xs">Generando certificación oficial...</p>
        </div>
      ) : (
        <div className="space-y-8 p-6 print:p-8 font-serif leading-relaxed text-foreground bg-background">
          {/* Membrete Oficial */}
          <div className="text-center space-y-1 border-b border-border/80 pb-4 print:border-b-2">
            <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted-foreground">
              República Bolivariana de Venezuela • Ministerio del Poder Popular para la Educación
            </p>
            <h1 className="text-lg font-sans font-extrabold uppercase tracking-tight text-foreground">
              {datos.institucion.nombre}
            </h1>
            <p className="text-xs font-sans text-muted-foreground">
              Código DEA: {datos.institucion.codigo_dea || 'En trámite'} &bull; RIF:{' '}
              {datos.institucion.rif || 'J-00000000-0'}
            </p>
            <p className="text-[11px] font-sans text-muted-foreground">
              {datos.institucion.municipio_escolar || 'Municipio Escolar'},{' '}
              {datos.institucion.parroquia || 'Parroquia'} &bull; Zona Educativa
            </p>
          </div>

          {/* Título de la Certificación */}
          <div className="text-center py-2">
            <h2 className="text-base sm:text-lg font-sans font-bold tracking-widest uppercase border-b-2 border-foreground inline-block pb-1">
              {titulo}
            </h2>
          </div>

          {/* Cuerpo del Documento */}
          <div className="space-y-4 text-justify text-sm sm:text-base leading-loose indent-8">
            <p>
              Quien suscribe,{' '}
              <strong>{datos.institucion.director_nombre || 'La Dirección del Plantel'}</strong>, titular de la Cédula de Identidad N°{' '}
              <strong>{datos.institucion.director_cedula || 'V-00.000.000'}</strong>, en mi carácter de Director(a) de la Unidad Educativa{' '}
              <strong>{datos.institucion.nombre}</strong>, por medio de la presente hace constar que el (la) estudiante:
            </p>

            <p className="text-center indent-0 font-sans font-extrabold text-base sm:text-lg tracking-wide py-2 bg-muted/20 border border-border/80 rounded-xl">
              {datos.estudiante.apellidos}, {datos.estudiante.nombres}
            </p>

            <p>
              Titular de la Cédula de Identidad / Cédula Escolar N°{' '}
              <strong className="font-mono">{datos.estudiante.numero_documento}</strong>, nacido(a) el{' '}
              {datos.estudiante.fecha_nacimiento}, se encuentra debidamente{' '}
              <strong>{esEstudio ? 'cursando estudios' : 'inscrito(a)'}</strong> en esta institución educativa durante el Año Escolar{' '}
              <strong>{datos.academico.ano_escolar}</strong>, cursando el{' '}
              <strong>
                {datos.academico.grado_nombre} &ldquo;{datos.academico.letra}&rdquo;
              </strong>{' '}
              en el turno <strong>{datos.academico.turno.toUpperCase()}</strong>.
            </p>

            <p>
              Constancia que se expide a petición de la parte interesada, en la ciudad de{' '}
              {datos.institucion.parroquia || 'Caracas'}, a los {datos.fecha_emision.dia} días del mes de {datos.fecha_emision.mes} de {datos.fecha_emision.ano}.
            </p>
          </div>

          {/* Firmas y Sellos Reglamentarios */}
          <div className="pt-16 grid grid-cols-2 gap-12 text-center text-xs font-sans">
            <div className="border-t border-foreground pt-2">
              <p className="font-bold">{datos.institucion.director_nombre || 'Director(a)'}</p>
              <p className="text-muted-foreground text-[11px]">
                C.I. {datos.institucion.director_cedula || 'V-00.000.000'}
              </p>
              <p className="text-[10px] uppercase font-semibold text-primary mt-1">Director(a) del Plantel</p>
            </div>
            <div className="border-t border-dashed border-muted-foreground/60 pt-2 flex flex-col items-center justify-center">
              <div className="h-14 w-28 border border-dashed border-muted-foreground/40 rounded-lg flex items-center justify-center text-[10px] text-muted-foreground">
                Sello Húmedo
              </div>
            </div>
          </div>
        </div>
      )}
    </DialogoBase>
  )
}
