'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import ThemeToggle from '@/components/ThemeToggle'

// ======================================================
// NAVIGATION TYPES
// ======================================================

type NavItem = {
  href: string
  label: string
  icon: string
  external?: boolean
  brand?: boolean
}

// ======================================================
// BRAND CONFIGURATION
// ======================================================

const logoUrl =
  'https://res.cloudinary.com/drnrbfltr/image/upload/v1782561824/5b840287-582b-4833-a671-b7701bc87206.png'

// ======================================================
// MARKETPLACE NAVIGATION
// ======================================================

const marketplace: NavItem[] = [
  {
    href: '/providers',
    label: 'Providers',
    icon: 'fa-user-group',
  },
  {
    href: '/become-a-provider',
    label: 'Become a Provider',
    icon: 'fa-user-plus',
  },
  {
    href: '/provider-login',
    label: 'Provider Login',
    icon: 'fa-right-to-bracket',
  },
  {
    href: '/shop',
    label: 'Shop',
    icon: 'fa-bag-shopping',
  },
  {
    href: '/social-growth',
    label: 'Social Growth',
    icon: 'fa-chart-line',
  },
]

// ======================================================
// LEARNING NAVIGATION
// ======================================================

const learning: NavItem[] = [
  { href: '/toolkit', label: 'Campus Toolkit', icon: 'fa-toolbox' },
  {
    href: '/books',
    label: 'Books',
    icon: 'fa-book',
  },
  {
    href: '/courses',
    label: 'Courses',
    icon: 'fa-graduation-cap',
  },
  {
    href: '/resources',
    label: 'Resources',
    icon: 'fa-folder-open',
  },
]

// ======================================================
// INFORMATION & COMMUNITY
// ======================================================

const community: NavItem[] = [
  { href: '/community', label: 'Campus Community', icon: 'fa-people-group' },
  {
    href: '/news',
    label: 'News & Updates',
    icon: 'fa-newspaper',
  },
  {
    href: '/about',
    label: 'About',
    icon: 'fa-circle-info',
  },
  {
    href: '/contact',
    label: 'Contact',
    icon: 'fa-envelope',
  },
  {
    href: 'https://whatsapp.com/channel/0029Vb75uej0wajzyNM1hN2k',
    label: 'WhatsApp Channel',
    icon: 'fa-whatsapp',
    external: true,
    brand: true,
  },
  {
    href: 'https://x.com/findoncampus',
    label: 'FindOneCampus on X',
    icon: 'x',
    external: true,
  },
]

// ======================================================
// ACTIVE ROUTE DETECTION
// ======================================================

function isActive(pathname: string, href: string) {
  if (href === '/') {
    return pathname === '/'
  }

  return (
    pathname === href ||
    pathname.startsWith(href + '/')
  )
}

// ======================================================
// MOBILE NAVBAR
// ======================================================

