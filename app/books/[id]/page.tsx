'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

import { supabase } from '@/lib/supabase/client'

import {
  BOOK_FIELDS,
  addBookToCart,
  bookPrice,
  useBookCart,
} from '@/lib/book-cart'

import type { Book } from '@/lib/book-cart'
import BookCover from '@/components/BookCover'

type BookDetails = Book & {
  about: string | null
}

export default function AboutBookPage() {
  const params = useParams<{ id: string }>()
  const bookId = params?.id

  const router = useRouter()

  const { ids } = useBookCart()

  const [book, setBook] =
    useState<BookDetails | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!bookId) return

    let active = true

    async function load() {
      setLoading(true)
      setError(false)
      setBook(null)

      try {
        const { data, error } = await supabase
          .from('books')
          .select(BOOK_FIELDS + ',about')
          .eq('id', bookId)
          .maybeSingle()

        if (error) throw error

        if (active) {
          const row =
            data as unknown as BookDetails | null

          setBook(
            row
              ? { ...row, id: String(row.id) }
              : null
          )
        }
      } catch (error) {
        console.error('Book details:', error)

        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [bookId])

  function add(checkout = false) {
    if (!book) return

    try {
      addBookToCart(book.id)

      setNotice('Added to your cart.')

      if (checkout) {
        router.push('/books/cart')
      }
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Your cart could not be saved.'
      )
    }
  }

  async function share() {
    if (!book) return

    try {
      await navigator.clipboard.writeText(
        window.location.href
      )

      setNotice('Book link copied.')
    } catch {
      setNotice(
        'Copy the address from your browser to share this book.'
      )
    }
  }

  if (loading) {
    return (
      <div
        className="py-32 text-center text-muted"
        role="status"
      >
        Loading book…
      </div>
    )
  }

  if (error || !book) {
    return (
      <div className="py-32 text-center text-muted">

        <p>
          {error
            ? 'Unable to load this book.'
            : 'Book not found.'}
        </p>

        <Link
          href="/books"
          className="inline-block mt-5 text-primary underline"
        >
          Back to bookstore
        </Link>

      </div>
    )
  }

  const inCart = ids.includes(book.id)

  const free =
    book.price != null &&
    Number(book.price) === 0

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-20 lg:pt-32 pb-20">

      {/* PAGE NAVIGATION */}

      <div className="flex items-center justify-between gap-3 mb-8 sm:mb-12">

        <Link
          href="/books"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary transition"
        >
          <i
            className="fas fa-arrow-left text-xs"
            aria-hidden="true"
          />

          Back to bookstore
        </Link>

        <Link
          href="/books/cart"
          className="btn-secondary !py-2.5 !px-4 text-sm"
        >
          <i
            className="fas fa-bag-shopping"
            aria-hidden="true"
          />

          Cart ({ids.length})
        </Link>

      </div>

      <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] gap-8 lg:gap-14 items-start">

        {/* BOOK COVER */}

        <div className="w-full max-w-[320px] mx-auto md:max-w-none md:sticky md:top-24">
          <BookCover book={book} large />
        </div>

        {/* BOOK INFORMATION */}

        <div>

          <div className="section-label mb-4">
            Book details
          </div>

          <h1 className="serif text-4xl sm:text-5xl lg:text-6xl leading-tight tracking-tight">
            {book.title}
          </h1>

          {book.author && (
            <p className="text-primary font-medium mt-3">
              by {book.author}
            </p>
          )}

          {book.description && (
            <p className="text-muted leading-relaxed text-base sm:text-lg mt-6 whitespace-pre-line">
              {book.description}
            </p>
          )}

          {/* PURCHASE SECTION */}

          <div className="premium-card p-4 sm:p-6 mt-7 rounded-xl">

            <p className="text-2xl sm:text-3xl font-semibold text-primary mb-5">
              {bookPrice(book.price)}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {inCart ? (
                <Link
                  href="/books/cart"
                  className="btn-secondary justify-center !py-3.5 text-sm"
                >
                  <i
                    className="fas fa-check"
                    aria-hidden="true"
                  />

                  View cart
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => add()}
                  className="btn-secondary justify-center !py-3.5 text-sm"
                >
                  <i
                    className="fas fa-cart-plus"
                    aria-hidden="true"
                  />

                  Add to cart
                </button>
              )}

              <button
                type="button"
                onClick={() => add(true)}
                className="btn-primary justify-center !py-3.5 text-sm"
              >
                {free ? 'Get free book' : 'Buy now'}

                <i
                  className="fas fa-arrow-right text-xs"
                  aria-hidden="true"
                />
              </button>

            </div>

            {notice && (
              <p
                className="mt-3 text-sm text-muted"
                role="status"
              >
                {notice}
              </p>
            )}

            <p className="text-xs text-muted mt-4 flex items-center gap-2">
              <i
                className="fas fa-lock"
                aria-hidden="true"
              />

              Guest checkout. No account required.
            </p>

          </div>

          {/* DETAILED DESCRIPTION */}

          {book.about && (
            <section className="mt-9 border-t border-black/10 pt-7">

              <h2 className="serif text-2xl sm:text-3xl mb-4">
                About the book
              </h2>

              <div className="text-muted leading-relaxed space-y-4">

                {book.about
                  .split('\n')
                  .filter(Boolean)
                  .map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}

              </div>

            </section>
          )}

          {/* SHARE */}

          <div className="mt-9 border-t border-black/10 pt-6">

            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-2 text-sm text-ink hover:text-primary transition"
            >
              <i
                className="fas fa-share-nodes"
                aria-hidden="true"
              />

              Share this book
            </button>

          </div>

        </div>

      </div>

    </main>
  )
}