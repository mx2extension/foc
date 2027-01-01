'use client'
import PublicationCard from '@/components/PublicationCard'
import { usePublications } from '@/lib/use-publications'
import type { PublicationKind } from '@/lib/publication-catalogue'

export default function HomeCatalogueGrid({ kind }: { kind: PublicationKind }) {
  const { rows, loading, error } = usePublications(kind, true)
  if (loading) return <p className="text-center text-muted py-10" role="status">Loading {kind}…</p>
  if (error) return <p className="text-center text-muted py-10" role="alert">Unable to load {kind}. Please refresh.</p>
  if (!rows.length) return <p className="text-center text-muted py-10">No {kind} available yet.</p>
  return <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
    {rows.map(item => <PublicationCard key={item.id} kind={kind} item={item} />)}
  </div>
}
