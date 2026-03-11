import { useState } from 'react'
import { Plus, LayoutGrid, BarChart3, CalendarDays, FileDown } from 'lucide-react'
import MonthSelector from './components/MonthSelector'
import ContentTable from './components/ContentTable'
import ContentForm from './components/ContentForm'
import ContentDetail from './components/ContentDetail'
import MonthlySummary from './components/MonthlySummary'
import CalendarView from './components/CalendarView'
import { useContenidos, useOpciones } from './hooks/useContenidos'
import type { ContenidoPlanificado, OpcionPersonalizada } from './types'
import { exportPDF } from './utils/exportPDF'

type Tab = 'tabla' | 'calendario' | 'resumen'

function App() {
  const now = new Date()
  const [mes, setMes] = useState(now.getMonth() + 1)
  const [anio, setAnio] = useState(now.getFullYear())
  const [tab, setTab] = useState<Tab>('tabla')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState<ContenidoPlanificado | null>(null)
  const [viendo, setViendo] = useState<ContenidoPlanificado | null>(null)
  const [fechaPreseleccionada, setFechaPreseleccionada] = useState<string | null>(null)
  const [exportando, setExportando] = useState(false)

  const { contenidos, loading, error, agregar, editar, eliminar } = useContenidos(mes, anio)
  const { opciones, agregar: agregarOpcion } = useOpciones()

  const handleMesChange = (nuevoMes: number, nuevoAnio: number) => {
    setMes(nuevoMes)
    setAnio(nuevoAnio)
  }

  const handleGuardar = async (data: Omit<ContenidoPlanificado, 'id' | 'created_at' | 'updated_at'>) => {
    if (editando?.id) {
      await editar(editando.id, data)
    } else {
      await agregar(data)
    }
    setMostrarForm(false)
    setEditando(null)
    setFechaPreseleccionada(null)
  }

  const handleEditar = (contenido: ContenidoPlanificado) => {
    setEditando(contenido)
    setFechaPreseleccionada(null)
    setMostrarForm(true)
  }

  const handleCancelar = () => {
    setMostrarForm(false)
    setEditando(null)
    setFechaPreseleccionada(null)
  }

  const handleAgregarOpcion = async (tipo: OpcionPersonalizada['tipo'], valor: string) => {
    await agregarOpcion(tipo, valor)
  }

  const handleCalendarDayClick = (fecha: string) => {
    setEditando(null)
    setFechaPreseleccionada(fecha)
    setMostrarForm(true)
  }

  const handleExportPDF = async () => {
    setExportando(true)
    try {
      await exportPDF(contenidos, mes, anio)
    } finally {
      setExportando(false)
    }
  }

  const handleCalendarItemClick = (contenido: ContenidoPlanificado) => {
    handleEditar(contenido)
  }

  const handleMoveItem = async (contenidoId: string, nuevaFecha: string) => {
    try {
      await editar(contenidoId, { fecha: nuevaFecha })
    } catch {
      // error already handled by hook
    }
  }

  const tabs: { key: Tab; label: string; icon: typeof LayoutGrid }[] = [
    { key: 'tabla', label: 'Planificación', icon: LayoutGrid },
    { key: 'calendario', label: 'Calendario', icon: CalendarDays },
    { key: 'resumen', label: 'Resumen', icon: BarChart3 },
  ]

  return (
    <div className="app-bg">
      {/* Header — Liquid Glass */}
      <header className="glass-header sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src="/logo-entel-header.webp"
                alt="Entel"
                className="h-7 object-contain"
              />
              <div className="w-px h-7 bg-entel-dark/10 rounded-full"></div>
              <div>
                <h1 className="text-sm font-semibold text-[#0B1870] tracking-tight leading-tight">
                  Content Planner
                </h1>
                <p className="text-[10px] text-gray-400 font-medium">Planificación de Contenidos</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <MonthSelector mes={mes} anio={anio} onChange={handleMesChange} />
            </div>
          </div>
        </div>
      </header>

      {/* Tabs + Actions — Glass Pill */}
      <div className="max-w-[1600px] mx-auto px-6 pt-5">
        <div className="flex items-center justify-between">
          <div className="glass flex gap-1 rounded-2xl p-1.5">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                  tab === key
                    ? 'glass-tab-active text-[#1B39E8]'
                    : 'glass-tab text-gray-500 hover:text-gray-700 hover:bg-white/30'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {(tab === 'tabla' || tab === 'calendario') && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportPDF}
                disabled={exportando}
                className="glass flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-white/60 rounded-xl transition-all disabled:opacity-50"
              >
                <FileDown size={16} />
                {exportando ? 'Generando...' : 'Exportar PDF'}
              </button>
              <button
                onClick={() => {
                  setEditando(null)
                  setFechaPreseleccionada(null)
                  setMostrarForm(true)
                }}
                className="glass-button flex items-center gap-2 px-5 py-2.5 text-white text-sm font-medium"
              >
                <Plus size={16} />
                Nuevo Contenido
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-[1600px] mx-auto px-6 py-5">
        {error && (
          <div className="mb-4 p-4 glass rounded-2xl border-red-200/50 text-red-700 text-sm" style={{ background: 'rgba(254, 226, 226, 0.5)' }}>
            {error}
          </div>
        )}

        {tab === 'tabla' ? (
          <div id="pdf-tabla" className="glass-card overflow-hidden">
            <ContentTable
              contenidos={contenidos}
              loading={loading}
              onVer={c => setViendo(c)}
              onEditar={handleEditar}
              onEliminar={eliminar}
            />
          </div>
        ) : tab === 'calendario' ? (
          <div id="pdf-calendario">
          <CalendarView
            contenidos={contenidos}
            mes={mes}
            anio={anio}
            onDayClick={handleCalendarDayClick}
            onItemClick={handleCalendarItemClick}
            onMoveItem={handleMoveItem}
          />
          </div>
        ) : (
          <MonthlySummary contenidos={contenidos} mes={mes} anio={anio} />
        )}
      </main>

      {/* Modal Form */}
      {mostrarForm && (
        <ContentForm
          contenido={editando}
          mes={mes}
          anio={anio}
          opciones={opciones}
          onGuardar={handleGuardar}
          onCancelar={handleCancelar}
          onAgregarOpcion={handleAgregarOpcion}
          fechaPreseleccionada={fechaPreseleccionada}
        />
      )}

      {/* Detail Modal */}
      {viendo && (
        <ContentDetail
          contenido={viendo}
          onCerrar={() => setViendo(null)}
          onEditar={() => { handleEditar(viendo); setViendo(null) }}
        />
      )}

      {/* Footer — Atlas logo */}
      <footer className="fixed bottom-3 right-4 z-50 opacity-50 hover:opacity-90 transition-opacity duration-300">
        <a href="https://www.atlasdigital.cl" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5">
          <span className="text-[9px] text-gray-400 font-medium">Powered by</span>
          <img
            src="/logoatlas.png"
            alt="Atlas Digital"
            className="h-5 object-contain"
          />
        </a>
      </footer>
    </div>
  )
}

export default App
