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
  COURSE_FIELDS,
  coursePrice,
  readCourseCart,
  removeCourseFromCart,
  useCourseCart,
  writeCourseCart,
} from '@/lib/course-cart'

import type { Course } from '@/lib/course-cart'

type Receipt = {
  reference: string
  accessToken: string
}

type OrderItem = {
  id: string
  title: string
  instructor: string | null
  price: number
}

type Material = {
  id: string
  title: string
  videoUrl: string | null
  pdfUrl: string | null
}

type VerifiedOrder = {
  reference: string
  total: number
  status: 'pending' | 'paid'
  items: OrderItem[]
  materials?: Material[]
}

type CreatedOrder =
  VerifiedOrder &
  Receipt & {
    name: string
    email: string
  }

const RECEIPT_KEY = 'foc_course_receipt_v1'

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
    '/courses/cart#reference=' +
    encodeURIComponent(receipt.reference) +
    '&token=' +
    encodeURIComponent(receipt.accessToken)
  )
}

async function orderRequest<T>(
  payload: Record<string, unknown>
): Promise<T> {
  const response = await fetch(
    '/api/courses/orders',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify(payload),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.error || 'Unable to process order.'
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
      name: string
      email: string
    }

    customizations: {
      title: string
      description: string
    }

    callback: (data: unknown) => void
    onclose: () => void
  }) => unknown
}

