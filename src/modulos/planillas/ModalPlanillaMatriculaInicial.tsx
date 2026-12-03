import { useState, useEffect } from 'react'
import { Printer, Loader2, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DialogoBase } from '@/components/ui/dialogo-base'
import { servicioPlanillas } from '@/servicios/planillas'
import type { DatosMatriculaInicialMPPE } from '@/tipos/planillas'
import type { Seccion } from '@/tipos/academico'

interface ModalPlanillaMatriculaInicialProps {
  seccion: Seccion
  abierto: boolean
  alCerrar: () => void
}

export function ModalPlanillaMatriculaInicial({
  seccion,
  abierto,
  alCerrar,
}: ModalPlanillaMatriculaInicialProps) {
  const [datos, setDatos] = useState<DatosMatriculaInicialMPPE | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    if (!abierto) return

    const cargar = async () => {
      try {
        const res = await servicioPlanillas.obtenerMatriculaInicial(seccion.id)
        if (activo) {
          setDatos(res)
          setCargando(false)
        }
      } catch (err) {
        console.error('Error al cargar planilla oficial:', err)
        if (activo) {
          setCargando(false)
        }
      }
    }

    void cargar()

    return () => {
      activo = false
    }
  }, [abierto, seccion.id])

  const handleImprimir = () => {
    window.print()
  }

  return (
    <DialogoBase
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Planilla Oficial de Matrícula Inicial (MPPE)"
      descripcion={`${seccion.grado?.nombre} — Sección "${seccion.letra}" · Papel Extra Oficio Regulatorio`}
      icono={FileSpreadsheet}
      tamano="3xl"
      imprimible
      pie={
        <div className="flex items-center justify-between w-full">
          <Badge variant="outline" className="text-[11px] font-mono">
            Régimen Regulatorio MPPE &bull; Formato Educomp Extra Oficio
          </Badge>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleImprimir}
              className="h-8 gap-1.5 text-xs rounded-lg border-border/80"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir Formato MPPE</span>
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
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="text-xs">Generando planilla oficial según formato MPPE...</p>
        </div>
      ) : (
        <div className="p-4 print:p-0 space-y-4 text-foreground bg-white text-black font-sans">
          {/* Encabezado Ministerial Oficial */}
          <div className="border border-black p-3 space-y-2 text-center text-[11px]">
            <div className="flex justify-between items-start">
              <div className="text-left space-y-0.5">
                <p className="font-bold">REPÚBLICA BOLIVARIANA DE VENEZUELA</p>
                <p>MINISTERIO DEL PODER POPULAR PARA LA EDUCACIÓN</p>
                <p className="font-bold">ZONA EDUCATIVA DEL ESTADO</p>
              </div>
              <div className="text-right space-y-0.5">
                <p>
                  AÑO ESCOLAR: <strong className="font-mono">{datos.seccion.ano_escolar}</strong>
                </p>
                <p>
                  NIVEL: <strong>{datos.seccion.grado_nivel.toUpperCase()}</strong>
                </p>
                <p>
                  CÓDIGO DEA: <strong className="font-mono">{datos.institucion.codigo_dea}</strong>
                </p>
              </div>
            </div>

            <div className="py-1 border-t border-b border-black">
              <h2 className="text-sm font-black uppercase tracking-wider">
                REGISTRO DE MATRÍCULA INICIAL — PLANILLA OFICIAL DE CONTROL DE ESTUDIOS
              </h2>
            </div>

            <div className="grid grid-cols-4 gap-2 text-left text-[10px]">
              <div>
                PLANTEL: <strong>{datos.institucion.nombre}</strong>
              </div>
              <div>
                MUNICIPIO: <strong>{datos.institucion.municipio_escolar}</strong>
              </div>
              <div>
                GRADO: <strong>{datos.seccion.grado_nombre}</strong>
              </div>
              <div>
                SECCIÓN: <strong>&ldquo;{datos.seccion.letra}&rdquo;</strong> | TURNO:{' '}
                <strong>{datos.seccion.turno.toUpperCase()}</strong>
              </div>
            </div>
          </div>

          {/* Tabla Patronímica Principal */}
          <div className="overflow-x-auto border border-black">
            <table className="w-full text-left text-[10px] border-collapse">
              <thead className="bg-gray-100 border-b border-black font-bold text-center">
                <tr>
                  <th className="border-r border-black p-1 w-8">N°</th>
                  <th className="border-r border-black p-1 w-24">CÉDULA / CE</th>
                  <th className="border-r border-black p-1 min-w-[160px] text-left">
                    APELLIDOS Y NOMBRES DEL ALUMNO
                  </th>
                  <th className="border-r border-black p-1 w-8">SEXO</th>
                  <th className="border-r border-black p-1 w-20">F. NAC.</th>
                  <th className="border-r border-black p-1 w-10">EDAD</th>
                  <th className="border-r border-black p-1 min-w-[150px] text-left">
                    REPRESENTANTE LEGAL
                  </th>
                  <th className="border-r border-black p-1 w-24">CÉDULA REP.</th>
                  <th className="p-1 w-16">COND.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {datos.estudiantes.map((e) => (
                  <tr key={e.matricula_id} className="hover:bg-gray-50">
                    <td className="border-r border-black p-1 text-center font-mono">{e.numero_lista}</td>
                    <td className="border-r border-black p-1 font-mono text-center">
                      {e.numero_documento}
                    </td>
                    <td className="border-r border-black p-1 font-semibold uppercase">
                      {e.apellidos}, {e.nombres}
                    </td>
                    <td className="border-r border-black p-1 text-center font-bold">{e.genero}</td>
                    <td className="border-r border-black p-1 text-center font-mono">
                      {e.fecha_nacimiento}
                    </td>
                    <td className="border-r border-black p-1 text-center font-mono">{e.edad}</td>
                    <td className="border-r border-black p-1 uppercase">
                      {e.representante_nombres}
                    </td>
                    <td className="border-r border-black p-1 font-mono text-center">
                      {e.representante_cedula}
                    </td>
                    <td className="p-1 text-center uppercase font-mono">{e.condicion.slice(0, 3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cuadro Estadístico de Resumen MPPE */}
          <div className="grid grid-cols-2 gap-4 text-[10px]">
            <div className="border border-black p-2">
              <p className="font-bold border-b border-black pb-1 mb-1 text-center uppercase">
                RESUMEN ESTADÍSTICO DE MATRÍCULA
              </p>
              <div className="grid grid-cols-3 text-center">
                <div>
                  VARONES: <strong>{datos.estadisticas.varones}</strong>
                </div>
                <div>
                  HEMBRAS: <strong>{datos.estadisticas.hembras}</strong>
                </div>
                <div>
                  TOTAL: <strong>{datos.estadisticas.total}</strong>
                </div>
              </div>
            </div>

            <div className="border border-black p-2 flex items-center justify-around text-center">
              <div>
                <p className="font-bold border-t border-black pt-1 w-36">DOCENTE GUÍA</p>
                <p className="text-[9px]">FIRMA</p>
              </div>
              <div>
                <p className="font-bold border-t border-black pt-1 w-36">DIRECTOR(A)</p>
                <p className="text-[9px]">FIRMA Y SELLO</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </DialogoBase>
  )
}
