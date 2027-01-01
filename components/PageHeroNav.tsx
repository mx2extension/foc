'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createPortal } from 'react-dom'
import ThemeToggle from '@/components/ThemeToggle'

interface NavItem {
  href: string
  label: string
  icon: string
  bg: string
  external?: boolean
  buzz?: boolean
  buzzGlow?: boolean
}

// =====================================================
// CAMPUS NAVIGATION
// =====================================================

const navItems: NavItem[] = [
  { href: "/saved", label: "Saved items", icon: "fa-bookmark", bg: "bg-slate-700 text-white" },
  {
    href: '/',
    label: 'Home',
    icon: 'fa-house',
    bg: 'bg-slate-800 text-white',
  },
  {
    href: '/providers',
    label: 'Providers',
    icon: 'fa-user',
    bg: 'bg-red-600 text-white',
  },
  {
    href: '/toolkit',
    label: 'Campus Toolkit',
    icon: 'fa-toolbox',
    bg: 'bg-red-700 text-white',
  },
  {
    href: '/resources',
    label: 'Resources',
    icon: 'fa-folder-open',
    bg: 'bg-slate-700 text-white',
  },
  {
    href: '/books',
    label: 'Books',
    icon: 'fa-book',
    bg: 'bg-amber-600 text-white',
  },
  {
    href: '/courses',
    label: 'Courses',
    icon: 'fa-graduation-cap',
    bg: 'bg-emerald-600 text-white',
  },
  {
    href: '/shop',
    label: 'Shop',
    icon: 'fa-bag-shopping',
    bg: 'bg-orange-600 text-white',
    buzz: true,
  },
  { href: '/community', label: 'Campus Community', icon: 'fa-people-group', bg: 'bg-teal-700 text-white' },
  {
    href: '/news',
    label: 'News & Updates',
    icon: 'fa-newspaper',
    bg: 'bg-teal-600 text-white',
  },
  {
    href: '/social-growth',
    label: 'Social Growth',
    icon: 'fa-rocket',
    bg: 'bg-gradient-to-r from-[#D4A017] to-[#C1121F] text-white',
    buzzGlow: true,
  },
  {
    href: 'https://whatsapp.com/channel/0029Vb75uej0wajzyNM1hN2k',
    label: 'WhatsApp Channel',
    icon: 'fa-whatsapp',
    bg: 'bg-green-600 text-white',
    external: true,
    buzz: true,
  },
  {
    href: '/about',
    label: 'About',
    icon: 'fa-circle-info',
    bg: 'bg-purple-600 text-white',
  },
  {
    href: '/contact',
    label: 'Contact',
    icon: 'fa-envelope',
    bg: 'bg-zinc-900 text-white',
  },
  {
    href: '/become-a-provider',
    label: 'Become a Provider',
    icon: 'fa-user-plus',
    bg: 'bg-indigo-600 text-white',
  },
  {
    href: '/provider-login',
    label: 'Provider Login',
    icon: 'fa-right-to-bracket',
    bg: 'bg-rose-600 text-white',
  },
]

// =====================================================
// NAVIGATION ICON
// =====================================================

function NavigationIcon({
  item,
  compact = false,
  onSelect,
}: {
  item: NavItem
  compact?: boolean
  onSelect?: () => void
}) {
  const pathname = usePathname()

  const isActive =
    !item.external &&
    (
      item.href === '/'
        ? pathname === '/'
        : pathname === item.href ||
          pathname.startsWith(`${item.href}/`)
    )

  const icon = (
    <span
      className={`
        inline-flex shrink-0
        items-center justify-center
        rounded-xl shadow-md ring-1 ring-white/10
        ${item.bg}
        ${
          compact
            ? 'w-10 h-10 text-sm'
            : 'w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 text-sm lg:text-base'
        }
        transition-transform
        hover:scale-105 active:scale-95
      `}
    >
      <i
        className={`
          ${item.external ? 'fab' : 'fas'}
          ${item.icon}
        `}
        aria-hidden="true"
      />
    </span>
  )

  const content = compact ? (
    <>
      {icon}

      <span className="text-[11px] leading-tight font-medium text-center break-words">
        {item.label}
      </span>
    </>
  ) : icon

  const className = compact
    ? `
      flex min-w-0 flex-col
      items-center gap-2
      px-1 py-2 rounded-xl
      transition-colors
      focus-visible:outline
      focus-visible:outline-2
      focus-visible:outline-primary
      ${
        isActive
          ? 'bg-primary/10'
          : 'hover:bg-primary/10 focus-visible:bg-primary/10'
      }
    `
    : `
      inline-flex rounded-xl
      focus-visible:outline
      focus-visible:outline-2
      focus-visible:outline-offset-2
      focus-visible:outline-primary
    `

  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onSelect}
        className={className}
        aria-label={item.label}
        title={compact ? undefined : item.label}
      >
        {content}
      </a>
    )
  }

  return (
    <Link
      href={item.href}
      onClick={onSelect}
      className={className}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      title={compact ? undefined : item.label}
    >
      {content}
    </Link>
  )
}

