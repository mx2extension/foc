'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { BOOK_CATALOGUE_FIELDS, COURSE_CATALOGUE_FIELDS } from '@/lib/publication-catalogue'
import type { Publication, PublicationKind } from '@/lib/publication-catalogue'

export function usePublications(kind: PublicationKind, latestOnly = false) {
  const [rows, setRows] = useState<Publication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  useEffect(() => {
    let disposed = false
    let generation = 0
    async function load() {
      const request = ++generation
      try {
        const fields = kind === 'books' ? BOOK_CATALOGUE_FIELDS : COURSE_CATALOGUE_FIELDS
        const batchSize = latestOnly ? 4 : 200
        const result: Publication[] = []
        for (let offset = 0; ; offset += batchSize) {
          const { data, error } = await supabase.from(kind).select(fields).order('created_at', { ascending: false }).order('id').range(offset, offset + batchSize - 1)
          if (error) throw error
          const batch = (data || []) as unknown as Publication[]
          result.push(...batch.map(row => ({ ...row, id: String(row.id) })))
          if (latestOnly || batch.length < batchSize) break
        }
        if (!disposed && request === generation) { setRows(result); setError(false) }
      } catch (e) {
        console.error('Publication catalogue:', e)
        if (!disposed && request === generation) { setRows([]); setError(true) }
      } finally {
        if (!disposed && request === generation) setLoading(false)
      }
    }
    setLoading(true)
    void load()
    // Load in the browser independently of the cached homepage HTML, and refresh after returning from admin.
    const refresh = () => { if (!document.hidden) void load() }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      disposed = true
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [kind, latestOnly])
  return { rows, loading, error }
}
