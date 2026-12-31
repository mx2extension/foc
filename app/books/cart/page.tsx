'use client'

import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import type { FormEvent } from 'react'
import Link from 'next/link'

import { supabase } from '@/lib/supabase/client'

import {
  BOOK_FIELDS,
  bookPrice,
  readBookCart,
  removeBookFromCart,
  useBookCart,
  writeBookCart,
} from '@/lib/book-cart'

import type { Book } from '@/lib/book-cart'

import BookCover from '@/components/BookCover'

type Receipt = {
  reference: string
  accessToken: string
}

type OrderItem = {
  id: string
  title: string
  author: string | null
  price: number
}

type Download = {
  id: string
  title: string
  url: string | null
}

type VerifiedOrder = {
  reference: string
  total: number
  status: 'pending' | 'paid'
  items: OrderItem[]
  downloads?: Download[]
}

type CreatedOrder =
  VerifiedOrder &
  Receipt & {
    name: string
    email: string
  }

const RECEIPT_KEY = 'foc_book_receipt_v1'

function saveReceipt(receipt: Receipt) {
  try {
    sessionStorage.setItem(
      RECEIPT_KEY,
      JSON.stringify(receipt)
    )
  } catch {}
}

function receiptURL(receipt: Receipt) {
  return (
    window.location.origin +
    '/books/cart#reference=' +
    encodeURIComponent(receipt.reference) +
    '&token=' +
    encodeURIComponent(receipt.accessToken)
  )
}

async function orderRequest<T>(
  payload: Record<string, unknown>
): Promise<T> {
  const res = await fetch('/api/books/orders', {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
    },

    body: JSON.stringify(payload),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(
      data.error || 'Unable to process your order.'
    )
  }

  return data as T
}

type Flutterwave = {
  FlutterwaveCheckout?: (options: {
    public_key: string
    tx_ref: string
    amount: number
    currency: string
    payment_options: string

    customer: {
      email: string
      name: string
    }

    customizations: {
      title: string
      description: string
    }

    callback: (data: unknown) => void
    onclose: () => void
  }) => unknown
}

