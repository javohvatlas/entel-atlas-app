import { useState } from 'react'
import { Plus, Clock, User, FileText, GripVertical } from 'lucide-react'
import type { ContenidoPlanificado } from '../types'
import { CATEGORIAS } from '../types'

interface Props {
  contenidos: ContenidoPlanificado[]
  mes: number
  anio: number
  onDayClick: (fecha: string) => void
  onItemClick: (contenido: ContenidoPlanificado) => void
  onMoveItem: (contenidoId: string, nuevaFecha: string) => Promise<void>
}

export default function CalendarView({ contenidos, mes, anio, onDayClick, onItemClick, onMoveItem }: Props) {
  const [hoveredItem, setHoveredItem] = useState<ContenidoPlanificado | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const [dragOverDay, setDragOverDay] = useState<number | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

  const primerDia = new Date(anio, mes - 1, 1)
  const ultimoDia = new Date(anio, mes, 0)
  const diasEnMes = ultimoDia.getDate()
  const primerDiaSemana = (primerDia.getDay() + 6) % 7

  const today = new Date()
  const isToday = (day: number) =>
    day === today.getDate() &&
    mes - 1 === today.getMonth() &&
    anio === today.getFullYear()

  const getContenidosForDay = (day: number) =>
    contenidos.filter(c => {
      const fecha = new Date(c.fecha + 'T12:00:00')
      return fecha.getDate() === day && fecha.getMonth() === mes - 1 && fecha.getFullYear() === anio
    })

  const calendarDays: { day: number; otherMonth: boolean }[] = []
  const prevMonthDays = new Date(anio, mes - 1, 0).getDate()
  for (let i = primerDiaSemana - 1; i >= 0; i--)
    calendarDays.push({ day: prevMonthDays - i, otherMonth: true })
  for (let day = 1; day <= diasEnMes; day++)
    calendarDays.push({ day, otherMonth: false })
  const remaining = 42 - calendarDays.length
  for (let i = 1; i <= remaining; i++)
    calendarDays.push({ day: i, otherMonth: true })

  const getCatStyle = (categoria: string) => {
    const map: Record<string, { border: string; dot: string; bg: string }> = {
      roja: { border: 'border-l-red-400', dot: 'bg-red-500', bg: 'bg-red-50/60' },
      naranja: { border: 'border-l-orange-400', dot: 'bg-orange-500', bg: 'bg-orange-50/60' },
      amarilla: { border: 'border-l-yellow-400', dot: 'bg-yellow-500', bg: 'bg-yellow-50/60' },
    }
    return map[categoria] || { border: 'border-l-gray-400', dot: 'bg-gray-400', bg: 'bg-gray-50/60' }
  }

  const porCategoria = CATEGORIAS.map(cat => ({
    ...cat,
    count: contenidos.filter(c => c.categoria === cat.value).length,
  }))

  const buildDateStr = (day: number) =>
    `${anio}-${String(mes).padStart(2, '0')}-${String(day).padStart(2, '0')}`

  const handleDayClick = (day: number, otherMonth: boolean) => {
    if (otherMonth) return
    onDayClick(buildDateStr(day))
  }

  const handleDragStart = (e: React.DragEvent, contenido: ContenidoPlanificado) => {
    e.dataTransfer.setData('text/plain', contenido.id!)
    e.dataTransfer.effectAllowed = 'move'
    setDraggingId(contenido.id!)
    setHoveredItem(null)
  }

  const handleDragEnd = () => {
    setDraggingId(null)
    setDragOverDay(null)
  }

  const handleDragOver = (e: React.DragEvent, day: number, otherMonth: boolean) => {
    if (otherMonth) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverDay(day)
  }

  const handleDragLeave = () => {
    setDragOverDay(null)
  }

  const handleDrop = async (e: React.DragEvent, day: number, otherMonth: boolean) => {
    e.preventDefault()
    setDragOverDay(null)
    setDraggingId(null)
    if (otherMonth) return

    const contenidoId = e.dataTransfer.getData('text/plain')
    if (!contenidoId) return

    const nuevaFecha = buildDateStr(day)
    await onMoveItem(contenidoId, nuevaFecha)
  }

  return (
    <div className="space-y-5">
      {/* Stats badges — glass pills */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="glass-badge flex items-center gap-2 px-4 py-2 bg-entel-light/60 backdrop-blur-sm">
          <span className="font-bold text-entel-dark">{contenidos.length}</span>
          <span className="text-xs text-entel-dark/60 font-medium">Total</span>
        </div>
        {porCategoria.map(cat => (
          <div key={cat.value} className={`glass-badge flex items-center gap-2 px-4 py-2 ${cat.bg} backdrop-blur-sm`}>
            <span className={`font-bold text-sm ${cat.color}`}>{cat.count}</span>
            <span className={`text-xs ${cat.color} opacity-70`}>{cat.label}</span>
          </div>
        ))}
      </div>

      {/* Calendar card — glass */}
      <div className="glass-card overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock size={14} />
            <span className="font-medium">Arrastra elementos entre días para cambiar su fecha</span>
          </div>
          <button
            onClick={() => {
              const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
              onDayClick(todayStr)
            }}
            className="text-sm text-entel-blue hover:text-entel-dark font-semibold transition-colors"
          >
            Hoy
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-white/20">
          {diasSemana.map(dia => (
            <div key={dia} className="px-3 py-3 text-center text-[11px] font-semibold text-gray-400 uppercase tracking-wider bg-white/20 border-r border-white/10 last:border-r-0">
              {dia}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {calendarDays.map((item, idx) => {
            const dayContenidos = !item.otherMonth ? getContenidosForDay(item.day) : []
            const isCurrentDay = !item.otherMonth && isToday(item.day)
            const isWeekend = idx % 7 >= 5
            const isDragTarget = !item.otherMonth && dragOverDay === item.day

            return (
              <div
                key={idx}
                className={`min-h-[130px] p-2.5 border-r border-b border-white/10 last:border-r-0 flex flex-col transition-all duration-200 group
                  ${item.otherMonth ? 'bg-gray-50/20 opacity-35' : isCurrentDay ? 'bg-blue-50/40' : isWeekend ? 'bg-gray-50/15' : 'bg-transparent hover:bg-white/20'}
                  ${isDragTarget ? 'bg-entel-light/40 ring-2 ring-inset ring-entel-blue/30 scale-[1.01]' : ''}
                `}
                onClick={() => handleDayClick(item.day, item.otherMonth)}
                onDragOver={(e) => handleDragOver(e, item.day, item.otherMonth)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, item.day, item.otherMonth)}
                style={{ cursor: item.otherMonth ? 'default' : 'pointer' }}
              >
                {/* Day number + add button */}
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full transition-all
                    ${isCurrentDay ? 'bg-entel-blue text-white shadow-md' : item.otherMonth ? 'text-gray-300' : 'text-gray-600'}
                  `}>
                    {item.day}
                  </span>
                  {!item.otherMonth && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDayClick(item.day, false) }}
                      className="w-5 h-5 rounded-full glass-button text-white flex items-center justify-center opacity-0 group-hover:opacity-80 transition-all"
                      title="Agregar contenido"
                    >
                      <Plus size={11} />
                    </button>
                  )}
                </div>

                {/* Content items */}
                <div className="flex-1 space-y-1 overflow-y-auto max-h-[90px]">
                  {dayContenidos.map(contenido => {
                    const catStyle = getCatStyle(contenido.categoria)
                    const isDragging = draggingId === contenido.id
                    return (
                      <div
                        key={contenido.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, contenido)}
                        onDragEnd={handleDragEnd}
                        className={`text-xs px-2 py-1.5 rounded-lg border-l-3 cursor-grab active:cursor-grabbing transition-all select-none ${catStyle.border} ${catStyle.bg} backdrop-blur-sm
                          ${isDragging ? 'opacity-25 scale-95' : 'hover:translate-x-0.5 hover:shadow-md'}
                        `}
                        onClick={(e) => { e.stopPropagation(); onItemClick(contenido) }}
                        onMouseEnter={(e) => {
                          if (!draggingId) {
                            setHoveredItem(contenido)
                            setTooltipPos({ x: e.clientX, y: e.clientY })
                          }
                        }}
                        onMouseMove={(e) => {
                          if (!draggingId) setTooltipPos({ x: e.clientX, y: e.clientY })
                        }}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        <div className="flex items-center gap-1">
                          <GripVertical size={10} className="text-gray-300 flex-shrink-0" />
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${catStyle.dot}`}></span>
                          <span className="font-medium text-gray-700 truncate">{contenido.titulo}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Floating tooltip — glass */}
      {hoveredItem && !draggingId && (
        <div
          className="fixed z-[100] glass-modal p-4 w-72 pointer-events-none"
          style={{
            left: tooltipPos.x + 16,
            top: tooltipPos.y - 10,
            transform: tooltipPos.x > window.innerWidth / 2 ? 'translateX(-110%)' : 'none',
          }}
        >
          <div className="flex items-start gap-2 mb-2">
            <span className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${getCatStyle(hoveredItem.categoria).dot}`}></span>
            <div>
              <div className="font-semibold text-gray-900 text-sm">{hoveredItem.titulo}</div>
              {hoveredItem.descripcion && (
                <div className="text-xs text-gray-500 mt-0.5">{hoveredItem.descripcion}</div>
              )}
            </div>
          </div>
          <div className="space-y-1.5 border-t border-white/30 pt-2 mt-2">
            {hoveredItem.responsable && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <User size={12} />
                <span>{hoveredItem.responsable}</span>
              </div>
            )}
            {hoveredItem.medios_propios?.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FileText size={12} />
                <span>{hoveredItem.medios_propios.join(', ')}</span>
              </div>
            )}
            {hoveredItem.alianzas?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {hoveredItem.alianzas.map(a => (
                  <span key={a} className="px-1.5 py-0.5 bg-emerald-100/80 text-emerald-700 rounded-lg text-[10px] font-medium backdrop-blur-sm">{a}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