// =====================================================
// MAIN PAGE HERO NAVIGATION
// =====================================================

export default function PageHeroNav() {
  const pathname = usePathname()

  const isHome = pathname === '/'

  const isEditorial =
    pathname.startsWith('/toolkit') ||
    pathname.startsWith('/resources')

  const [floating, setFloating] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const widgetRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // ===================================================
  // FLOATING WIDGET VISIBILITY
  // ===================================================

  useEffect(() => {
    function handleScroll() {
      const threshold = isHome
        ? Math.max(240, window.innerHeight * 0.75)
        : 120

      const shouldFloat =
        isEditorial || window.scrollY > threshold

      setFloating(shouldFloat)

      if (!shouldFloat) {
        setMenuOpen(false)
      }
    }

    setMenuOpen(false)
    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    })

    window.addEventListener('resize', handleScroll)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [pathname, isHome, isEditorial])

  // ===================================================
  // CLOSE POPUP
  // ===================================================

  function closeMenu() {
    setMenuOpen(false)
    triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!menuOpen || !floating) return

    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !widgetRef.current?.contains(event.target)
      ) {
        setMenuOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener(
      'pointerdown',
      handleOutside
    )

    document.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutside
      )

      document.removeEventListener(
        'keydown',
        handleEscape
      )
    }
  }, [menuOpen, floating])

  if(pathname.startsWith("/dashboard/admin")||pathname==="/admin-login")return null;
  return (
    <>
      <style jsx global>{`
        @keyframes foc-nav-buzz {
          0%, 100% {
            transform: rotate(0deg) scale(1);
          }

          15% {
            transform: rotate(-14deg) scale(1.08);
          }

          30% {
            transform: rotate(14deg) scale(1.08);
          }

          45% {
            transform: rotate(-10deg) scale(1.05);
          }

          60% {
            transform: rotate(10deg) scale(1.05);
          }

          75% {
            transform: rotate(-5deg) scale(1.02);
          }
        }

        @keyframes foc-nav-buzz-glow {
          0%, 100% {
            transform: rotate(0deg) scale(1);
            box-shadow: 0 0 5px rgba(212, 160, 23, 0.4);
          }

          15% {
            transform: rotate(-14deg) scale(1.08);
            box-shadow: 0 0 12px 2px rgba(193, 18, 31, 0.5);
          }

          30% {
            transform: rotate(14deg) scale(1.08);
            box-shadow: 0 0 15px 3px rgba(193, 18, 31, 0.6);
          }

          45% {
            transform: rotate(-10deg) scale(1.05);
            box-shadow: 0 0 12px 2px rgba(193, 18, 31, 0.5);
          }

          60% {
            transform: rotate(10deg) scale(1.05);
            box-shadow: 0 0 15px 3px rgba(193, 18, 31, 0.6);
          }

          75% {
            transform: rotate(-5deg) scale(1.02);
            box-shadow: 0 0 8px 1px rgba(212, 160, 23, 0.5);
          }
        }

        @keyframes foc-nav-appear {
          from {
            opacity: 0;
            transform: scale(0.78);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .foc-nav-buzz {
          animation: foc-nav-buzz 1.8s ease-in-out infinite;
        }

        .foc-nav-buzz-glow {
          animation: foc-nav-buzz-glow 1.8s ease-in-out infinite;
        }

        .foc-nav-appear {
          animation: foc-nav-appear 180ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .foc-nav-buzz,
          .foc-nav-buzz-glow,
          .foc-nav-appear {
            animation: none;
          }
        }
      `}</style>

      {/* ==============================================
          STATIC NAVIGATION GRID
      ============================================== */}

      {!isHome && !isEditorial && (
        <nav
          aria-label="Campus quick navigation"
          aria-hidden={floating}
          className={`
            grid grid-cols-7 gap-1 p-2
            z-50 pointer-events-auto
            bg-white/80 backdrop-blur-md
            rounded-2xl shadow-md
            border border-black/5
            mx-4 mt-14

            lg:mx-0 lg:mt-0
            lg:absolute lg:right-6 lg:top-20
            lg:grid-cols-4 lg:grid-rows-4
            lg:gap-2.5
            lg:bg-transparent
            lg:backdrop-blur-none
            lg:p-0
            lg:border-none
            lg:shadow-none

            ${
              floating
                ? 'invisible opacity-0'
                : 'visible opacity-100'
            }
          `}
        >
          {navItems.map((item) => (
            <div
              key={item.href}
              className="
                relative group
                flex items-center
                justify-center lg:justify-end
              "
            >
              <span
                className="
                  hidden lg:block
                  absolute right-14 z-50
                  px-3 py-1
                  bg-black/90 text-white
                  text-xs font-medium rounded-lg
                  opacity-0
                  group-hover:opacity-100
                  group-focus-within:opacity-100
                  transition-opacity
                  pointer-events-none
                  whitespace-nowrap shadow-lg
                "
              >
                {item.label}
              </span>

              <NavigationIcon item={item} />
            </div>
          ))}
        </nav>
      )}

      {/* ==============================================
          FLOATING NAVIGATION WIDGET
      ============================================== */}

      {floating &&
        createPortal(
          <div
            ref={widgetRef}
            className={`
              fixed right-3 sm:right-5
              z-[1000]
              ${
                isEditorial
                  ? 'top-[190px] lg:top-[90px]'
                  : 'top-1/2 -translate-y-1/2'
              }
            `}
          >
            <button
              ref={triggerRef}
              type="button"
              onClick={() =>
                setMenuOpen((previous) => !previous)
              }
              aria-label={
                menuOpen
                  ? 'Close campus navigation'
                  : 'Open campus navigation'
              }
              aria-expanded={menuOpen}
              aria-controls="foc-floating-navigation"
              title={
                menuOpen ? 'Close menu' : 'Campus menu'
              }
              className="
                foc-nav-appear
                w-11 h-11 sm:w-12 sm:h-12
                rounded-2xl
                bg-gradient-to-br
                from-[#C1121F] to-[#8A0A14]
                text-white
                flex items-center justify-center
                shadow-xl ring-1 ring-white/20
                hover:brightness-110
                active:scale-95
                transition
                focus-visible:outline
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-primary
              "
            >
              <i
                className={`
                  fas ${
                    menuOpen ? 'fa-times' : 'fa-grip'
                  } text-lg
                `}
                aria-hidden="true"
              />
            </button>

            {/* ========================================
                EXPANDED NAVIGATION POPUP
            ======================================== */}

            {menuOpen && (
              <div
                id="foc-floating-navigation"
                className={`
                  absolute right-full mr-2
                  ${
                    isEditorial
                      ? 'top-0'
                      : 'top-1/2 -translate-y-1/2'
                  }
                `}
                style={{
                  width:
                    'min(288px, calc(100vw - 80px))',
                }}
              >
                <nav
                  aria-label="Expanded campus navigation"
                  className="
                    foc-nav-appear
                    bg-white text-ink
                    rounded-2xl
                    border border-[var(--border)]
                    shadow-2xl
                    p-3
                    overflow-y-auto
                    overscroll-contain
                  "
                  style={{
                    maxHeight: isEditorial
                      ? 'min(65vh, calc(100dvh - 210px))'
                      : '75vh',
                  }}
                >
                  {/* ================================
                      STICKY POPUP HEADER
                  ================================ */}

                  <div
                    className="
                      sticky top-0 z-20
                      flex items-center
                      justify-between gap-2
                      -mx-3 -mt-3
                      px-4 pt-3 pb-3 mb-2
                      bg-white
                      border-b border-[var(--border)]
                    "
                  >
                    <span
                      className="
                        text-sm font-semibold
                        text-ink min-w-0
                      "
                    >
                      Explore campus
                    </span>

                    <div
                      className="
                        flex items-center
                        gap-1.5 shrink-0
                      "
                    >
                      {/* DAY / NIGHT TOGGLE */}

                      <ThemeToggle />

                      {/* CLOSE POPUP */}

                      <button
                        type="button"
                        onClick={closeMenu}
                        aria-label="Close navigation"
                        title="Close navigation"
                        className="
                          w-8 h-8 shrink-0
                          rounded-full
                          hover:bg-primary/10
                          flex items-center
                          justify-center
                          text-ink text-sm
                          transition
                          focus-visible:outline
                          focus-visible:outline-2
                          focus-visible:outline-primary
                        "
                      >
                        <i
                          className="fas fa-times"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  {/* ================================
                      NAVIGATION ICON GRID
                  ================================ */}

                  <div className="grid grid-cols-3 gap-1">
                    {navItems.map((item) => (
                      <NavigationIcon
                        key={item.href}
                        item={item}
                        compact
                        onSelect={() => setMenuOpen(false)}
                      />
                    ))}
                  </div>
                </nav>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  )
}