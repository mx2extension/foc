'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'

import {
  BOOK_FIELDS,
  bookPrice,
  useBookCart,
} from '@/lib/book-cart'

import type { Book } from '@/lib/book-cart'
import BookCover from '@/components/BookCover'

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('latest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const { ids } = useBookCart()

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const rows: Book[] = []
        const limit = 200

        for (
          let offset = 0;
          ;
          offset += limit
        ) {
          const { data, error } = await supabase
            .from('books')
            .select(BOOK_FIELDS)
            .order('created_at', { ascending: false })
            .order('id')
            .range(offset, offset + limit - 1)

          if (error) throw error

          const batch = (data ?? []) as unknown as Book[]

          rows.push(
            ...batch.map(book => ({
              ...book,
              id: String(book.id),
            }))
          )

          if (batch.length < limit) break
        }

        if (active) setBooks(rows)
      } catch (error) {
        console.error('Book catalogue error:', error)

        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [])

  const words = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)

  const displayed = books.filter(book => {
    const text = [
      book.title,
      book.author,
      book.description,
    ]
      .join(' ')
      .toLowerCase()

    return words.every(word => text.includes(word))
  })

  if (sort === 'low') {
    displayed.sort(
      (a, b) => Number(a.price) - Number(b.price)
    )
  }

  if (sort === 'high') {
    displayed.sort(
      (a, b) => Number(b.price) - Number(a.price)
    )
  }

  if (sort === 'title') {
    displayed.sort(
      (a, b) => a.title.localeCompare(b.title)
    )
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-20 lg:pt-32 pb-20">

      {/* PAGE HEADING */}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9 sm:mb-12">

        <div>
          <div className="section-label mb-4">
            The bookstore
          </div>

          <h1 className="serif text-[clamp(42px,6vw,72px)] leading-none tracking-tight">
            Explore{' '}
            <span className="serif-italic gradient-text">
              Books.
            </span>
          </h1>

          <p className="text-muted text-sm sm:text-base mt-4 max-w-lg">
            Discover books from independent authors and
            find your next great read.
          </p>
        </div>

        <Link
          href="/books/cart"
          className="btn-secondary !py-3 !px-5 self-start sm:self-auto inline-flex items-center gap-2 text-sm"
        >
          <i
            className="fas fa-bag-shopping"
            aria-hidden="true"
          />

          Cart

          <span className="bg-primary text-white min-w-6 h-6 px-1 rounded-full flex items-center justify-center text-xs">
            {ids.length}
          </span>
        </Link>

      </div>

      {/* SEARCH AND FILTERS */}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-7">

        <div className="relative flex-1">
          <i
            className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm"
            aria-hidden="true"
          />

          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by book title or author"
            aria-label="Search books"
            className="w-full bg-white border border-black/10 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          aria-label="Sort books"
          className="bg-white border border-black/10 rounded-xl px-4 py-3.5 text-sm text-ink focus:outline-none focus:border-primary"
        >
          <option value="latest">Latest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="title">Title: A–Z</option>
        </select>

      </div>

      {/* BOOK CATALOGUE */}

      {loading ? (
        <p
          className="py-20 text-center text-muted"
          role="status"
        >
          Loading books…
        </p>
      ) : error ? (
        <p
          className="py-20 text-center text-muted"
          role="alert"
        >
          Books could not be loaded. Please refresh and
          try again.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted mb-5">
            {displayed.length}{' '}
            {displayed.length === 1 ? 'book' : 'books'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">

            {displayed.map(book => (
              <Link
                href={`/books/${book.id}`}
                key={book.id}
                className="premium-card p-2.5 sm:p-4 flex flex-col h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary group"
              >
                <div className="overflow-hidden rounded-lg">
                  <BookCover book={book} />
                </div>

                <div className="flex flex-col flex-1 px-1 pt-3 sm:pt-4">

                  <h2 className="font-semibold text-sm sm:text-base leading-snug group-hover:text-primary transition">
                    {book.title}
                  </h2>

                  {book.author && (
                    <p className="text-xs sm:text-sm text-muted mt-1">
                      {book.author}
                    </p>
                  )}

                  <div className="flex justify-between items-center gap-2 mt-auto pt-4">

                    <span className="text-primary font-semibold text-sm sm:text-base">
                      {bookPrice(book.price)}
                    </span>

                    <i
                      className="fas fa-arrow-up-right-from-square text-xs text-muted"
                      aria-hidden="true"
                    />
                  </div>

                </div>
              </Link>
            ))}

          </div>

          {displayed.length === 0 && (
            <p className="text-center text-muted py-20">
              {query
                ? 'No books match your search.'
                : 'No books available yet.'}
            </p>
          )}
        </>
      )}

    </main>
  )
}