import 'server-only'
import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'

// Reuse the existing private, daily topic counters. The only public output is a total.
// No new event tracking, tables, RPC calls, or per-visitor requests.
export const readCampusSearchActivity = unstable_cache(async (): Promise<number | null> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !secret) return null
  try {
    const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
    const since = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)
    const today = new Date().toISOString().slice(0, 10)
    const { data, error, count } = await db.from('campus_search_topics').select('searches', { count: 'exact' }).gte('day', since).lte('day', today).limit(400)
    if (error || !data || count !== data.length) return null
    return data.reduce((sum, row) => sum + (Number(row.searches) || 0), 0)
  } catch { return null }
}, ['foc-campus-search-activity-v1'], { revalidate: 3600 })
