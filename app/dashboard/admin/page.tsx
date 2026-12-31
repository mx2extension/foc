'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

import {
  adminRequest,
  adminLogout,
} from '@/lib/admin-client'

type Group = 'all' | 'people' | 'content' | 'shop'

const ADMIN_SECTIONS = [
  {
    title: 'Manage Providers',
    desc: 'Approve, edit and feature service providers.',
    href: '/dashboard/admin/providers',
    icon: 'fa-users',
    group: 'people',
  },
  {
    title: 'Verifications',
    desc: 'Review paid verification requests.',
    href: '/dashboard/admin/verifications',
    icon: 'fa-user-check',
    group: 'people',
  },
  {
    title: 'Messages',
    desc: 'View contact form submissions.',
    href: '/dashboard/admin/messages',
    icon: 'fa-inbox',
    group: 'people',
  },
  {
    title: 'Newsletter',
    desc: 'Manage email subscribers.',
    href: '/dashboard/admin/newsletter',
    icon: 'fa-envelope-open-text',
    group: 'people',
  },
  {
    title: 'Manage Books',
    desc: 'Publish and manage bookstore titles.',
    href: '/dashboard/admin/books',
    icon: 'fa-book',
    group: 'content',
  },
  {
    title: 'Manage Courses',
    desc: 'Manage courses, materials and pricing.',
    href: '/dashboard/admin/courses',
    icon: 'fa-graduation-cap',
    group: 'content',
  },
  {
    title: 'Pro Books Library',
    desc: 'Manage PDFs for Pro members.',
    href: '/dashboard/admin/pro-books',
    icon: 'fa-book-bookmark',
    group: 'content',
  },
  {
    title: 'Manage Resources',
    desc: 'Manage downloadable resources.',
    href: '/dashboard/admin/resources',
    icon: 'fa-toolbox',
    group: 'content',
  },
  {
    title: 'News & Updates',
    desc: 'Publish articles and campus updates.',
    href: '/dashboard/admin/news',
    icon: 'fa-newspaper',
    group: 'content',
  },
  {
    title: 'Manage Downloads',
    desc: 'Manage book download links.',
    href: '/dashboard/admin/downloads',
    icon: 'fa-download',
    group: 'content',
  },
  {
    title: 'Podcasts',
    desc: 'Publish and manage campus podcasts.',
    href: '/dashboard/admin/podcasts',
    icon: 'fa-podcast',
    group: 'content',
  },
  {
    title: 'View Payments',
    desc: 'Review existing payment records.',
    href: '/dashboard/admin/payments',
    icon: 'fa-credit-card',
    group: 'shop',
  },
  {
    title: 'Book Orders',
    desc: 'Review customer purchases and book orders.',
    href: '/dashboard/admin/book-orders',
    icon: 'fa-book-open',
    group: 'shop',
  },
  {
    title: 'Course Orders',
    desc: 'Review course purchases and enrolments.',
    href: '/dashboard/admin/course-orders',
    icon: 'fa-graduation-cap',
    group: 'shop',
  },
  {
    title: 'Our Products',
    desc: 'Manage shop inventory.',
    href: '/dashboard/admin/foc-products',
    icon: 'fa-bag-shopping',
    group: 'shop',
  },
  {
    title: 'Shop Orders',
    desc: 'Manage orders and deliveries.',
    href: '/dashboard/admin/shop-orders',
    icon: 'fa-truck-fast',
    group: 'shop',
  },
  {
    title: 'Shop Adverts',
    desc: 'Manage advertisements and banners.',
    href: '/dashboard/admin/shop-ads',
    icon: 'fa-rectangle-ad',
    group: 'shop',
  },
  {
    title: 'SMM Orders',
    desc: 'Manage social media growth orders.',
    href: '/dashboard/admin/smm-orders',
    icon: 'fa-rocket',
    group: 'shop',
  },
]

interface Stats {
  activeProviders: number
  pendingProviders: number
  pendingVerifications: number
  legacyRevenue: number
  bookRevenue: number
  courseRevenue: number
  bookOrders: number
  courseOrders: number
}

const tabs: { id: Group; label: string }[] = [
  { id: 'all', label: 'All Modules' },
  { id: 'people', label: 'People & Inbox' },
  { id: 'content', label: 'Content & Library' },
  { id: 'shop', label: 'Sales & Payments' },
]

function money(value: number) {
  return `₦${Number(value || 0).toLocaleString('en-NG')}`
}

