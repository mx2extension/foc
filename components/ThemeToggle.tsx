'use client'

import { useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'foc-theme'
const THEME_EVENT = 'foc-theme-change'

function getTheme(): Theme {
  if (typeof document === 'undefined') {
    return 'light'
  }

  return document.documentElement.dataset.theme === 'dark'
    ? 'dark'
    : 'light'
}

function getServerTheme(): Theme {
  return 'light'
}

function subscribe(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      document.documentElement.dataset.theme =
        event.newValue === 'dark' ? 'dark' : 'light'

      callback()
    }
  }

  window.addEventListener(THEME_EVENT, callback)
  window.addEventListener('storage', handleStorage)

  return () => {
    window.removeEventListener(THEME_EVENT, callback)
    window.removeEventListener('storage', handleStorage)
  }
}

export default function ThemeToggle({
  onDarkSurface = false,
}: {
  onDarkSurface?: boolean
}) {
  const theme = useSyncExternalStore(
    subscribe,
    getTheme,
    getServerTheme
  )

  const dark = theme === 'dark'

  function toggleTheme() {
    const nextTheme: Theme = dark ? 'light' : 'dark'

    document.documentElement.dataset.theme = nextTheme

    try {
      localStorage.setItem(STORAGE_KEY, nextTheme)
    } catch {
      // The theme can still switch if storage is unavailable.
    }

    window.dispatchEvent(new Event(THEME_EVENT))
  }

  return (
    <button
      type="button"
      role="switch"
      aria-label="Dark mode"
      aria-checked={dark}
      title={dark ? 'Switch to day mode' : 'Switch to night mode'}
      onClick={toggleTheme}
      className={`
        relative inline-flex shrink-0 items-center
        h-[32px] w-[58px] sm:h-[34px] sm:w-[64px]
        rounded-full border
        transition-colors duration-300 ease-out
        motion-reduce:transition-none
        focus-visible:outline focus-visible:outline-2
        focus-visible:outline-offset-2 focus-visible:outline-primary
        ${dark
          ? 'border-[#414754] bg-[#222A36]'
          : 'border-[#DFCBA7] bg-[#F7EAD2]'
        }
        ${onDarkSurface ? 'ring-1 ring-white/[0.15]' : ''}
      `}
    >
      {/* Day and night positions */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-between px-[9px] sm:px-[10px]"
      >
        <i
          className={`fas fa-sun text-[11px] transition-opacity duration-300 motion-reduce:transition-none
            ${dark ? 'text-[#B7C0CE] opacity-100' : 'opacity-0'}
          `}
        />
        <i
          className={`fas fa-moon text-[11px] transition-opacity duration-300 motion-reduce:transition-none
            ${dark ? 'opacity-0' : 'text-[#826D50] opacity-100'}
          `}
        />
      </span>

      {/* Sliding active control */}
      <span
        aria-hidden="true"
        className={`
          pointer-events-none absolute left-[3px] top-[3px]
          flex h-[24px] w-[24px] sm:h-[26px] sm:w-[26px]
          items-center justify-center rounded-full
          shadow-sm
          transition-all duration-300 ease-out motion-reduce:transition-none
          ${dark
            ? 'translate-x-[26px] sm:translate-x-[30px] bg-[#46536B] text-white'
            : 'translate-x-0 bg-[#FFFFFF] text-[#AD6800]'
          }
        `}
      >
        <i className={`fas ${dark ? 'fa-moon' : 'fa-sun'} text-[12px]`} />
      </span>
    </button>
  )
}
