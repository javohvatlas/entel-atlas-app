import { useState, useEffect, useRef } from 'react'
import { X, Upload, FileIcon, FileText, Trash2, Loader2, Handshake, Users, Plus } from 'lucide-react'
import type { ContenidoPlanificado, Categoria, OpcionPersonalizada } from '../types'
import {
  CATEGORIAS,
  ESTADOS,
  MEDIOS_PROPIOS_DEFAULT,
  ALIANZAS_DEFAULT,
  MATERIALES_DEFAULT,
  PRENSA_DEFAULT,
} from '../types'
import { uploadFile, deleteFile } from '../services/api'
import MultiSelect from './MultiSelect'

interface Props {
  contenido?: ContenidoPlanificado | null
  mes: number
  anio: number
  opciones: OpcionPersonalizada[]
  onGuardar: (data: Omit<ContenidoPlanificado, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  onCancelar: () => void
  onAgregarOpcion: (tipo: OpcionPersonalizada['tipo'], valor: string) => void
  fechaPreseleccionada?: string | null
}

export default function ContentForm({
  contenido,
  mes,
  anio,
  opciones,
  onGuardar,
  onCancelar,
  onAgregarOpcion,
  fechaPreseleccionada,
}: Props) {
  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    mensaje_clave: '',
    fecha: '',
    responsable: '',
    estado: 'borrador' as ContenidoPlanificado['estado'],
    categoria: 'amarilla' as Categoria,
    medios_propios: [] as string[],
    alianzas: [] as string[],
    alianzas_detalle: {} as Record<string, string>,
    materiales: [] as string[],
    prensa: [] as string[],
    prensa_detalle: {} as Record<string, string>,
    archivos: [] as string[],
    personas: [] as string[],
  })
  const [guardando, setGuardando] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [personaInput, setPersonaInput] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (contenido) {
      setForm({
        titulo: contenido.titulo,
        descripcion: contenido.descripcion,
        mensaje_clave: contenido.mensaje_clave || '',
        fecha: contenido.fecha,
        responsable: contenido.responsable,
        estado: contenido.estado,
        categoria: contenido.categoria,
        medios_propios: contenido.medios_propios || [],
        alianzas: contenido.alianzas || [],
        alianzas_detalle: contenido.alianzas_detalle || {},
        materiales: contenido.materiales || [],
        prensa: contenido.prensa || [],
        prensa_detalle: contenido.prensa_detalle || {},
        archivos: contenido.archivos || [],
        personas: contenido.personas || [],
      })
    } else {
      const fechaDefault = fechaPreseleccionada || `${anio}-${String(mes).padStart(2, '0')}-01`
      setForm(prev => ({ ...prev, fecha: fechaDefault }))
    }
  }, [contenido, mes, anio, fechaPreseleccionada])

  const getOpciones = (tipo: OpcionPersonalizada['tipo'], defaults: string[]) => {
    const personalizadas = opciones.filter(o => o.tipo === tipo).map(o => o.valor)
    return [...new Set([...defaults, ...personalizadas])]
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.titulo.trim() || !form.fecha) return

    setGuardando(true)
    try {
      // Clean alianzas_detalle to only include selected alliances
      const cleanedDetalle: Record<string, string> = {}
      form.alianzas.forEach(a => {
        if (form.alianzas_detalle[a]) {
          cleanedDetalle[a] = form.alianzas_detalle[a]
        }
      })

      const cleanedPrensa: Record<string, string> = {}
      form.prensa.forEach(p => {
        if (form.prensa_detalle[p]) {
          cleanedPrensa[p] = form.prensa_detalle[p]
        }
      })

      await onGuardar({
        ...form,
        alianzas_detalle: cleanedDetalle,
        prensa_detalle: cleanedPrensa,
        mes,
        anio,
      })
    } finally {
      setGuardando(false)
    }
  }

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setSubiendo(true)
    try {
      const urls: string[] = []
      for (const file of Array.from(files)) {
        const url = await uploadFile(file)
        urls.push(url)
      }
      setForm(prev => ({ ...prev, archivos: [...prev.archivos, ...urls] }))
    } catch (err) {
      console.error('Upload error:', err)
    } finally {
      setSubiendo(false)
    }
  }

  const handleRemoveFile = async (url: string) => {
    try {
      await deleteFile(url)
    } catch {
      // ignore if delete from storage fails
    }
    setForm(prev => ({ ...prev, archivos: prev.archivos.filter(a => a !== url) }))
  }

  const handleAlianzasChange = (newAlianzas: string[]) => {
    setForm(prev => ({ ...prev, alianzas: newAlianzas }))
  }

  const handleAlianzaDetalleChange = (alianza: string, detalle: string) => {
    setForm(prev => ({
      ...prev,
      alianzas_detalle: { ...prev.alianzas_detalle, [alianza]: detalle },
    }))
  }

  const handlePrensaDetalleChange = (prensaItem: string, detalle: string) => {
    setForm(prev => ({
      ...prev,
      prensa_detalle: { ...prev.prensa_detalle, [prensaItem]: detalle },
    }))
  }

  const getFileIcon = (url: string) => {
    const ext = url.split('.').pop()?.toLowerCase() || ''
    if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) return 'image'
    if (['pdf'].includes(ext)) return 'pdf'
    if (['mp4'].includes(ext)) return 'video'
    return 'file'
  }

  const getFileName = (url: string) => {
    const parts = url.split('/')
    const name = parts[parts.length - 1]
    // Remove timestamp prefix
    return name.replace(/^\d+-/, '')
  }

  return (
    <div className="fixed inset-0 glass-modal-overlay z-50 flex items-start justify-center pt-8 overflow-y-auto">
      <div className="glass-modal w-full max-w-2xl m-4">
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-white/20">
          <h2 className="text-lg font-bold text-gray-900">
            {contenido ? 'Editar Contenido' : 'Nuevo Contenido'}
          </h2>
          <button
            onClick={onCancelar}
            className="p-2 hover:bg-black/5 rounded-xl transition-colors"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          {/* Título */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Título *</label>
            <input
              type="text"
              required
              value={form.titulo}
              onChange={e => setForm({ ...form, titulo: e.target.value })}
              className="glass-input w-full px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400"
              placeholder="Nombre del contenido"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Descripción</label>
            <textarea
              value={form.descripcion}
              onChange={e => setForm({ ...form, descripcion: e.target.value })}
              rows={2}
              className="glass-input w-full px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 resize-none"
              placeholder="Descripción breve del contenido"
            />
          </div>

          {/* Mensaje Clave */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Mensaje Clave</label>
            <textarea
              value={form.mensaje_clave}
              onChange={e => setForm({ ...form, mensaje_clave: e.target.value })}
              rows={2}
              className="glass-input w-full px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 resize-none"
              placeholder="Llamado de campaña o aspecto clave a comunicar..."
            />
          </div>

          {/* Fecha, Responsable, Estado, Categoría */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Fecha *</label>
              <input
                type="date"
                required
                value={form.fecha}
                onChange={e => setForm({ ...form, fecha: e.target.value })}
                className="glass-input w-full px-4 py-2.5 text-sm text-gray-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Responsable</label>
              <input
                type="text"
                value={form.responsable}
                onChange={e => setForm({ ...form, responsable: e.target.value })}
                className="glass-input w-full px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400"
                placeholder="Nombre del responsable"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Estado</label>
              <select
                value={form.estado}
                onChange={e => setForm({ ...form, estado: e.target.value as ContenidoPlanificado['estado'] })}
                className="glass-input w-full px-4 py-2.5 text-sm text-gray-900"
              >
                {ESTADOS.map(e => (
                  <option key={e.value} value={e.value}>{e.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Categoría *</label>
              <div className="flex gap-2">
                {CATEGORIAS.map(cat => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setForm({ ...form, categoria: cat.value })}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      form.categoria === cat.value
                        ? `${cat.bg} ${cat.color} ring-2 ring-offset-2 ring-gray-300 shadow-md`
                        : 'glass-input text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Multi-selects */}
          <div className="grid grid-cols-2 gap-4">
            <MultiSelect
              label="Medios Propios"
              opciones={getOpciones('medios_propios', MEDIOS_PROPIOS_DEFAULT)}
              seleccionadas={form.medios_propios}
              onChange={v => setForm({ ...form, medios_propios: v })}
              onAgregarOpcion={v => onAgregarOpcion('medios_propios', v)}
              color="bg-blue-500/80"
            />
            <MultiSelect
              label="Alianzas"
              opciones={getOpciones('alianzas', ALIANZAS_DEFAULT)}
              seleccionadas={form.alianzas}
              onChange={handleAlianzasChange}
              onAgregarOpcion={v => onAgregarOpcion('alianzas', v)}
              color="bg-emerald-500/80"
            />
            <MultiSelect
              label="Materiales"
              opciones={getOpciones('materiales', MATERIALES_DEFAULT)}
              seleccionadas={form.materiales}
              onChange={v => setForm({ ...form, materiales: v })}
              onAgregarOpcion={v => onAgregarOpcion('materiales', v)}
              color="bg-violet-500/80"
            />
            <MultiSelect
              label="Prensa"
              opciones={getOpciones('prensa', PRENSA_DEFAULT)}
              seleccionadas={form.prensa}
              onChange={v => setForm({ ...form, prensa: v })}
              onAgregarOpcion={v => onAgregarOpcion('prensa', v)}
              color="bg-rose-500/80"
            />
          </div>

          {/* Alliance detail text fields */}
          {form.alianzas.length > 0 && (
            <div className="glass rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Handshake size={16} className="text-emerald-600" />
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Detalle por Alianza</span>
              </div>
              {form.alianzas.map(alianza => (
                <div key={alianza} className="flex items-start gap-3">
                  <span className="inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-500/80 min-w-[90px] justify-center whitespace-nowrap mt-0.5">
                    {alianza}
                  </span>
                  <input
                    type="text"
                    value={form.alianzas_detalle[alianza] || ''}
                    onChange={e => handleAlianzaDetalleChange(alianza, e.target.value)}
                    className="glass-input flex-1 px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400"
                    placeholder={`Detalle para ${alianza}...`}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Prensa detalle */}
          {form.prensa.length > 0 && (
            <div className="glass rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <FileText size={16} className="text-rose-600" />
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Detalle por Prensa</span>
              </div>
              {form.prensa.map(item => (
                <div key={item} className="flex items-start gap-3">
                  <span className="inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-rose-500/80 min-w-[110px] justify-center whitespace-nowrap mt-0.5">
                    {item}
                  </span>
                  <input
                    type="text"
                    value={form.prensa_detalle[item] || ''}
                    onChange={e => handlePrensaDetalleChange(item, e.target.value)}
                    className="glass-input flex-1 px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400"
                    placeholder={`Observaciones para ${item}...`}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Personas */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Personas</label>
            <div className="glass rounded-2xl p-4 space-y-3">
              <div className="flex gap-2">
                <div className="flex items-center gap-2 flex-1 glass-input px-3 py-2">
                  <Users size={15} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={personaInput}
                    onChange={e => setPersonaInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        const nombre = personaInput.trim()
                        if (nombre && !form.personas.includes(nombre)) {
                          setForm(prev => ({ ...prev, personas: [...prev.personas, nombre] }))
                        }
                        setPersonaInput('')
                      }
                    }}
                    className="flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 outline-none"
                    placeholder="Nombre de persona..."
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nombre = personaInput.trim()
                    if (nombre && !form.personas.includes(nombre)) {
                      setForm(prev => ({ ...prev, personas: [...prev.personas, nombre] }))
                    }
                    setPersonaInput('')
                  }}
                  className="glass-button px-3 py-2 text-sm font-medium text-white flex items-center gap-1.5"
                >
                  <Plus size={15} />
                  Agregar
                </button>
              </div>
              {form.personas.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.personas.map(persona => (
                    <span
                      key={persona}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/80 text-white"
                    >
                      {persona}
                      <button
                        type="button"
                        onClick={() => setForm(prev => ({ ...prev, personas: prev.personas.filter(p => p !== persona) }))}
                        className="hover:opacity-70 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {form.personas.length === 0 && (
                <p className="text-xs text-gray-400">Escribe un nombre y presiona Enter o haz clic en Agregar.</p>
              )}
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Archivos Adjuntos</label>

            {/* Upload zone */}
            <div
              className={`upload-zone p-5 text-center cursor-pointer ${dragOver ? 'drag-over' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFileUpload(e.dataTransfer.files) }}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                accept="image/*,.pdf,.mp4,.xlsx,.pptx,.docx"
                onChange={e => handleFileUpload(e.target.files)}
              />
              {subiendo ? (
                <div className="flex items-center justify-center gap-2 text-entel-blue">
                  <Loader2 size={20} className="animate-spin" />
                  <span className="text-sm font-medium">Subiendo archivos...</span>
                </div>
              ) : (
                <div>
                  <Upload size={24} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500 font-medium">Arrastra archivos aquí o haz clic para seleccionar</p>
                  <p className="text-xs text-gray-400 mt-1">Imágenes, PDF, videos, documentos (máx. 10MB)</p>
                </div>
              )}
            </div>

            {/* File list */}
            {form.archivos.length > 0 && (
              <div className="mt-3 space-y-2">
                {form.archivos.map((url, idx) => (
                  <div key={idx} className="glass flex items-center gap-3 rounded-xl px-4 py-2.5">
                    {getFileIcon(url) === 'image' ? (
                      <img src={url} alt="" className="w-8 h-8 rounded-lg object-cover" />
                    ) : (
                      <FileIcon size={18} className="text-gray-400" />
                    )}
                    <span className="flex-1 text-sm text-gray-700 truncate">{getFileName(url)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(url)}
                      className="p-1 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-5 border-t border-white/20">
            <button
              type="button"
              onClick={onCancelar}
              className="px-5 py-2.5 text-sm font-medium text-gray-600 glass rounded-xl hover:bg-white/60 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="glass-button px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : contenido ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