export default function AdminDashboard() {
  const router = useRouter()

  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [activeTab, setActiveTab] = useState<Group>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    let active = true

    adminRequest<{ stats: Stats }>('overview')
      .then((data) => {
        if (active) setStats(data.stats)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleLogout() {
    setLoggingOut(true)

    try {
      await adminLogout()
      router.replace('/admin-login')
    } catch {
      setError('Unable to log out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  const filteredSections = ADMIN_SECTIONS.filter((item) => {
    const matchesTab =
      activeTab === 'all' || item.group === activeTab

    const query = searchQuery.toLowerCase().trim()

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query)

    return matchesTab && matchesSearch
  })

  const digitalRevenue =
    Number(stats?.bookRevenue || 0) +
    Number(stats?.courseRevenue || 0)

  return (
    <main className="max-w-7xl mx-auto pt-20 pb-28 sm:py-32 px-4 sm:px-6 lg:px-10">

      {/* Dashboard toolbar */}

      <div
        className="sticky top-16 sm:top-20 z-20 mb-8 rounded-2xl border p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 backdrop-blur-xl"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />

          <span className="font-semibold text-sm text-ink">
            Admin Control Center
          </span>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="text-xs font-medium text-red-500 flex items-center gap-2 sm:order-3 disabled:opacity-50"
        >
          <i className="fas fa-right-from-bracket" />
          {loggingOut ? 'Signing out...' : 'Log out'}
        </button>

        <div className="relative w-full sm:w-72">
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-muted text-xs" />

          <input
            type="search"
            aria-label="Search admin modules"
            placeholder="Find an admin tool..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input !py-2 !pl-9 text-sm"
          />
        </div>
      </div>

      {/* Title */}

      <header className="mb-8">
        <h1 className="serif text-4xl sm:text-6xl mb-2">
          Ecosystem{' '}
          <span className="serif-italic gradient-text">
            Overview.
          </span>
        </h1>

        <p className="text-sm text-muted">
          Manage and monitor the FindOneCampus platform.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-500 text-sm"
        >
          {error}
        </div>
      )}

      {/* Overview statistics */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-5">

        {[
          {
            label: 'Active Providers',
            value: stats?.activeProviders,
            color: 'text-ink',
          },
          {
            label: 'Pending Approvals',
            value: stats?.pendingProviders,
            color: 'text-accent',
          },
          {
            label: 'Verifications',
            value: stats?.pendingVerifications,
            color: 'text-primary',
          },
          {
            label: 'Digital Sales',
            value: stats ? money(digitalRevenue) : undefined,
            color: 'text-emerald-500',
          },
        ].map((item) => (
          <div key={item.label} className="premium-card p-4 sm:p-6">
            <p className="text-xs text-muted mb-2">
              {item.label}
            </p>

            <div className={`serif text-2xl sm:text-4xl break-words ${item.color}`}>
              {item.value ?? '—'}
            </div>
          </div>
        ))}
      </div>

      {/* Sales overview */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 mb-10">

        <Link
          href="/dashboard/admin/book-orders"
          className="premium-card p-5 flex items-center justify-between gap-2 hover:border-primary/40 transition"
        >
          <div>
            <p className="text-xs text-muted mb-2">
              Book Sales
            </p>

            <p className="serif text-2xl">
              {stats ? money(stats.bookRevenue) : '—'}
            </p>

            <p className="text-xs text-muted mt-1">
              {stats?.bookOrders ?? '—'} paid orders
            </p>
          </div>

          <i className="fas fa-book text-primary text-xl" />
        </Link>

        <Link
          href="/dashboard/admin/course-orders"
          className="premium-card p-5 flex items-center justify-between gap-2 hover:border-primary/40 transition"
        >
          <div>
            <p className="text-xs text-muted mb-2">
              Course Sales
            </p>

            <p className="serif text-2xl">
              {stats ? money(stats.courseRevenue) : '—'}
            </p>

            <p className="text-xs text-muted mt-1">
              {stats?.courseOrders ?? '—'} paid orders
            </p>
          </div>

          <i className="fas fa-graduation-cap text-primary text-xl" />
        </Link>

        <Link
          href="/dashboard/admin/payments"
          className="premium-card p-5 flex items-center justify-between gap-2 hover:border-primary/40 transition"
        >
          <div>
            <p className="text-xs text-muted mb-2">
              Existing Payment Records
            </p>

            <p className="serif text-2xl">
              {stats ? Number(stats.legacyRevenue).toLocaleString() : '—'}
            </p>

            <p className="text-xs text-muted mt-1">
              Separate from digital orders
            </p>
          </div>

          <i className="fas fa-wallet text-primary text-xl" />
        </Link>

      </div>

      {/* Category tabs */}

      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl whitespace-nowrap text-xs sm:text-sm font-medium transition ${
              activeTab === tab.id
                ? 'bg-primary text-white'
                : 'bg-paper text-muted border border-[var(--border)]'
            }`}
          >
            {tab.label}

            {tab.id === 'all' && (
              <span className="ml-1">
                ({ADMIN_SECTIONS.length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Admin modules */}

      {filteredSections.length === 0 ? (
        <div className="premium-card py-16 text-center text-sm text-muted">
          No modules match your search.
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">

          {filteredSections.map((item) => (
            <Link
              href={item.href}
              key={item.href}
              className="premium-card p-4 sm:p-7 flex flex-col justify-between group hover:border-primary/30 transition"
            >
              <div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <i className={`fas ${item.icon} text-primary sm:text-xl`} />
                </div>

                <h2 className="serif text-lg sm:text-2xl mb-1 group-hover:text-primary transition">
                  {item.title}
                </h2>

                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-muted">
                <span>Open module</span>

                <i className="fas fa-arrow-right group-hover:translate-x-1 transition" />
              </div>
            </Link>
          ))}

        </div>
      )}

    </main>
  )
}