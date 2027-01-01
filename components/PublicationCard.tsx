import Link from 'next/link'
import BookCover from '@/components/BookCover'
import { categoryIcon, displayPublicationPrice } from '@/lib/publication-catalogue'
import type { Publication, PublicationKind } from '@/lib/publication-catalogue'
import type { Book } from '@/lib/book-cart'

export default function PublicationCard({ item, kind }: { item: Publication; kind: PublicationKind }) {
  // Reuse the existing fallback book covers. Real cover images are contained, not cropped.
  const cover = kind === 'books' ? item.cover_config : {
    image_url: item.image_url, bg: 'linear-gradient(145deg, #173b35, #253b4a)', label: 'COURSE', sub: ''
  }
  const coverImage = cover?.image_url
  const fallback = { ...item, author: null, cover_config: cover } as unknown as Book
  const meta = kind === 'books'
    ? (item.pages && item.pages > 0 ? item.pages + ' pages' : '')
    : [item.difficulty, item.duration].filter(Boolean).join(' · ')
  const category = item.category?.trim() || (kind === 'books' ? 'Books' : 'Courses')
  const description = (item.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return (
    <Link href={`/${kind}/${item.id}`} aria-label={item.title} className="premium-card p-2.5 sm:p-4 flex flex-col h-full min-w-0 group rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
      <div className="rounded-lg overflow-hidden bg-paper aspect-[3/4]">
        {coverImage ? <img src={coverImage} alt={`Cover of ${item.title}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="w-full h-full object-contain" /> : <BookCover book={fallback} />}
      </div>
      <div className="flex flex-col flex-1 px-0.5 sm:px-1 pt-2.5 sm:pt-3">
        <div className="h-5 text-[10px] sm:text-xs text-muted flex items-center gap-1 min-w-0 overflow-hidden">
          <i className={`fas ${item.category ? categoryIcon(item.category) : kind === 'books' ? 'fa-book-open' : 'fa-graduation-cap'} shrink-0`} aria-hidden="true" /><span className="truncate" title={category}>{category}</span>
        </div>
        <h3 title={item.title} className="font-semibold text-sm sm:text-base leading-snug min-h-[2.6em] line-clamp-2 group-hover:text-primary transition break-words">{item.title.trim()}</h3>
        <p className="text-[11px] sm:text-xs text-muted leading-snug line-clamp-2 min-h-[2.6em] mt-1">{description || (kind === 'books' ? 'Digital book' : 'Self-paced learning material')}</p>
        {meta && <p title={meta} className="text-[10px] sm:text-xs text-muted mt-1 truncate">{meta}</p>}
        <div className="flex justify-between items-center gap-2 mt-auto pt-2.5">
          <span className="text-primary font-semibold text-sm sm:text-base break-words">{displayPublicationPrice(item.price)}</span>
          <i className="fas fa-arrow-right text-xs text-primary shrink-0" aria-hidden="true" />
        </div>
      </div>
    </Link>
  )
}
