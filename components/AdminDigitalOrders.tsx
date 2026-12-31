'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { adminRequest } from '@/lib/admin-client'

interface Order {
  reference: string
  buyer_name: string
  buyer_email: string
  total: number
  currency: string
  status: string
  items: {
    id?: string
    title?: string
    price?: number
  }[]
  flutterwave_transaction_id: string | null
  created_at: string
  paid_at: string | null
}

interface OrdersResponse {
  orders: Order[]
  total: number
  page: number
  pageSize: number
}

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: currency || 'NGN',
  }).format(Number(value || 0))
}

function formatDate(date: string | null) {
  if (!date) return '—'

  return new Date(date).toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  })
}

export default function AdminDigitalOrders({
  type,
}: {
  type: 'books' | 'courses'
}) {
  const books = type === 'books'

  const [orders, setOrders] = useState<Order[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(30)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [refresh, setRefresh] = useState(0)
  const [copied, setCopied] = useState('')

  useEffect(() => {
    let active = true

    setLoading(true)
    setError('')
    setExpanded(null)

    adminRequest<OrdersResponse>(type, page)
      .then((data) => {
        if (!active) return

        setOrders(data.orders)
        setTotal(data.total)
        setPageSize(data.pageSize)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [type, page, refresh])

  const filteredOrders = orders.filter((order) => {
    const query = search.trim().toLowerCase()

    const matchesSearch = [
      order.reference,
      order.buyer_email,
      order.buyer_name,
      ...(order.items || []).map((item) => item.title || ''),
    ].some((value) =>
      String(value || '').toLowerCase().includes(query)
    )

    const matchesStatus =
      filter === 'all' || order.status === filter

    return matchesSearch && matchesStatus
  })

  const pages = Math.max(1, Math.ceil(total / pageSize))

  async function copyReference(reference: string) {
    try {
      await navigator.clipboard.writeText(reference)
      setCopied(reference)
    } catch {
      setError('Unable to copy reference.')
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-32">

      <Link
        href="/dashboard/admin"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary mb-6"
      >
        <i className="fas fa-arrow-left text-xs" />
        Admin Dashboard
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-5 mb-8">

        <div>
          <h1 className="serif text-4xl sm:text-6xl mb-2">
            {books ? 'Book' : 'Course'}{' '}
            <span className="gradient-text serif-italic">
              Orders.
            </span>
          </h1>

          <p className="text-sm text-muted">
            {books
              ? 'Manage and review customer book purchases.'
              : 'Manage and review course purchases.'}
          </p>
        </div>

        <button
          onClick={() => setRefresh((prev) => prev + 1)}
          disabled={loading}
          className="btn-secondary !py-2.5 !px-4 text-sm disabled:opacity-50"
        >
          <i className={`fas fa-rotate-right ${loading ? 'fa-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="premium-card p-5 mb-6 flex items-center justify-between">

        <div>
          <p className="text-sm text-muted mb-1">
            Total Orders
          </p>

          <p className="serif text-4xl">
            {total}
          </p>
        </div>

        <i className={`fas ${books ? 'fa-book' : 'fa-graduation-cap'} text-3xl text-primary`} />

      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-2">

        <input
          type="search"
          aria-label="Search current order page"
          placeholder="Search name, email, reference..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-input flex-1"
        />

        <select
          aria-label="Filter orders by status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="form-input sm:!w-44"
        >
          <option value="all">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
        </select>

      </div>

      <p className="text-xs text-muted mb-6">
        Search and filters apply to the current page.
      </p>

      {error && (
        <div
          role="alert"
          className="p-4 mb-5 border border-red-500/20 bg-red-500/10 rounded-xl text-sm text-red-500"
        >
          {error}
        </div>
      )}

      {loading ? (

        <div className="py-20 text-center text-muted text-sm">
          <i className="fas fa-spinner fa-spin mr-2" />
          Loading orders...
        </div>

      ) : filteredOrders.length === 0 ? (

        <div className="premium-card p-12 text-center">
          <i className="fas fa-receipt text-3xl text-muted mb-4" />

          <p className="text-sm text-muted">
            No matching orders found.
          </p>
        </div>

      ) : (

        <div className="space-y-3">

          {filteredOrders.map((order) => {
            const open = expanded === order.reference

            return (
              <article
                key={order.reference}
                className="premium-card overflow-hidden"
              >

                <button
                  type="button"
                  onClick={() =>
                    setExpanded(open ? null : order.reference)
                  }
                  aria-expanded={open}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left"
                >

                  <div className="min-w-0">
                    <h2 className="font-semibold text-sm sm:text-base truncate">
                      {order.buyer_name}
                    </h2>

                    <p className="text-xs text-muted truncate mt-1">
                      {order.buyer_email}
                    </p>

                    <p className="text-[11px] text-muted mt-2">
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <div className="text-right shrink-0">

                    <p className="font-semibold text-sm sm:text-lg">
                      {formatMoney(order.total, order.currency)}
                    </p>

                    <span
                      className={`inline-block mt-2 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase ${
                        order.status === 'paid'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-amber-500/10 text-amber-500'
                      }`}
                    >
                      {order.status}
                    </span>

                    <i
                      className={`fas fa-chevron-down text-xs text-muted ml-3 transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />

                  </div>
                </button>

                {open && (
                  <div className="border-t border-[var(--border)] p-4 sm:p-6 space-y-5">

                    <div className="grid sm:grid-cols-2 gap-4">

                      <div>
                        <p className="text-xs text-muted mb-1">
                          Order Reference
                        </p>

                        <p className="text-sm font-medium break-all">
                          {order.reference}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted mb-1">
                          Payment Date
                        </p>

                        <p className="text-sm">
                          {formatDate(order.paid_at)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted mb-1">
                          Flutterwave Transaction ID
                        </p>

                        <p className="text-sm break-all">
                          {order.flutterwave_transaction_id || '—'}
                        </p>
                      </div>

                    </div>

                    <div className="rounded-xl bg-paper p-4">

                      <p className="text-sm font-semibold mb-3">
                        {books ? 'Books purchased' : 'Courses purchased'}
                      </p>

                      <div className="space-y-3">

                        {(order.items || []).map((item, index) => (
                          <div
                            key={`${item.id || 'item'}-${index}`}
                            className="flex items-center justify-between gap-3 text-sm"
                          >

                            <span className="break-words">
                              {item.title || item.id || 'Order item'}
                            </span>

                            {item.price !== undefined && (
                              <span className="text-muted shrink-0">
                                {formatMoney(item.price, order.currency)}
                              </span>
                            )}

                          </div>
                        ))}

                      </div>
                    </div>

                    <button
                      onClick={() => copyReference(order.reference)}
                      className="btn-secondary !py-2 !px-4 text-xs"
                    >
                      <i className="fas fa-copy" />

                      {copied === order.reference
                        ? 'Copied'
                        : 'Copy Reference'}
                    </button>

                  </div>
                )}

              </article>
            )
          })}

        </div>
      )}

      {/* Pagination */}

      {pages > 1 && (
        <div className="flex items-center justify-between gap-3 mt-8">

          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            className="btn-secondary !px-4 !py-2 text-xs disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-xs text-muted">
            Page {page} of {pages}
          </span>

          <button
            disabled={page >= pages || loading}
            onClick={() => setPage((prev) => prev + 1)}
            className="btn-secondary !px-4 !py-2 text-xs disabled:opacity-40"
          >
            Next
          </button>

        </div>
      )}

    </main>
  )
}