export default function BooksCartPage() {
  const { ids, ready } = useBookCart()

  const [books, setBooks] = useState<Book[]>([])

  const [loading, setLoading] = useState(true)

  const [catalogueError, setCatalogueError] =
    useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const [creating, setCreating] = useState(false)
  const [checking, setChecking] = useState(false)

  const [receipt, setReceipt] =
    useState<Receipt | null>(null)

  const [order, setOrder] =
    useState<VerifiedOrder | null>(null)

  const [message, setMessage] = useState('')

  // ==============================
  // LOAD CART BOOKS
  // ==============================

  useEffect(() => {
    if (!ready) return

    let active = true

    setCatalogueError(false)

    if (!ids.length) {
      setBooks([])
      setLoading(false)
      return
    }

    setLoading(true)

    async function load() {
      try {
        const { data, error } = await supabase
          .from('books')
          .select(BOOK_FIELDS)
          .in('id', ids)

        if (error) throw error

        if (active) {
          const rows = (
            (data ?? []) as unknown as Book[]
          ).map(book => ({
            ...book,
            id: String(book.id),
          }))

          setBooks(
            ids
              .map(id =>
                rows.find(book => book.id === id)
              )
              .filter(
                (book): book is Book => !!book
              )
          )
        }
      } catch {
        if (active) {
          setBooks([])
          setCatalogueError(true)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [ids, ready])

  // ==============================
  // VERIFY ORDER
  // ==============================

  const verify = useCallback(
    async (current: Receipt) => {
      setChecking(true)
      setMessage('')

      try {
        const data =
          await orderRequest<VerifiedOrder>({
            action: 'verify',
            ...current,
          })

        setOrder(data)

        if (data.status === 'paid') {
          const purchased = new Set(
            data.items.map(item => item.id)
          )

          try {
            writeBookCart(
              readBookCart().filter(
                id => !purchased.has(id)
              )
            )
          } catch {}
        } else {
          setMessage(
            'Payment has not been confirmed yet. If you have paid, wait a moment and check again.'
          )
        }
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : 'Payment could not be confirmed.'
        )
      } finally {
        setChecking(false)
      }
    },
    []
  )

  // ==============================
  // RESTORE GUEST ORDER
  // ==============================

  useEffect(() => {
    let current: Receipt | null = null

    try {
      const fragment = new URLSearchParams(
        window.location.hash.slice(1)
      )

      const reference =
        fragment.get('reference')

      const token = fragment.get('token')

      if (reference && token) {
        current = {
          reference,
          accessToken: token,
        }

        history.replaceState(
          history.state,
          '',
          window.location.pathname +
            window.location.search
        )
      } else {
        const stored =
          sessionStorage.getItem(RECEIPT_KEY)

        if (stored) {
          current = JSON.parse(stored) as Receipt
        }
      }

      if (
        current &&
        /^BOOK-[a-f0-9-]{36}$/i.test(
          current.reference
        ) &&
        /^[a-f0-9]{64}$/i.test(
          current.accessToken
        )
      ) {
        setReceipt(current)
        saveReceipt(current)

        void verify(current)
      }
    } catch {}
  }, [verify])

  const total =
    books.reduce(
      (sum, book) =>
        sum + Math.round(Number(book.price) * 100),
      0
    ) / 100

  const cartValid =
    ids.length > 0 &&
    books.length === ids.length &&
    books.every(
      book =>
        book.price != null &&
        Number.isFinite(Number(book.price)) &&
        Number(book.price) >= 0
    )

  // ==============================
  // GUEST CHECKOUT
  // ==============================

  async function checkout(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (creating || !cartValid) return

    setCreating(true)
    setMessage('')

    try {
      const publicKey =
        process.env.NEXT_PUBLIC_FLW_PUBLIC_KEY

      const flutterwave = (
        window as unknown as Flutterwave
      ).FlutterwaveCheckout

      if (
        total > 0 &&
        (!publicKey || !flutterwave)
      ) {
        throw new Error(
          'Online payment is not ready. Refresh and try again.'
        )
      }

      const created =
        await orderRequest<CreatedOrder>({
          action: 'create',
          name,
          email,
          bookIds: ids,
        })

      const current = {
        reference: created.reference,
        accessToken: created.accessToken,
      }

      setReceipt(current)
      saveReceipt(current)
      setOrder(created)

      // Free books do not need payment.

      if (created.status === 'paid') {
        await verify(current)
        return
      }

      if (
        Math.round(created.total * 100) !==
        Math.round(total * 100)
      ) {
        setMessage(
          'The price has changed. Return to the cart and refresh before paying.'
        )

        return
      }

      if (!publicKey || !flutterwave) {
        setMessage(
          'Checkout is unavailable. No payment has been made.'
        )

        return
      }

      let modal:
        | { close?: () => void }
        | undefined

      modal = flutterwave({
        public_key: publicKey,
        tx_ref: created.reference,

        amount: created.total,
        currency: 'NGN',

        payment_options:
          'card,banktransfer,ussd',

        customer: {
          name: created.name,
          email: created.email,
        },

        customizations: {
          title: 'FindOneCampus Bookstore',
          description: 'Book order',
        },

        callback: () => {
          modal?.close?.()

          void verify(current)
        },

        onclose: () => {},
      }) as { close?: () => void } | undefined
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to open checkout.'
      )
    } finally {
      setCreating(false)
    }
  }

  async function copyReceipt() {
    if (!receipt) return

    try {
      await navigator.clipboard.writeText(
        receiptURL(receipt)
      )

      setMessage(
        'Private order link copied. Keep it somewhere safe.'
      )
    } catch {
      setMessage(
        'Unable to copy automatically. Copy the private order link below.'
      )
    }
  }

  function returnToCart() {
    try {
      sessionStorage.removeItem(RECEIPT_KEY)
    } catch {}

    setReceipt(null)
    setOrder(null)
    setMessage('')
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-20 lg:pt-32 pb-20">

      <Link
        href="/books"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary mb-8"
      >
        <i
          className="fas fa-arrow-left"
          aria-hidden="true"
        />

        Continue browsing
      </Link>

      <h1 className="serif text-4xl sm:text-6xl leading-tight mb-8">
        Your{' '}
        <span className="serif-italic gradient-text">
          {receipt ? 'Order.' : 'Cart.'}
        </span>
      </h1>

      {/* ORDER CONFIRMATION */}

      {receipt ? (
        <div className="max-w-2xl premium-card p-5 sm:p-8 space-y-6">

          {order?.status === 'paid' ? (
            <>
              <div className="flex items-start gap-3">

                <i
                  className="fas fa-check-circle text-green-600 text-2xl mt-1"
                  aria-hidden="true"
                />

                <div>
                  <h2 className="serif text-2xl sm:text-3xl">
                    {order.total === 0
                      ? 'Your books are ready.'
                      : 'Payment confirmed.'}
                  </h2>

                  <p className="text-sm text-muted mt-2">
                    No account is required. Access
                    your purchased files below.
                  </p>
                </div>

              </div>

              <div className="divide-y divide-black/10">

                {(order.downloads ?? []).map(
                  item => (
                    <div
                      key={item.id}
                      className="py-4 flex flex-wrap justify-between items-center gap-3"
                    >
                      <p className="font-medium">
                        {item.title}
                      </p>

                      {item.url ? (
                        <a
                          href={item.url}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary !py-2.5 !px-4 text-sm"
                        >
                          <i
                            className="fas fa-download"
                            aria-hidden="true"
                          />

                          Get file
                        </a>
                      ) : (
                        <span className="text-xs text-muted">
                          File unavailable. Contact
                          support with your reference.
                        </span>
                      )}
                    </div>
                  )
                )}

                {!order.downloads && (
                  <p className="text-sm text-muted py-4">
                    Retrieve your books using the
                    check order button below.
                  </p>
                )}

              </div>
            </>
          ) : (
            <div>
              <h2 className="serif text-2xl sm:text-3xl">
                Check your payment
              </h2>

              <p className="text-sm text-muted mt-2">
                If you have completed payment,
                check its status below. Do not pay
                again while confirmation is pending.
              </p>
            </div>
          )}

          {order && (
            <p className="text-sm font-medium">
              Order total: {bookPrice(order.total)}
            </p>
          )}

          <p className="text-xs text-muted break-all">
            Reference: {receipt.reference}
          </p>

          <button
            type="button"
            onClick={() => void verify(receipt)}
            disabled={checking}
            className="btn-primary justify-center w-full sm:w-auto !py-3.5 disabled:opacity-50"
          >
            {checking
              ? 'Checking…'
              : 'Check order status'}
          </button>

          {message && (
            <p
              className="text-sm text-muted"
              role="status"
            >
              {message}
            </p>
          )}

          {/* PRIVATE RECEIPT LINK */}

          <div className="border-t border-black/10 pt-5">

            <p className="text-sm font-medium">
              Save your private order link
            </p>

            <p className="text-xs text-muted mt-2 mb-3">
              This link gives access to your order
              and books. Keep it private.
            </p>

            <div className="flex gap-2">

              <input
                readOnly
                aria-label="Private order link"
                value={receiptURL(receipt)}
                className="w-full min-w-0 text-xs bg-white rounded-lg border border-black/10 p-3"
              />

              <button
                type="button"
                onClick={copyReceipt}
                className="btn-secondary !px-3 !py-2.5 text-xs shrink-0"
              >
                <i
                  className="fas fa-copy"
                  aria-hidden="true"
                />

                Copy
              </button>

            </div>

          </div>

          {order?.status !== 'paid' ? (
            <button
              type="button"
              onClick={returnToCart}
              disabled={checking}
              className="text-sm text-muted underline disabled:opacity-50"
            >
              Return to cart (only if you have
              not paid)
            </button>
          ) : (
            <button
              type="button"
              onClick={returnToCart}
              className="text-sm text-primary underline"
            >
              Start a new order
            </button>
          )}

          <p className="text-xs text-muted">
            Need help?{' '}

            <Link
              href="/contact"
              className="underline"
            >
              Contact support
            </Link>

            {' '}with your reference.
          </p>

        </div>
      ) : !ready || loading ? (
        <p
          className="text-muted text-center py-20"
          role="status"
        >
          Loading cart…
        </p>
      ) : catalogueError ? (
        <p
          className="text-muted text-center py-20"
          role="alert"
        >
          Unable to load your cart. Please refresh
          and try again.
        </p>
      ) : ids.length === 0 ? (

        /* EMPTY CART */

        <div className="premium-card p-10 text-center max-w-xl mx-auto">

          <i
            className="fas fa-bag-shopping text-3xl text-muted mb-5"
            aria-hidden="true"
          />

          <h2 className="serif text-2xl mb-3">
            Your cart is empty.
          </h2>

          <Link
            href="/books"
            className="btn-primary mt-4 !py-3 !px-6"
          >
            Explore books
          </Link>

        </div>

      ) : (

        /* CART AND CHECKOUT */

        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] gap-6 lg:gap-10 items-start">

          <section className="divide-y divide-black/10 premium-card p-4 sm:p-6 rounded-xl">

            {books.map(book => (
              <div
                key={book.id}
                className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
              >

                <Link
                  href={`/books/${book.id}`}
                  className="w-16 sm:w-20 shrink-0"
                >
                  <BookCover book={book} />
                </Link>

                <div className="flex-1 min-w-0">

                  <Link
                    href={`/books/${book.id}`}
                    className="font-medium hover:text-primary"
                  >
                    {book.title}
                  </Link>

                  <p className="text-xs text-muted mt-1">
                    {book.author}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      try {
                        removeBookFromCart(book.id)
                      } catch {
                        setMessage(
                          'Unable to update your cart.'
                        )
                      }
                    }}
                    className="text-xs text-muted hover:text-primary mt-3"
                  >
                    <i
                      className="fas fa-trash-can"
                      aria-hidden="true"
                    />

                    {' '}Remove
                  </button>

                </div>

                <p className="font-medium text-primary text-sm">
                  {bookPrice(book.price)}
                </p>

              </div>
            ))}

            {ids
              .filter(
                id =>
                  !books.some(
                    book => book.id === id
                  )
              )
              .map(id => (
                <div
                  key={id}
                  className="py-4 text-sm text-muted flex items-center justify-between gap-3"
                >

                  <span>
                    An item is no longer available.
                  </span>

                  <button
                    type="button"
                    className="underline"
                    onClick={() => {
                      try {
                        removeBookFromCart(id)
                      } catch {
                        setMessage(
                          'Unable to update your cart.'
                        )
                      }
                    }}
                  >
                    Remove
                  </button>

                </div>
              ))}

          </section>

          {/* CUSTOMER INFORMATION */}

          <form
            onSubmit={checkout}
            className="premium-card p-5 sm:p-6 rounded-xl"
          >

            <h2 className="serif text-2xl mb-5">
              Guest checkout
            </h2>

            <label
              className="block text-sm font-medium mb-2"
              htmlFor="book-buyer-name"
            >
              Full name
            </label>

            <input
              id="book-buyer-name"
              required
              maxLength={120}
              autoComplete="name"
              value={name}
              onChange={e =>
                setName(e.target.value)
              }
              className="w-full rounded-lg border border-black/10 bg-white px-4 py-3 mb-4 focus:outline-none focus:border-primary text-sm"
            />

            <label
              className="block text-sm font-medium mb-2"
              htmlFor="book-buyer-email"
            >
              Email address
            </label>

            <input
              id="book-buyer-email"
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              value={email}
              onChange={e =>
                setEmail(e.target.value)
              }
              className="w-full rounded-lg border border-black/10 bg-white px-4 py-3 mb-5 focus:outline-none focus:border-primary text-sm"
            />

            <div className="flex items-center justify-between border-t border-black/10 pt-4 mb-5">

              <span className="text-muted text-sm">
                Total
              </span>

              <span className="text-xl font-semibold">
                {bookPrice(total)}
              </span>

            </div>

            <button
              type="submit"
              disabled={creating || !cartValid}
              className="btn-primary w-full justify-center !py-3.5 text-sm disabled:opacity-50"
            >
              {creating
                ? 'Preparing order…'
                : total === 0
                  ? 'Get books'
                  : 'Proceed to payment'}

              <i
                className="fas fa-arrow-right"
                aria-hidden="true"
              />
            </button>

            {message && (
              <p
                className="text-sm text-muted mt-3"
                role="status"
              >
                {message}
              </p>
            )}

            <p className="text-xs text-muted mt-4">
              <i
                className="fas fa-lock"
                aria-hidden="true"
              />

              {' '}No login or registration required.
            </p>

          </form>

        </div>
      )}

    </main>
  )
}