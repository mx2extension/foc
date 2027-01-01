export type PublicationKind = 'books' | 'courses'
export const CATEGORIES = [
  { label: 'Business & Entrepreneurship', icon: 'fa-briefcase' },
  { label: 'Finance & Wealth', icon: 'fa-wallet' },
  { label: 'Psychology', icon: 'fa-brain' },
  { label: 'Personal Development', icon: 'fa-chart-line' },
  { label: 'Leadership & Influence', icon: 'fa-users' },
  { label: 'Career Development', icon: 'fa-graduation-cap' },
  { label: 'Technology & AI', icon: 'fa-microchip' },
  { label: 'Marketing & Sales', icon: 'fa-bullhorn' },
  { label: 'Faith & Spirituality', icon: 'fa-heart' },
  { label: 'General Literature', icon: 'fa-book-open' },
] as const

export type Publication = {
  id: string; title: string; author?: string | null; instructor?: string | null
  description?: string | null; price: number | string | null
  category?: string | null; pages?: number | null; created_at?: string | null
  duration?: string | null; difficulty?: string | null; image_url?: string | null
  cover_config?: { image_url?: string | null; bg?: string; label?: string; sub?: string } | null
}
export const BOOK_CATALOGUE_FIELDS = 'id,title,author,description,price,cover_config,category,pages,created_at'
export const COURSE_CATALOGUE_FIELDS = 'id,title,instructor,description,price,difficulty,duration,lessons,image_url,category,created_at'
export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'low', label: 'Price: low to high' },
  { value: 'high', label: 'Price: high to low' },
  { value: 'az', label: 'Title: A–Z' },
  { value: 'za', label: 'Title: Z–A' },
] as const
export type Sort = typeof SORT_OPTIONS[number]['value']
export function normalizedPrice(value: Publication['price']): number | null {
  if (value == null || (typeof value === 'string' && !value.trim())) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}
export function displayPublicationPrice(value: Publication['price']): string {
  const price = normalizedPrice(value)
  return price === null ? 'Price unavailable' : price === 0 ? 'Free' :
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(price)
}
export function categoryIcon(category: string | null | undefined) {
  return CATEGORIES.find(c => c.label === category)?.icon || 'fa-book-open'
}
export function filterPublications<T extends Publication>(rows: T[], opts: {
  query?: string; category?: string; price?: string; difficulty?: string; sort?: string
}): T[] {
  const words = (opts.query || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
  const filtered = rows.filter(row => {
    const hay = [row.title, row.author, row.instructor, row.description, row.category, row.difficulty].join(' ').toLowerCase()
    const price = normalizedPrice(row.price)
    const category = opts.category || 'all'
    return words.every(w => hay.includes(w)) &&
      (category === 'all' || (category === 'uncategorized' ? !row.category : row.category === category)) &&
      (!opts.price || opts.price === 'all' || (opts.price === 'free' ? price === 0 : price !== null && price > 0)) &&
      (!opts.difficulty || opts.difficulty === 'all' || row.difficulty?.toLowerCase() === opts.difficulty.toLowerCase())
  })
  const stamp = (r: Publication) => Date.parse(r.created_at || '') || 0
  filtered.sort((a, b) => {
    const tie = a.id.localeCompare(b.id)
    if (opts.sort === 'az' || opts.sort === 'za') return (opts.sort === 'az' ? 1 : -1) * a.title.trim().localeCompare(b.title.trim(), 'en', { sensitivity: 'base' }) || tie
    if (opts.sort === 'low' || opts.sort === 'high') {
      const x = normalizedPrice(a.price), y = normalizedPrice(b.price)
      if (x === null || y === null) return x === y ? tie : x === null ? 1 : -1
      return (opts.sort === 'low' ? x - y : y - x) || tie
    }
    return (opts.sort === 'oldest' ? stamp(a) - stamp(b) : stamp(b) - stamp(a)) || tie
  })
  return filtered
}
