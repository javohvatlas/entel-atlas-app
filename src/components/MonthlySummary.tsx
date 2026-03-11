import type { ContenidoPlanificado } from '../types'
import { CATEGORIAS, ESTADOS, MESES } from '../types'

interface Props {
  contenidos: ContenidoPlanificado[]
  mes: number
  anio: number
}

export default function MonthlySummary({ contenidos, mes, anio }: Props) {
  const total = contenidos.length

  const porCategoria = CATEGORIAS.map(cat => ({
    ...cat,
    count: contenidos.filter(c => c.categoria === cat.value).length,
  }))

  const porEstado = ESTADOS.map(est => ({
    ...est,
    count: contenidos.filter(c => c.estado === est.value).length,
  }))

  const mediosCount: Record<string, number> = {}
  contenidos.forEach(c => {
    (c.medios_propios || []).forEach(m => {
      mediosCount[m] = (mediosCount[m] || 0) + 1
    })
  })

  const alianzasCount: Record<string, number> = {}
  contenidos.forEach(c => {
    (c.alianzas || []).forEach(a => {
      alianzasCount[a] = (alianzasCount[a] || 0) + 1
    })
  })

  const materialesCount: Record<string, number> = {}
  contenidos.forEach(c => {
    (c.materiales || []).forEach(m => {
      materialesCount[m] = (materialesCount[m] || 0) + 1
    })
  })

  const prensaCount: Record<string, number> = {}
  contenidos.forEach(c => {
    (c.prensa || []).forEach(p => {
      prensaCount[p] = (prensaCount[p] || 0) + 1
    })
  })

  const StatCard = ({
    title,
    value,
    subtitle,
    accent,
  }: {
    title: string
    value: number
    subtitle?: string
    color?: string
    accent?: string
  }) => (
    <div className="glass-card rounded-2xl p-6" style={{ borderLeft: `3px solid ${accent || '#cbd5e1'}` }}>
      <div className="text-4xl font-bold tracking-tight text-gray-900">{value}</div>
      <div className="text-sm font-medium mt-1.5 text-gray-600">{title}</div>
      {subtitle && <div className="text-xs text-gray-400 mt-0.5">{subtitle}</div>}
    </div>
  )

  const CountList = ({
    title,
    data,
    color,
  }: {
    title: string
    data: Record<string, number>
    color: string
  }) => {
    const entries = Object.entries(data).sort((a, b) => b[1] - a[1])
    if (entries.length === 0)
      return (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold text-gray-700 mb-3">{title}</h3>
          <p className="text-gray-400 text-sm">Sin datos</p>
        </div>
      )

    return (
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-semibold text-gray-700 mb-4">{title}</h3>
        <div className="space-y-2.5">
          {entries.map(([nombre, count]) => (
            <div key={nombre} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{nombre}</span>
              <span className={`glass-badge px-3 py-0.5 text-xs font-bold text-white ${color}`}>
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Resumen — {MESES[mes - 1]} {anio}
        </h2>
        <p className="text-sm text-gray-500 mt-1 font-medium">
          Vista general de los contenidos planificados para el mes
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Contenidos"
          value={total}
          subtitle="planificados"
          accent="#1B39E8"
        />
        {porCategoria.map((cat, i) => (
          <StatCard
            key={cat.value}
            title={`Cat. ${cat.label}`}
            value={cat.count}
            accent={['#FF4713', '#1B39E8', '#7C3AED'][i]}
          />
        ))}
      </div>

      {/* Estado */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-semibold text-gray-700 mb-4">Por Estado</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {porEstado.map(est => (
            <div key={est.value} className={`glass rounded-2xl p-4 text-center ${est.color}`}>
              <div className="text-3xl font-bold">{est.count}</div>
              <div className="text-xs font-semibold mt-1">{est.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Desglose por tipo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CountList title="Medios Propios" data={mediosCount} color="bg-[#1B39E8]/80" />
        <CountList title="Alianzas" data={alianzasCount} color="bg-[#FF4713]/80" />
        <CountList title="Materiales" data={materialesCount} color="bg-[#0E25B0]/80" />
        <CountList title="Prensa" data={prensaCount} color="bg-[#CC3300]/80" />
      </div>

      {/* Timeline */}
      {contenidos.length > 0 && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold text-gray-700 mb-5">Timeline del Mes</h3>
          <div className="space-y-3">
            {contenidos.map(c => {
              const cat = CATEGORIAS.find(ca => ca.value === c.categoria)
              return (
                <div key={c.id} className="flex items-center gap-3 text-sm group hover:bg-white/30 rounded-xl px-3 py-2 -mx-3 transition-all">
                  <span className="font-mono text-gray-400 min-w-[60px] text-xs">
                    {new Date(c.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </span>
                  <span className={`w-3 h-3 rounded-full ${cat?.bg || 'bg-gray-300'} ring-2 ring-white/50`}></span>
                  <span className="font-medium text-gray-800">{c.titulo}</span>
                  {c.responsable && (
                    <span className="text-gray-400 text-xs">— {c.responsable}</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
