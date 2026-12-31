import type { Metadata } from 'next'
import Link from 'next/link'
import HomeSearch from '@/components/HomeSearch'

export const metadata: Metadata = {
  title: 'Search the Campus | FindOneCampus',
  description: 'Find providers, news, courses, books and campus pages in one place.',
}

type SearchParams = {
  q?: string | string[]
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const query = (Array.isArray(params.q) ? params.q[0] ?? '' : params.q ?? '').trim()

  return (
    <main className="min-h-screen py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
      <div className="max-w-5xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary transition mb-8">
          <i className="fas fa-arrow-left" aria-hidden="true" />
          Back to home
        </Link>
        <h1 className="serif text-4xl sm:text-6xl mb-3">
          Search the <span className="serif-italic gradient-text">Campus.</span>
        </h1>
        <p className="text-muted mb-8">
          Find providers, news, courses, books and more in one place.
        </p>
        <HomeSearch key={query} initialQuery={query} fullPage />
      </div>
    </main>
  )
}
