import { useState, useEffect, useCallback } from 'react'
import type { ContenidoPlanificado, OpcionPersonalizada } from '../types'
import {
  fetchContenidos,
  createContenido,
  updateContenido,
  deleteContenido,
  fetchOpciones,
  createOpcion,
  deleteOpcion,
} from '../services/api'

export function useContenidos(mes: number, anio: number) {
  const [contenidos, setContenidos] = useState<ContenidoPlanificado[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchContenidos(mes, anio)
      setContenidos(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al cargar contenidos'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [mes, anio])

  useEffect(() => {
    cargar()
  }, [cargar])

  const agregar = async (contenido: Omit<ContenidoPlanificado, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const nuevo = await createContenido(contenido)
      setContenidos(prev => [...prev, nuevo].sort((a, b) => a.fecha.localeCompare(b.fecha)))
      return nuevo
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al crear contenido'
      setError(message)
      throw err
    }
  }

  const editar = async (id: string, cambios: Partial<ContenidoPlanificado>) => {
    try {
      const actualizado = await updateContenido(id, cambios)
      setContenidos(prev =>
        prev.map(c => (c.id === id ? actualizado : c)).sort((a, b) => a.fecha.localeCompare(b.fecha))
      )
      return actualizado
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al actualizar contenido'
      setError(message)
      throw err
    }
  }

  const eliminar = async (id: string) => {
    try {
      await deleteContenido(id)
      setContenidos(prev => prev.filter(c => c.id !== id))
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al eliminar contenido'
      setError(message)
      throw err
    }
  }

  return { contenidos, loading, error, agregar, editar, eliminar, recargar: cargar }
}

export function useOpciones() {
  const [opciones, setOpciones] = useState<OpcionPersonalizada[]>([])
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchOpciones()
      setOpciones(data)
    } catch {
      console.error('Error al cargar opciones personalizadas')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const agregar = async (tipo: OpcionPersonalizada['tipo'], valor: string) => {
    try {
      const nueva = await createOpcion({ tipo, valor })
      setOpciones(prev => [...prev, nueva])
      return nueva
    } catch {
      console.error('Error al crear opción')
    }
  }

  const eliminarOpcion = async (id: string) => {
    try {
      await deleteOpcion(id)
      setOpciones(prev => prev.filter(o => o.id !== id))
    } catch {
      console.error('Error al eliminar opción')
    }
  }

  return { opciones, loading, agregar, eliminar: eliminarOpcion, recargar: cargar }
}