export default function CoursesCartPage() {
  const { ids, ready } = useCourseCart()

  const [courses, setCourses] =
    useState<Course[]>([])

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
  // LOAD CART
  // ==============================

  useEffect(() => {
    if (!ready) return

    let active = true

    setCatalogueError(false)

    if (!ids.length) {
      setCourses([])
      setLoading(false)
      return
    }

    setLoading(true)

    async function fetchCart() {
      try {
        const { data, error } = await supabase
          .from('courses')
          .select(COURSE_FIELDS)
          .in('id', ids)

        if (error) throw error

        if (active) {
          const rows = (
            (data ?? []) as unknown as Course[]
          ).map(course => ({
            ...course,
            id: String(course.id),
          }))

          setCourses(
            ids
              .map(id =>
                rows.find(
                  course => course.id === id
                )
              )
              .filter(
                (course): course is Course =>
                  !!course
              )
          )
        }
      } catch {
        if (active) {
          setCourses([])
          setCatalogueError(true)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchCart()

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
            writeCourseCart(
              readCourseCart().filter(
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
            : 'Payment could not be verified.'
        )
      } finally {
        setChecking(false)
      }
    },
    []
  )

  // ==============================
  // RESTORE PRIVATE GUEST ORDER
  // ==============================

  useEffect(() => {
    try {
      let current: Receipt | null = null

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
        /^COURSE-[a-f0-9-]{36}$/i.test(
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
    courses.reduce(
      (sum, course) =>
        sum +
        Math.round(Number(course.price) * 100),
      0
    ) / 100

  const cartValid =
    ids.length > 0 &&
    courses.length === ids.length &&
    courses.every(
      course =>
        course.price != null &&
        Number.isFinite(Number(course.price)) &&
        Number(course.price) >= 0
    )

  // ==============================
  // FLUTTERWAVE CHECKOUT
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
          'Online payment is unavailable. Please refresh.'
        )
      }

      const created =
        await orderRequest<CreatedOrder>({
          action: 'create',
          name,
          email,
          courseIds: ids,
        })

      const current = {
        reference: created.reference,
        accessToken: created.accessToken,
      }

      setReceipt(current)
      saveReceipt(current)
      setOrder(created)

      // Free courses skip Flutterwave.

      if (created.status === 'paid') {
        await verify(current)
        return
      }

      if (
        Math.round(created.total * 100) !==
        Math.round(total * 100)
      ) {
        setMessage(
          'The course price has changed. Return to the cart and refresh before paying.'
        )

        return
      }

      if (!publicKey || !flutterwave) {
        setMessage(
          'Checkout unavailable. No payment was made.'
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
          title: 'FindOneCampus Courses',
          description: 'Course enrolment',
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
          : 'Unable to initiate payment.'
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
        'Private course access link copied.'
      )
    } catch {
      setMessage(
        'Copy the private link manually.'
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
        href="/courses"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary mb-8"
      >
        <i
          className="fas fa-arrow-left"
          aria-hidden="true"
        />

        Continue browsing courses
      </Link>

      <h1 className="serif text-4xl sm:text-6xl leading-tight mb-8">
        Your{' '}

        <span className="serif-italic gradient-text">
          {receipt ? 'Enrolment.' : 'Cart.'}
        </span>
      </h1>

      {/* COURSE ORDER CONFIRMATION */}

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
                    Enrolment successful.
                  </h2>

                  <p className="text-sm text-muted mt-2">
                    Your course materials are ready.
                    No account is required.
                  </p>

                </div>

              </div>

              {/* COURSE MATERIALS */}

              <div className="divide-y divide-black/10">

                {(order.materials ?? []).map(
                  material => (

                    <div
                      key={material.id}
                      className="py-5 space-y-3"
                    >

                      <h3 className="font-semibold">
                        {material.title}
                      </h3>

                      <div className="flex flex-wrap gap-2">

                        {material.videoUrl && (
                          <a
                            href={material.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary !py-2.5 !px-4 text-sm"
                          >
                            <i className="fas fa-play" />

                            Access lessons
                          </a>
                        )}

                        {material.pdfUrl && (
                          <a
                            href={material.pdfUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary !py-2.5 !px-4 text-sm"
                          >
                            <i className="fas fa-download" />

                            Get materials
                          </a>
                        )}

                      </div>

                      {!material.videoUrl &&
                        !material.pdfUrl && (
                          <p className="text-sm text-muted">
                            Materials unavailable.
                            Contact support using
                            your order reference.
                          </p>
                        )}

                    </div>
                  )
                )}

                {!order.materials && (
                  <p className="text-sm text-muted py-5">
                    Check your order status below
                    to retrieve course materials.
                  </p>
                )}

              </div>
            </>
          ) : (

            <div>
              <h2 className="serif text-2xl sm:text-3xl">
                Payment confirmation
              </h2>

              <p className="text-sm text-muted mt-2">
                If you have paid, check your payment
                status. Do not make another payment
                while confirmation is pending.
              </p>
            </div>

          )}

          {order && (
            <p className="text-sm font-medium">
              Order total: {coursePrice(order.total)}
            </p>
          )}

          <p className="text-xs text-muted break-all">
            Reference: {receipt.reference}
          </p>

          <button
            type="button"
            disabled={checking}
            onClick={() => void verify(receipt)}
            className="btn-primary !py-3.5 !px-6 disabled:opacity-50"
          >
            {checking
              ? 'Checking…'
              : 'Check order status'}
          </button>

          {message && (
            <p
              role="status"
              className="text-sm text-muted"
            >
              {message}
            </p>
          )}

          {/* PRIVATE ACCESS LINK */}

          <div className="border-t border-black/10 pt-5">

            <p className="font-medium text-sm">
              Save your private course access link
            </p>

            <p className="text-xs text-muted mt-2 mb-3">
              Use this link to retrieve your course
              materials later without logging in.
              Do not share it with anyone.
            </p>

            <div className="flex gap-2">

              <input
                readOnly
                aria-label="Private course access link"
                value={receiptURL(receipt)}
                className="w-full min-w-0 text-xs bg-white border border-black/10 rounded-lg p-3"
              />

              <button
                type="button"
                onClick={copyReceipt}
                className="btn-secondary !py-2.5 !px-3 text-xs shrink-0"
              >
                <i className="fas fa-copy" />

                Copy
              </button>

            </div>

          </div>

          <button
            type="button"
            onClick={returnToCart}
            disabled={checking}
            className="text-sm text-primary underline"
          >
            {order?.status === 'paid'
              ? 'Start a new order'
              : 'Return to cart (only if you have not paid)'}
          </button>

          <p className="text-xs text-muted">
            Need help?{' '}

            <Link
              href="/contact"
              className="underline"
            >
              Contact support
            </Link>

            {' '}with your order reference.
          </p>

        </div>
      ) : !ready || loading ? (

        <p
          role="status"
          className="py-20 text-center text-muted"
        >
          Loading course cart…
        </p>

      ) : catalogueError ? (

        <p
          role="alert"
          className="py-20 text-center text-muted"
        >
          Unable to load your cart.
          Please refresh.
        </p>

      ) : ids.length === 0 ? (

        /* EMPTY CART */

        <div className="premium-card max-w-xl mx-auto text-center p-10">

          <i
            className="fas fa-graduation-cap text-4xl text-muted mb-5"
            aria-hidden="true"
          />

          <h2 className="serif text-2xl mb-4">
            Your cart is empty.
          </h2>

          <Link
            href="/courses"
            className="btn-primary !py-3 !px-6"
          >
            Explore courses
          </Link>

        </div>

      ) : (

        /* SHOPPING CART */

        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] gap-6 lg:gap-10 items-start">

          <section className="premium-card divide-y divide-black/10 p-4 sm:p-6">

            {courses.map(course => (

              <div
                key={course.id}
                className="flex items-start gap-4 py-5 first:pt-0 last:pb-0"
              >

                <div className="w-11 h-11 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">

                  <i
                    className="fas fa-graduation-cap"
                    aria-hidden="true"
                  />

                </div>

                <div className="flex-1 min-w-0">

                  <Link
                    href={`/courses/${course.id}`}
                    className="font-semibold hover:text-primary"
                  >
                    {course.title}
                  </Link>

                  {course.instructor && (
                    <p className="text-xs text-muted mt-1">
                      {course.instructor}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      try {
                        removeCourseFromCart(
                          course.id
                        )
                      } catch {
                        setMessage(
                          'Unable to update cart.'
                        )
                      }
                    }}
                    className="text-xs text-muted hover:text-primary mt-3"
                  >
                    <i className="fas fa-trash-can" />

                    {' '}Remove
                  </button>

                </div>

                <span className="text-sm font-semibold text-primary">
                  {coursePrice(course.price)}
                </span>

              </div>
            ))}

            {ids
              .filter(
                id =>
                  !courses.some(
                    course => course.id === id
                  )
              )
              .map(id => (

                <div
                  key={id}
                  className="py-4 flex items-center justify-between gap-3 text-sm text-muted"
                >

                  <p>Course no longer available.</p>

                  <button
                    type="button"
                    className="underline"
                    onClick={() => {
                      try {
                        removeCourseFromCart(id)
                      } catch {
                        setMessage(
                          'Unable to update cart.'
                        )
                      }
                    }}
                  >
                    Remove
                  </button>

                </div>
              ))}

          </section>

          {/* GUEST INFORMATION */}

          <form
            onSubmit={checkout}
            className="premium-card p-5 sm:p-6"
          >

            <h2 className="serif text-2xl mb-5">
              Guest enrolment
            </h2>

            <label
              htmlFor="course-buyer-name"
              className="block text-sm font-medium mb-2"
            >
              Full name
            </label>

            <input
              id="course-buyer-name"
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
              htmlFor="course-buyer-email"
              className="block text-sm font-medium mb-2"
            >
              Email address
            </label>

            <input
              id="course-buyer-email"
              required
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={e =>
                setEmail(e.target.value)
              }
              className="w-full rounded-lg border border-black/10 bg-white px-4 py-3 mb-5 focus:outline-none focus:border-primary text-sm"
            />

            <div className="flex items-center justify-between pt-5 mb-5 border-t border-black/10">

              <span className="text-muted text-sm">
                Total
              </span>

              <span className="text-xl font-semibold">
                {coursePrice(total)}
              </span>

            </div>

            <button
              type="submit"
              disabled={creating || !cartValid}
              className="btn-primary w-full justify-center !py-3.5 text-sm disabled:opacity-50"
            >
              {creating
                ? 'Preparing enrolment…'
                : total === 0
                  ? 'Get courses'
                  : 'Proceed to payment'}

              <i className="fas fa-arrow-right text-xs" />

            </button>

            {message && (
              <p className="text-sm text-muted mt-3" role="status">
                {message}
              </p>
            )}

            <p className="text-xs text-muted mt-4">

              <i
                className="fas fa-lock"
                aria-hidden="true"
              />

              {' '}No account or registration required.

            </p>

          </form>

        </div>

      )}

    </main>
  )
}