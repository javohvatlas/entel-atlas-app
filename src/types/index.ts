export type Categoria = 'roja' | 'naranja' | 'amarilla'

export interface ContenidoPlanificado {
  id?: string
  titulo: string
  descripcion: string
  mensaje_clave: string
  fecha: string
  responsable: string
  estado: 'borrador' | 'en_revision' | 'aprobado' | 'publicado'
  categoria: Categoria
  medios_propios: string[]
  alianzas: string[]
  alianzas_detalle: Record<string, string>
  materiales: string[]
  prensa: string[]
  prensa_detalle: Record<string, string>
  archivos: string[]
  personas: string[]
  mes: number
  anio: number
  created_at?: string
  updated_at?: string
}

export interface OpcionPersonalizada {
  id?: string
  tipo: 'medios_propios' | 'alianzas' | 'materiales' | 'prensa'
  valor: string
  created_at?: string
}

export const CATEGORIAS: { value: Categoria; label: string; color: string; bg: string }[] = [
  { value: 'roja', label: 'Roja', color: 'text-[#CC3300] font-semibold', bg: 'bg-cat-red' },
  { value: 'naranja', label: 'Naranja', color: 'text-[#0E25B0] font-semibold', bg: 'bg-cat-orange' },
  { value: 'amarilla', label: 'Amarilla', color: 'text-[#5B35C5] font-semibold', bg: 'bg-cat-yellow' },
]

export const ESTADOS = [
  { value: 'borrador', label: 'Borrador', color: 'bg-gray-100 text-gray-500 border border-gray-200' },
  { value: 'en_revision', label: 'En Revisión', color: 'bg-[#EEF1FF] text-[#1B39E8] border border-[#C5CEFF]' },
  { value: 'aprobado', label: 'Aprobado', color: 'bg-[#FFF1EC] text-[#CC3300] border border-[#FFCAB8]' },
  { value: 'publicado', label: 'Publicado', color: 'bg-[#1B39E8] text-white' },
]

export const MEDIOS_PROPIOS_DEFAULT = [
  'LinkedIn Corporativo',
  'LinkedIn Ejecutivo',
  'Newsletter',
  'Kit de Difusión',
  'Sitio Web',
]

export const ALIANZAS_DEFAULT = [
  'BioBío',
  'Canal 13',
  'Red Mi Voz',
  'Santiago Adicto',
  'El Dínamo',
  'The Clinic',
]

export const MATERIALES_DEFAULT = [
  'Video Corto',
  'Gráfica',
  'Ilustración',
]

export const PRENSA_DEFAULT = [
  'Comunicado de Prensa',
  'Q&A',
]

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]
