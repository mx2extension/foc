'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useBookCart } from '@/lib/book-cart'
import { useCourseCart } from '@/lib/course-cart'
import { usePublications } from '@/lib/use-publications'
import { filterPublications } from '@/lib/publication-catalogue'
import type { PublicationKind } from '@/lib/publication-catalogue'
import PublicationFilters, { DEFAULT_FILTERS } from '@/components/PublicationFilters'
import PublicationCard from '@/components/PublicationCard'

export default function PublicationCatalogue({ kind }: { kind: PublicationKind }) {
  const courses = kind === 'courses'
  const { ids: bookIds } = useBookCart()
  const { ids: courseIds } = useCourseCart()
  const { rows, loading, error } = usePublications(kind)
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS })
  const visible = filterPublications(rows, filters)
  return <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-20 lg:pt-32 pb-20">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9 sm:mb-12">
      <div>
        <div className="section-label mb-4">{courses ? 'Learn from doers' : 'The bookstore'}</div>
        <h1 className="serif text-[clamp(42px,6vw,72px)] leading-none tracking-tight">Explore <span className="serif-italic gradient-text">{courses ? 'Courses.' : 'Books.'}</span></h1>
        <p className="text-muted text-sm sm:text-base mt-4 max-w-lg">{courses ? 'Build practical skills through self-paced learning.' : 'Discover books from independent authors and find your next great read.'}</p>
      </div>
      <Link href={`/${kind}/cart`} className="btn-secondary !py-3 !px-5 self-start sm:self-auto inline-flex items-center gap-2 text-sm"><i className="fas fa-bag-shopping" aria-hidden="true" /> Cart <span className="bg-primary text-white min-w-6 h-6 px-1 rounded-full flex items-center justify-center text-xs">{(courses ? courseIds : bookIds).length}</span></Link>
    </div>
    <PublicationFilters value={filters} onChange={setFilters} courses={courses} />
    {loading ? <p className="py-20 text-center text-muted" role="status">Loading {kind}…</p> : error ?
      <p className="py-20 text-center text-muted" role="alert">Unable to load {kind}. Please refresh and try again.</p> :
      <>
        <p className="text-sm text-muted mb-5" role="status">{visible.length} {visible.length === 1 ? kind.slice(0, -1) : kind}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">{visible.map(item => <PublicationCard key={item.id} kind={kind} item={item} />)}</div>
        {!visible.length && <p className="text-center text-muted py-20">No {kind} match these filters.</p>}
      </>}
  </main>
}
