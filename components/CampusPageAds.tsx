'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import ShopAd from '@/components/ShopAd'

const placements: Record<string, string> = {
  '/providers': 'providers_top',
  '/books': 'books_top',
  '/courses': 'courses_top',
  '/toolkit': 'toolkit_top',
  '/resources': 'resources_top',
}

export default function CampusPageAds() {
  const path = usePathname()
  const placement = placements[path]
  const section = path.split('/')[1]

  const visible = [
    'providers',
    'books',
    'courses',
    'toolkit',
    'resources',
    'shop',
    'news',
  ].includes(section)

  if (!visible) return null

  return (
    <div className="max-w-7xl mx-auto lg:pr-[260px]">
      {placement && <ShopAd placement={placement} />}

      <div className="px-5 sm:px-8 lg:px-10 pt-3 flex justify-end lg:justify-start">
        <Link
          href="/advertise"
          className="inline-flex items-center gap-2 py-2 text-xs sm:text-sm text-muted hover:text-primary transition-colors"
        >
          <i
            className="fas fa-bullhorn text-primary"
            aria-hidden="true"
          />

          Advertise with us

          <i
            className="fas fa-arrow-right text-[10px]"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  )
}