import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MESES } from '../types'

interface Props {
  mes: number
  anio: number
  onChange: (mes: number, anio: number) => void
}

export default function MonthSelector({ mes, anio, onChange }: Props) {
  const anterior = () => {
    if (mes === 1) onChange(12, anio - 1)
    else onChange(mes - 1, anio)
  }

  const siguiente = () => {
    if (mes === 12) onChange(1, anio + 1)
    else onChange(mes + 1, anio)
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={anterior}
        className="p-2 rounded-xl hover:bg-entel-blue/8 transition-all text-gray-400 hover:text-entel-dark"
        title="Mes anterior"
      >
        <ChevronLeft size={18} />
      </button>
      <div className="text-base font-semibold min-w-[170px] text-center text-entel-dark tracking-tight">
        {MESES[mes - 1]} {anio}
      </div>
      <button
        onClick={siguiente}
        className="p-2 rounded-xl hover:bg-entel-blue/8 transition-all text-gray-400 hover:text-entel-dark"
        title="Mes siguiente"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
