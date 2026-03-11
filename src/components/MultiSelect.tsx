import { useState } from 'react'
import { X, Plus } from 'lucide-react'

interface Props {
  label: string
  opciones: string[]
  seleccionadas: string[]
  onChange: (seleccionadas: string[]) => void
  onAgregarOpcion?: (valor: string) => void
  color?: string
}

export default function MultiSelect({
  label,
  opciones,
  seleccionadas,
  onChange,
  onAgregarOpcion,
  color = 'bg-entel-blue',
}: Props) {
  const [abierto, setAbierto] = useState(false)
  const [nuevo, setNuevo] = useState('')

  const toggle = (valor: string) => {
    if (seleccionadas.includes(valor)) {
      onChange(seleccionadas.filter(s => s !== valor))
    } else {
      onChange([...seleccionadas, valor])
    }
  }

  const agregarNuevo = () => {
    const val = nuevo.trim()
    if (val && !opciones.includes(val)) {
      onAgregarOpcion?.(val)
      onChange([...seleccionadas, val])
      setNuevo('')
    }
  }

  return (
    <div className="relative">
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{label}</label>

      {/* Tags seleccionados */}
      <div
        className="glass-input min-h-[42px] p-2.5 flex flex-wrap gap-1.5 cursor-pointer"
        onClick={() => setAbierto(!abierto)}
      >
        {seleccionadas.length === 0 && (
          <span className="text-gray-400 text-sm">Seleccionar...</span>
        )}
        {seleccionadas.map(s => (
          <span
            key={s}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${color}`}
          >
            {s}
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                toggle(s)
              }}
              className="hover:bg-white/25 rounded-full p-0.5 transition-colors"
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>

      {/* Dropdown — glass */}
      {abierto && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1.5 glass-strong rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
          {opciones.map(op => (
            <label
              key={op}
              className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/40 cursor-pointer text-sm transition-colors"
            >
              <input
                type="checkbox"
                checked={seleccionadas.includes(op)}
                onChange={() => toggle(op)}
                className="rounded border-gray-300 text-entel-blue focus:ring-entel-blue"
              />
              <span className="text-gray-700">{op}</span>
            </label>
          ))}

          {/* Agregar nuevo */}
          {onAgregarOpcion && (
            <div className="border-t border-white/20 p-2.5 flex gap-2">
              <input
                type="text"
                value={nuevo}
                onChange={e => setNuevo(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), agregarNuevo())}
                placeholder="Agregar otro..."
                className="glass-input flex-1 text-sm px-3 py-1.5"
                onClick={e => e.stopPropagation()}
              />
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  agregarNuevo()
                }}
                className="p-1.5 rounded-xl glass-button text-white"
              >
                <Plus size={15} />
              </button>
            </div>
          )}

          <div className="border-t border-white/20 p-2">
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="w-full text-center text-sm text-gray-500 hover:text-gray-700 font-medium py-1 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
