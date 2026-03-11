import { supabase } from '../lib/supabase'
import type { ContenidoPlanificado, OpcionPersonalizada } from '../types'

// ==================== CONTENIDOS ====================

export async function fetchContenidos(mes: number, anio: number): Promise<ContenidoPlanificado[]> {
  const { data, error } = await supabase
    .from('contenidos')
    .select('*')
    .eq('mes', mes)
    .eq('anio', anio)
    .order('fecha', { ascending: true })

  if (error) throw error
  return (data || []).map(d => ({
    ...d,
    alianzas_detalle: d.alianzas_detalle || {},
    prensa_detalle: d.prensa_detalle || {},
    archivos: d.archivos || [],
    personas: d.personas || [],
    mensaje_clave: d.mensaje_clave || '',
  }))
}

export async function createContenido(contenido: Omit<ContenidoPlanificado, 'id' | 'created_at' | 'updated_at'>): Promise<ContenidoPlanificado> {
  const { data, error } = await supabase
    .from('contenidos')
    .insert(contenido)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateContenido(id: string, contenido: Partial<ContenidoPlanificado>): Promise<ContenidoPlanificado> {
  const { data, error } = await supabase
    .from('contenidos')
    .update(contenido)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteContenido(id: string): Promise<void> {
  const { error } = await supabase
    .from('contenidos')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// ==================== FILE UPLOAD ====================

export async function uploadFile(file: File): Promise<string> {
  const timestamp = Date.now()
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const filePath = `${timestamp}-${safeName}`

  const { error } = await supabase.storage
    .from('contenido-archivos')
    .upload(filePath, file)

  if (error) throw error

  const { data: urlData } = supabase.storage
    .from('contenido-archivos')
    .getPublicUrl(filePath)

  return urlData.publicUrl
}

export async function deleteFile(fileUrl: string): Promise<void> {
  // Extract path from the public URL
  const parts = fileUrl.split('/contenido-archivos/')
  if (parts.length < 2) return
  const filePath = parts[1]

  const { error } = await supabase.storage
    .from('contenido-archivos')
    .remove([filePath])

  if (error) throw error
}

// ==================== OPCIONES PERSONALIZADAS ====================

export async function fetchOpciones(): Promise<OpcionPersonalizada[]> {
  const { data, error } = await supabase
    .from('opciones_personalizadas')
    .select('*')
    .order('tipo', { ascending: true })

  if (error) throw error
  return data || []
}

export async function createOpcion(opcion: Omit<OpcionPersonalizada, 'id' | 'created_at'>): Promise<OpcionPersonalizada> {
  const { data, error } = await supabase
    .from('opciones_personalizadas')
    .insert(opcion)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteOpcion(id: string): Promise<void> {
  const { error } = await supabase
    .from('opciones_personalizadas')
    .delete()
    .eq('id', id)

  if (error) throw error
}