export default function Navbar() {
  const pathname = usePathname() || '/'

  const [mobileOpen, setMobileOpen] = useState(false)

  const drawerRef =
    useRef<HTMLDialogElement>(null)

  // ====================================================
  // DRAWER CONTROLS
  // ====================================================

  function openDrawer() {
    const drawer = drawerRef.current

    if (!drawer || drawer.open) return

    drawer.showModal()
    setMobileOpen(true)
  }

  function closeDrawer() {
    drawerRef.current?.close()
  }

  // ====================================================
  // CLOSE DRAWER ON ROUTE CHANGE
  // ====================================================

  useEffect(() => {
    drawerRef.current?.close()
  }, [pathname])

  // ====================================================
  // CLOSE DRAWER WHEN SWITCHING TO DESKTOP
  // ====================================================

  useEffect(() => {
    const desktop = window.matchMedia(
      '(min-width: 1024px)'
    )

    function handleResize(event: MediaQueryListEvent) {
      if (event.matches) {
        drawerRef.current?.close()
      }
    }

    desktop.addEventListener(
      'change',
      handleResize
    )

    return () => {
      desktop.removeEventListener(
        'change',
        handleResize
      )
    }
  }, [])

  // ====================================================
  // PREVENT BACKGROUND SCROLL
  // ====================================================

  useEffect(() => {
    if (!mobileOpen) return

    const previousOverflow =
      document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow =
        previousOverflow
    }
  }, [mobileOpen])

  // ====================================================
  // REUSABLE NAVIGATION LINKS
  // ====================================================

  function renderLink(item: NavItem) {
    const active =
      !item.external &&
      isActive(pathname, item.href)

    const className = `
      flex min-h-[44px]
      items-center gap-3

      rounded-lg
      px-3 py-2.5

      text-sm font-medium
      transition-colors

      ${
        active
          ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
          : 'text-[var(--text)] hover:bg-[var(--surface)]'
      }
    `

    const content = (
      <>
        {item.icon === 'x' ? (
          <span
            aria-hidden="true"
            className="
              w-5 shrink-0

              text-center text-base
              text-[var(--secondary)]
            "
          >
            𝕏
          </span>
        ) : (
          <i
            className={`
              ${item.brand ? 'fab' : 'fas'}
              ${item.icon}

              w-5 shrink-0
              text-center text-sm

              ${
                active
                  ? 'text-[var(--primary)]'
                  : 'text-[var(--secondary)]'
              }
            `}
            aria-hidden="true"
          />
        )}

        <span className="min-w-0 flex-1">
          {item.label}
        </span>

        {item.external && (
          <>
            <i
              className="
                fas fa-external-link-alt
                shrink-0 text-[10px]
              "
              aria-hidden="true"
            />

            <span className="sr-only">
              {' '}(opens in a new tab)
            </span>
          </>
        )}
      </>
    )

    if (item.external) {
      return (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={closeDrawer}
          className={className}
        >
          {content}
        </a>
      )
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={closeDrawer}
        aria-current={
          pathname === item.href
            ? 'page'
            : undefined
        }
        className={className}
      >
        {content}
      </Link>
    )
  }

  // ====================================================
  // MOBILE HEADER
  // ====================================================

  return (
    <header
      className="
        fixed inset-x-0 top-0 z-50

        border-b border-[var(--border)]
        bg-white

        lg:hidden
      "
    >
      <div
        className="
          foc-shell

          flex h-[71px]
          items-center justify-between
          gap-2
        "
      >
        {/* ==========================================
            ORIGINAL BRAND LOGO
        ========================================== */}

        <Link
          href="/"
          aria-label="FindOneCampus home"
          onClick={closeDrawer}
          className="
            flex min-w-0
            items-center gap-2
          "
        >
          <img
            src={logoUrl}
            alt=""
            width={36}
            height={36}
            className="
              h-9 w-9 shrink-0
              rounded-full
              object-cover
            "
          />

          <span
            className="
              truncate

              text-[16px]
              font-bold
              tracking-tight

              text-[var(--primary)]

              sm:text-lg
            "
          >
            FindOneCampus
          </span>
        </Link>

        {/* ==========================================
            DAY / NIGHT SWITCH & MENU BUTTON
        ========================================== */}

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation"
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            aria-controls="foc-mobile-nav"
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center

              rounded-[var(--radius-md)]

              border border-[var(--border)]
              bg-[var(--surface)]

              text-[var(--text)]
              transition-colors
            "
          >
            <i
              className="fas fa-bars text-lg"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* ============================================
          MOBILE NAVIGATION SIDEBAR
      ============================================ */}

      <dialog
        id="foc-mobile-nav"
        ref={drawerRef}
        aria-labelledby="foc-mobile-menu-title"
        onClose={() => setMobileOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget) {
            closeDrawer()
          }
        }}
        className="
          fixed inset-y-0 left-auto right-0

          m-0

          h-[100dvh]
          max-h-none

          w-full
          max-w-[380px]

          overflow-hidden
          border-0

          bg-white
          p-0

          text-[var(--text)]

          shadow-[var(--shadow-lg)]
          backdrop:bg-black/40
        "
      >
        <div className="flex h-full min-h-0 flex-col">

          {/* ========================================
              SIDEBAR HEADER
          ======================================== */}

          <div
            className="
              flex shrink-0
              items-center justify-between
              gap-3

              border-b border-[var(--border)]

              px-5 py-4
            "
          >
            <Link
              href="/"
              onClick={closeDrawer}
              className="
                flex min-w-0
                items-center gap-2.5
              "
            >
              <img
                src={logoUrl}
                alt=""
                width={32}
                height={32}
                className="
                  h-8 w-8 shrink-0
                  rounded-full
                  object-cover
                "
              />

              <h2
                id="foc-mobile-menu-title"
                className="
                  truncate

                  text-base
                  font-semibold

                  text-[var(--text)]
                "
              >
                FindOneCampus
              </h2>
            </Link>

            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close navigation"
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center

                rounded-lg

                border border-[var(--border)]

                text-[var(--text)]
                hover:bg-[var(--surface)]
              "
            >
              <i
                className="fas fa-xmark text-xl"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* ========================================
              SCROLLABLE NAVIGATION
          ======================================== */}

          <nav
            aria-label="Mobile navigation"
            className="
              min-h-0 flex-1

              overflow-y-auto
              overscroll-contain

              px-4 py-4
            "
          >
            {/* Home */}

            {renderLink({
              href: '/',
              label: 'Home',
              icon: 'fa-house',
            })}

            {/* Marketplace & Growth */}

            <section className="mt-4">
              <h3
                className="
                  mb-1 px-3

                  text-xs
                  font-semibold

                  text-[var(--secondary)]
                "
              >
                Marketplace &amp; Growth
              </h3>

              {marketplace.map(item =>
                renderLink(item)
              )}
            </section>

            {/* Learning */}

            <section
              className="
                mt-4

                border-t border-[var(--border)]

                pt-4
              "
            >
              <h3
                className="
                  mb-1 px-3

                  text-xs
                  font-semibold

                  text-[var(--secondary)]
                "
              >
                Learning
              </h3>

              {learning.map(item =>
                renderLink(item)
              )}
            </section>

            {/* Information & Community */}

            <section
              className="
                mt-4

                border-t border-[var(--border)]

                pt-4
              "
            >
              <h3
                className="
                  mb-1 px-3

                  text-xs
                  font-semibold

                  text-[var(--secondary)]
                "
              >
                Information &amp; Community
              </h3>

              {community.map(item =>
                renderLink(item)
              )}
            </section>
          </nav>

          {/* ========================================
              SIDEBAR BRAND SIGNATURE

              No registration or login buttons.
          ======================================== */}

          <div
            className="
              shrink-0

              border-t border-[var(--border)]

              bg-white

              px-5 pt-5
              pb-[max(1.25rem,env(safe-area-inset-bottom))]

              text-center
            "
          >
            <span
              className="
                serif-italic

                block
                text-[34px]
                leading-none

                tracking-tight

                text-[var(--primary)]
              "
            >
              FindOneCampus
            </span>
          </div>
        </div>
      </dialog>
    </header>
  )
}