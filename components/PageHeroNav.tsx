'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createPortal } from 'react-dom'

interface NavItem {
  href: string
  label: string
  icon: string
  bg: string
  external?: boolean
  buzz?: boolean
  buzzGlow?: boolean
}

// Keep the same twelve coloured shortcuts used by the existing page navigation.
const navItems: NavItem[] = [
  { href: '/', label: 'Home', icon: 'fa-house', bg: 'bg-slate-800 text-white' },
  { href: '/providers', label: 'Providers', icon: 'fa-user', bg: 'bg-red-600 text-white' },
  { href: '/toolkit', label: 'Campus Toolkit', icon: 'fa-toolbox', bg: 'bg-red-700 text-white' },
  { href: '/resources', label: 'Resources', icon: 'fa-folder-open', bg: 'bg-slate-700 text-white' },
  { href: '/books', label: 'Books', icon: 'fa-book', bg: 'bg-amber-600 text-white' },
  { href: '/courses', label: 'Courses', icon: 'fa-graduation-cap', bg: 'bg-emerald-600 text-white' },
  { href: '/shop', label: 'Shop', icon: 'fa-bag-shopping', bg: 'bg-orange-600 text-white', buzz: true },
  { href: '/news', label: 'News & Updates', icon: 'fa-newspaper', bg: 'bg-teal-600 text-white' },
  { href: '/social-growth', label: 'Social Growth', icon: 'fa-rocket', bg: 'bg-gradient-to-r from-[#D4A017] to-[#C1121F] text-white', buzzGlow: true },
  { href: 'https://whatsapp.com/channel/0029Vb75uej0wajzyNM1hN2k', label: 'WhatsApp Channel', icon: 'fa-whatsapp', bg: 'bg-green-600 text-white', external: true, buzz: true },
  { href: '/about', label: 'About', icon: 'fa-circle-info', bg: 'bg-purple-600 text-white' },
  { href: '/contact', label: 'Contact', icon: 'fa-envelope', bg: 'bg-zinc-900 text-white' },
  { href: '/become-a-provider', label: 'Become a Provider', icon: 'fa-user-plus', bg: 'bg-indigo-600 text-white' },
  { href: '/provider-login', label: 'Provider Login', icon: 'fa-right-to-bracket', bg: 'bg-rose-600 text-white' },
]

