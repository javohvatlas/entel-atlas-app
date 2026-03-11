import { Edit3, Eye, Trash2, FileText, Paperclip } from 'lucide-react'
import type { ContenidoPlanificado } from '../types'
import { CATEGORIAS, ESTADOS } from '../types'

interface Props {
  contenidos: ContenidoPlanificado[]
  loading: boolean
  onVer: (contenido: ContenidoPlanificado) => void
  onEditar: (contenido: ContenidoPlanificado) => void
  onEliminar: (id: string) => void
}

function CategoriaBadge({ categoria }: { categoria: ContenidoPlanificado['categoria'] }) {
  const cat = CATEGORIAS.find(c => c.value === categoria)
  if (!cat) return null
  return (
    <span className={`glass-badge inline-flex items-center px-2 py-px text-[10px] font-semibold ${cat.bg} ${cat.color}`}>
      {cat.label}
    </span>
  )
}

function EstadoBadge({ estado }: { estado: ContenidoPlanificado['estado'] }) {
  const est = ESTADOS.find(e => e.value === estado)
  if (!est) return null
  return (
    <span className={`glass-badge inline-flex items-center px-2 py-px text-[10px] font-medium ${est.color}`}>
      {est.label}
    </span>
  )
}

function TagList({ items, variant = 'blue' }: { items: string[]; variant?: 'blue' | 'orange' }) {
  if (!items || items.length === 0) return <span className="text-gray-300 text-xs">—</span>
  const styles = {
    blue: 'bg-[#EEF1FF] text-[#1B39E8] border border-[#C5CEFF]',
    orange: 'bg-[#FFF1EC] text-[#CC3300] border border-[#FFCAB8]',
  }
  return (
    <div className="flex flex-wrap gap-0.5">
      {items.map(item => (
        <span key={item} className={`px-1.5 py-px rounded-full text-[10px] font-medium leading-tight ${styles[variant]}`}>
          {item}
        </span>
      ))}
    </div>
  )
}

export default function ContentTable({ contenidos, loading, onVer, onEditar, onEliminar }: Props) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1B39E8]"></div>
        <span className="ml-3 text-gray-500">Cargando contenidos...</span>
      </div>
    )
  }

  if (contenidos.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="flex justify-center mb-4 text-gray-300">
          <FileText size={48} strokeWidth={1.2} />
        </div>
        <p className="text-gray-500 text-lg font-medium">No hay contenidos planificados para este mes</p>
        <p className="text-gray-400 text-sm mt-1">Haz clic en "Nuevo Contenido" para comenzar</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/30">
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Fecha</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Título</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Mensaje Clave</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Categoría</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Medios Propios</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Alianzas</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Materiales</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Prensa</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Responsable</th>
            <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Personas</th>
            <th className="text-right px-5 py-3.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {contenidos.map((contenido) => (
            <tr
              key={contenido.id}
              className="border-b border-gray-200/60 hover:bg-white/40 transition-all duration-200 group align-top"
            >
              <td className="px-5 py-4 whitespace-nowrap">
                <div className="text-[11px] font-semibold text-gray-700">
                  {new Date(contenido.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </div>
                <div className="mt-1">
                  <EstadoBadge estado={contenido.estado} />
                </div>
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-gray-900">{contenido.titulo}</div>
                    {contenido.descripcion && (
                      <div className="text-[10px] text-gray-400 mt-0.5 max-w-[200px] truncate">{contenido.descripcion}</div>
                    )}
                  </div>
                  {contenido.archivos && contenido.archivos.length > 0 && (
                    <span className="flex items-center gap-0.5 text-gray-400" title={`${contenido.archivos.length} archivo(s)`}>
                      <Paperclip size={12} />
                      <span className="text-[10px]">{contenido.archivos.length}</span>
                    </span>
                  )}
                </div>
              </td>
              <td className="px-5 py-4">
                {contenido.mensaje_clave ? (
                  <span className="text-[10px] text-gray-600 leading-[1.15]">{contenido.mensaje_clave}</span>
                ) : (
                  <span className="text-gray-300 text-xs">—</span>
                )}
              </td>
              <td className="px-5 py-4"><CategoriaBadge categoria={contenido.categoria} /></td>
              <td className="px-5 py-4"><TagList items={contenido.medios_propios} variant="blue" /></td>
              <td className="px-5 py-4"><TagList items={contenido.alianzas} variant="orange" /></td>
              <td className="px-5 py-4"><TagList items={contenido.materiales} variant="blue" /></td>
              <td className="px-5 py-4"><TagList items={contenido.prensa} variant="orange" /></td>
              <td className="px-5 py-4 text-[10px] text-gray-600">{contenido.responsable || '—'}</td>
              <td className="px-5 py-4">
                {contenido.personas && contenido.personas.length > 0 ? (
                  <div className="flex flex-wrap gap-0.5">
                    {contenido.personas.map(p => (
                      <span key={p} className="px-1.5 py-px rounded-full text-[10px] font-medium leading-tight bg-indigo-50 text-indigo-700 border border-indigo-200">{p}</span>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-300 text-xs">—</span>
                )}
              </td>
              <td className="px-5 py-4 text-right">
                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => onVer(contenido)}
                    className="p-2 rounded-xl hover:bg-indigo-50/60 text-gray-400 hover:text-indigo-600 transition-all"
                    title="Ver detalle"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    onClick={() => onEditar(contenido)}
                    className="p-2 rounded-xl hover:bg-blue-50/60 text-gray-400 hover:text-blue-600 transition-all"
                    title="Editar"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('¿Estás seguro de que quieres eliminar este contenido?')) {
                        onEliminar(contenido.id!)
                      }
                    }}
                    className="p-2 rounded-xl hover:bg-red-50/60 text-gray-400 hover:text-red-600 transition-all"
                    title="Eliminar"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
