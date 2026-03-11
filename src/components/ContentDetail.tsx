import { X, FileDown, Loader2, Paperclip, ExternalLink, Users, Handshake, FileText, Tv, Package, MessageSquareText, Calendar, User, Tag } from 'lucide-react'
import { useState } from 'react'
import type { ContenidoPlanificado } from '../types'
import { CATEGORIAS, ESTADOS } from '../types'
import { exportBriefPDF } from '../utils/exportPDF'

interface Props {
  contenido: ContenidoPlanificado
  onCerrar: () => void
  onEditar: () => void
}

function SectionTitle({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon size={14} className="text-[#1B39E8]" />
      <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
    </div>
  )
}

function TagPill({ text, variant = 'blue' }: { text: string; variant?: 'blue' | 'orange' | 'violet' | 'indigo' }) {
  const styles = {
    blue:   'bg-[#EEF1FF] text-[#1B39E8] border border-[#C5CEFF]',
    orange: 'bg-[#FFF1EC] text-[#CC3300] border border-[#FFCAB8]',
    violet: 'bg-violet-50 text-violet-700 border border-violet-200',
    indigo: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${styles[variant]}`}>
      {text}
    </span>
  )
}

function EmptyValue() {
  return <span className="text-gray-300 text-sm">—</span>
}

export default function ContentDetail({ contenido, onCerrar, onEditar }: Props) {
  const [exportando, setExportando] = useState(false)

  const cat   = CATEGORIAS.find(c => c.value === contenido.categoria)
  const estado = ESTADOS.find(e => e.value === contenido.estado)

  const fechaFormateada = new Date(contenido.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const handleExport = async () => {
    setExportando(true)
    try {
      await exportBriefPDF(contenido)
    } finally {
      setExportando(false)
    }
  }

  const getExtension = (url: string) => url.split('.').pop()?.toLowerCase() || ''
  const isImage = (url: string) => ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(getExtension(url))
  const getFileName = (url: string) => url.split('/').pop()?.replace(/^\d+-/, '') || url

  return (
    <div className="fixed inset-0 glass-modal-overlay z-50 flex items-start justify-center pt-8 overflow-y-auto">
      <div className="glass-modal w-full max-w-3xl m-4">

        {/* Header */}
        <div className="flex items-start justify-between px-7 py-5 border-b border-white/20">
          <div className="flex-1 pr-4">
            <div className="flex items-center gap-3 mb-1.5">
              {cat && (
                <span className={`glass-badge inline-flex items-center px-2.5 py-1 text-xs font-semibold ${cat.bg} ${cat.color}`}>
                  {cat.label}
                </span>
              )}
              {estado && (
                <span className={`glass-badge inline-flex items-center px-2.5 py-1 text-xs font-medium ${estado.color}`}>
                  {estado.label}
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-gray-900 leading-snug">{contenido.titulo}</h2>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
              <Calendar size={13} />
              <span className="capitalize">{fechaFormateada}</span>
              {contenido.responsable && (
                <>
                  <span className="text-gray-300 mx-1">·</span>
                  <User size={13} />
                  <span>{contenido.responsable}</span>
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onEditar}
              className="px-4 py-2 text-sm font-medium text-[#1B39E8] glass rounded-xl hover:bg-white/60 transition-all"
            >
              Editar
            </button>
            <button
              onClick={handleExport}
              disabled={exportando}
              className="glass-button flex items-center gap-2 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {exportando ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
              {exportando ? 'Generando...' : 'Exportar Brief'}
            </button>
            <button onClick={onCerrar} className="p-2 hover:bg-black/5 rounded-xl transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-7 space-y-6">

          {/* Descripción + Mensaje Clave */}
          <div className="grid grid-cols-2 gap-5">
            {contenido.descripcion && (
              <div className="glass rounded-2xl p-4">
                <SectionTitle icon={Tag} label="Descripción" />
                <p className="text-sm text-gray-700 leading-relaxed">{contenido.descripcion}</p>
              </div>
            )}
            {contenido.mensaje_clave && (
              <div className="glass rounded-2xl p-4">
                <SectionTitle icon={MessageSquareText} label="Mensaje Clave" />
                <p className="text-sm text-gray-700 leading-relaxed">{contenido.mensaje_clave}</p>
              </div>
            )}
          </div>

          {/* Medios propios */}
          {contenido.medios_propios?.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <SectionTitle icon={Tv} label="Medios Propios" />
              <div className="flex flex-wrap gap-2">
                {contenido.medios_propios.map(m => <TagPill key={m} text={m} variant="blue" />)}
              </div>
            </div>
          )}

          {/* Alianzas + detalle */}
          {contenido.alianzas?.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <SectionTitle icon={Handshake} label="Alianzas" />
              <div className="space-y-2">
                {contenido.alianzas.map(a => (
                  <div key={a} className="flex items-start gap-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-semibold text-white bg-emerald-500/80 min-w-[90px] justify-center shrink-0">
                      {a}
                    </span>
                    {contenido.alianzas_detalle?.[a] ? (
                      <span className="text-sm text-gray-600">{contenido.alianzas_detalle[a]}</span>
                    ) : (
                      <EmptyValue />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Materiales */}
          {contenido.materiales?.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <SectionTitle icon={Package} label="Materiales" />
              <div className="flex flex-wrap gap-2">
                {contenido.materiales.map(m => <TagPill key={m} text={m} variant="violet" />)}
              </div>
            </div>
          )}

          {/* Prensa + detalle */}
          {contenido.prensa?.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <SectionTitle icon={FileText} label="Prensa" />
              <div className="space-y-2">
                {contenido.prensa.map(p => (
                  <div key={p} className="flex items-start gap-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-semibold text-white bg-rose-500/80 min-w-[130px] justify-center shrink-0">
                      {p}
                    </span>
                    {contenido.prensa_detalle?.[p] ? (
                      <span className="text-sm text-gray-600">{contenido.prensa_detalle[p]}</span>
                    ) : (
                      <EmptyValue />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Personas */}
          {contenido.personas?.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <SectionTitle icon={Users} label="Personas" />
              <div className="flex flex-wrap gap-2">
                {contenido.personas.map(p => <TagPill key={p} text={p} variant="indigo" />)}
              </div>
            </div>
          )}

          {/* Archivos */}
          {contenido.archivos?.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <SectionTitle icon={Paperclip} label="Archivos Adjuntos" />
              <div className="grid grid-cols-2 gap-2">
                {contenido.archivos.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 glass rounded-xl px-3 py-2.5 hover:bg-white/60 transition-all group"
                  >
                    {isImage(url) ? (
                      <img src={url} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                        <Paperclip size={16} className="text-gray-400" />
                      </div>
                    )}
                    <span className="flex-1 text-xs text-gray-600 truncate">{getFileName(url)}</span>
                    <ExternalLink size={12} className="text-gray-300 group-hover:text-[#1B39E8] transition-colors shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