function NavigationIcon({
  item,
  compact = false,
  onSelect,
}: {
  item: NavItem
  compact?: boolean
  onSelect?: () => void
}) {
  const animation = ''

  const icon = (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-xl shadow-md ring-1 ring-white/10 ${item.bg} ${compact ? 'w-10 h-10 text-sm' : 'w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 text-sm lg:text-base'} ${animation || 'transition-transform hover:scale-105 active:scale-95'}`}>
      <i className={`${item.external ? 'fab' : 'fas'} ${item.icon}`} aria-hidden="true" />
    </span>
  )

  const content = compact ? (
    <>
      {icon}
      <span className="text-[11px] leading-tight font-medium text-center break-words">{item.label}</span>
    </>
  ) : icon

  const className = compact
    ? 'flex min-w-0 flex-col items-center gap-2 px-1 py-2 rounded-xl hover:bg-primary/10 focus-visible:bg-primary/10 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
    : 'inline-flex rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer"
        onClick={onSelect} className={className} aria-label={item.label} title={compact ? undefined : item.label}>
        {content}
      </a>
    )
  }

  return (
    <Link href={item.href} onClick={onSelect} className={className}
      aria-label={item.label} title={compact ? undefined : item.label}>
      {content}
    </Link>
  )
}

export default function PageHeroNav() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const isEditorial = pathname.startsWith('/toolkit') || pathname.startsWith('/resources')

  const [floating, setFloating] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const widgetRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // The top grid stays in its original place, and the small widget appears
  // after scrolling. On the homepage, Hero.tsx already renders its own grid.
  useEffect(() => {
    let frame: number | null = null
    let previousFloating: boolean | null = null
    let threshold = 120

    function measure() {
      threshold = isHome
        ? Math.max(240, window.innerHeight * 0.75)
        : 120
    }

    function update() {
      frame = null
      const shouldFloat = isEditorial || window.scrollY > threshold

      // Only update React when the widget actually crosses its threshold.
      if (shouldFloat === previousFloating) return
      previousFloating = shouldFloat
      setFloating(shouldFloat)
      if (!shouldFloat) setMenuOpen(false)
    }

    function scheduleUpdate() {
      if (frame === null) frame = window.requestAnimationFrame(update)
    }

    function handleResize() {
      measure()
      scheduleUpdate()
    }

    setMenuOpen(false)
    measure()
    update()

    if (isEditorial) return

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', handleResize)
    }
  }, [pathname, isHome, isEditorial])

  // Close the popup when a visitor taps outside it or presses Escape.
  useEffect(() => {
    if (!menuOpen || !floating) return

    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !widgetRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen, floating])

  return (
    <>
      <style jsx global>{`
        @keyframes foc-nav-buzz {
          0%, 100% { transform: rotate(0deg) scale(1); }
          15% { transform: rotate(-14deg) scale(1.08); }
          30% { transform: rotate(14deg) scale(1.08); }
          45% { transform: rotate(-10deg) scale(1.05); }
          60% { transform: rotate(10deg) scale(1.05); }
          75% { transform: rotate(-5deg) scale(1.02); }
        }

        @keyframes foc-nav-buzz-glow {
          0%, 100% { transform: rotate(0deg) scale(1); box-shadow: 0 0 5px rgba(212, 160, 23, 0.4); }
          15% { transform: rotate(-14deg) scale(1.08); box-shadow: 0 0 12px 2px rgba(193, 18, 31, 0.5); }
          30% { transform: rotate(14deg) scale(1.08); box-shadow: 0 0 15px 3px rgba(193, 18, 31, 0.6); }
          45% { transform: rotate(-10deg) scale(1.05); box-shadow: 0 0 12px 2px rgba(193, 18, 31, 0.5); }
          60% { transform: rotate(10deg) scale(1.05); box-shadow: 0 0 15px 3px rgba(193, 18, 31, 0.6); }
          75% { transform: rotate(-5deg) scale(1.02); box-shadow: 0 0 8px 1px rgba(212, 160, 23, 0.4); }
        }

        @keyframes foc-nav-appear {
          from { opacity: 0; transform: scale(0.78); }
          to { opacity: 1; transform: scale(1); }
        }

        .foc-nav-buzz { animation: foc-nav-buzz 1.8s ease-in-out infinite; }
        .foc-nav-buzz-glow { animation: foc-nav-buzz-glow 1.8s ease-in-out infinite; }
        .foc-nav-appear { animation: foc-nav-appear 180ms ease-out both; }

        @media (prefers-reduced-motion: reduce) {
          .foc-nav-buzz, .foc-nav-buzz-glow, .foc-nav-appear { animation: none; }
        }
      `}</style>

      {/* Original full grid on inner pages.
          Invisible instead of removed while scrolling, so the page does not jump. */}
      {!isHome && !isEditorial && (
        <nav
          aria-label="Campus quick navigation"
          aria-hidden={floating}
          className={`grid grid-cols-7 gap-1 p-2 z-50 pointer-events-auto bg-white/95 rounded-2xl shadow-md border border-black/5 mx-4 mt-14 lg:mx-0 lg:mt-0 lg:absolute lg:right-6 lg:top-20 lg:grid-cols-4 lg:grid-rows-4 lg:gap-2.5 lg:bg-transparent lg:p-0 lg:border-none lg:shadow-none ${floating ? 'invisible opacity-0' : 'visible opacity-100'}`}
        >
          {navItems.map(item => (
            <div key={item.href} className="relative group flex items-center justify-center lg:justify-end">
              <span className="hidden lg:block absolute right-14 z-50 px-3 py-1 bg-black/90 text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg">
                {item.label}
              </span>
              <NavigationIcon item={item} />
            </div>
          ))}
        </nav>
      )}

      {/* Single floating widget, available on both desktop and mobile. */}
      {floating && createPortal(
        <div ref={widgetRef} className={`fixed right-3 sm:right-5 z-[1000] ${isEditorial ? 'top-[190px] lg:top-[90px]' : 'top-1/2 -translate-y-1/2'}`}>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen(previous => !previous)}
            aria-label={menuOpen ? 'Close campus navigation' : 'Open campus navigation'}
            aria-expanded={menuOpen}
            aria-controls="foc-floating-navigation"
            title={menuOpen ? 'Close menu' : 'Campus menu'}
            className="foc-nav-appear w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#C1121F] to-[#8A0A14] text-white flex items-center justify-center shadow-xl ring-1 ring-white/20 hover:brightness-110 active:scale-95 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <i className={`fas ${menuOpen ? 'fa-times' : 'fa-grip'} text-lg`} aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              id="foc-floating-navigation"
              className={`absolute right-full mr-2 ${isEditorial ? 'top-0' : 'top-1/2 -translate-y-1/2'}`}
              style={{ width: 'min(288px, calc(100vw - 80px))' }}
            >
              <nav
                aria-label="Expanded campus navigation"
                className="foc-nav-appear bg-white text-ink rounded-2xl border border-black/10 shadow-2xl p-3 overflow-y-auto"
                style={{ maxHeight: isEditorial ? 'min(65vh, calc(100dvh - 210px))' : '75vh' }}
              >
                <div className="flex items-center justify-between gap-2 px-1 pb-2 mb-1 border-b border-black/5">
                  <span className="text-sm font-semibold">Explore campus</span>
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); triggerRef.current?.focus() }}
                    aria-label="Close navigation"
                    className="w-8 h-8 shrink-0 rounded-full bg-paper hover:bg-primary/10 flex items-center justify-center text-sm transition"
                  >
                    <i className="fas fa-times" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {navItems.map(item => (
                    <NavigationIcon key={item.href} item={item} compact onSelect={() => setMenuOpen(false)} />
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
