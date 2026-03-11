import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hlnaondjcveactcdungk.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

if (!supabaseAnonKey) {
  console.warn('[WARN] VITE_SUPABASE_ANON_KEY no está configurada. Agrega tu clave en el archivo .env')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ── Heartbeat: ping every 4 days to prevent Supabase project suspension ─────
const HEARTBEAT_INTERVAL = 4 * 24 * 60 * 60 * 1000 // 4 days in ms

function startHeartbeat() {
  const ping = () => {
    supabase.from('contenidos_planificados').select('id', { count: 'exact', head: true }).limit(1).then(({ error }) => {
      if (error) console.warn('[Heartbeat] ping failed:', error.message)
      else console.log('[Heartbeat] ping OK', new Date().toISOString())
    })
  }
  ping() // initial ping on load
  setInterval(ping, HEARTBEAT_INTERVAL)
}

startHeartbeat()
