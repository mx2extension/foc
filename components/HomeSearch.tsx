'use client'

import { isActivePro } from '@/lib/active-pro'
import { getProfessionAvatar } from '@/lib/paystack'
import { countSearch } from '@/lib/search-insights'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { tools } from '@/lib/campus-toolkit'
import { guides } from '@/lib/campus-guides'

type Group = 'providers' | 'news' | 'courses' | 'books' | 'tools' | 'guides' | 'pages'
type Filter = 'all' | Group

interface SearchItem {
  id: string
  group: Group
  title: string
  detail: string
  keywords: string[]
  href: string
  icon: string
  verified?: boolean
  pro?: boolean
  excerpt?: string
  image?: string | null
}

interface Provider {
  id: string
  full_name: string
  profession: string
  bio: string | null
  city: string | null
  country: string | null
  skills: string[] | null
  verification_status: string | null
  membership: string | null
  membership_expires_at?: string | null
}

interface News {
  id: string
  title: string
  author: string | null
  excerpt: string | null
}

interface Course {
  id: string
  title: string
  instructor: string | null
  price: number | null
  category?: string | null
  description?: string | null
  image_url?: string | null
}

interface Book {
  id: string
  title: string
  author: string | null
  category?: string | null
  description?: string | null
  price?: number | null
  cover_config?: {image_url?:string} | null
}

const groups: { id: Group; label: string }[] = [
  { id: 'providers', label: 'Providers & Services' },
  { id: 'news', label: 'News & Updates' },
  { id: 'courses', label: 'Courses' },
  { id: 'books', label: 'Books' },
  { id: 'tools', label: 'Campus Toolkit' },
  { id: 'guides', label: 'Career & Business Guides' },
  { id: 'pages', label: 'Campus Pages' },
]

const pages: SearchItem[] = [
  ...tools.map((t): SearchItem=>({id:t.slug,group:'tools',title:t.title,detail:t.description,keywords:t.keywords,href:'/toolkit/'+t.slug,icon:t.icon})),
  ...guides.map((g): SearchItem=>({id:g.slug,group:'guides',title:g.title,detail:g.category,keywords:[g.category,g.description],href:'/resources/guides/'+g.slug,icon:'fa-file-lines'})),
  {id:'toolkit',group:'pages',title:'Campus Toolkit',detail:'Free browser-based professional document tools',keywords:['cv','invoice','cover letter','business','tools'],href:'/toolkit',icon:'fa-toolbox'},
  { id: 'providers', group: 'pages', title: 'Provider Directory', detail: 'Discover professionals and service providers', keywords: ['expert', 'professional', 'freelancer', 'services', 'hire', 'providers'], href: '/providers', icon: 'fa-users' },
  { id: 'books', group: 'pages', title: 'Books', detail: 'Discover books and independent authors', keywords: ['bookstore', 'read', 'ebook', 'books', 'author'], href: '/books', icon: 'fa-book' },
  { id: 'courses', group: 'pages', title: 'Courses', detail: 'Explore courses and learning opportunities', keywords: ['training', 'learn', 'education', 'course', 'skills'], href: '/courses', icon: 'fa-graduation-cap' },
  { id: 'news', group: 'pages', title: 'News & Updates', detail: 'Jobs, scholarships, internships, fellowships and updates', keywords: ['jobs', 'internships', 'scholarships', 'opportunities', 'fellowships', 'news'], href: '/news', icon: 'fa-newspaper' },
  { id: 'shop', group: 'pages', title: 'Shop on FOC', detail: 'Explore the FindOneCampus shop', keywords: ['shop', 'store', 'buy', 'shopping', 'gadgets', 'fashion', 'products'], href: '/shop', icon: 'fa-bag-shopping' },
  { id: 'resources', group: 'pages', title: 'Resources', detail: 'Explore educational resources and useful tools', keywords: ['resources', 'tools', 'articles', 'movies', 'learning'], href: '/resources', icon: 'fa-folder-open' },
  { id: 'social', group: 'pages', title: 'Boost Your Social Presence', detail: 'Social media growth services', keywords: ['social media', 'followers', 'social growth', 'boost', 'engagement', 'instagram', 'tiktok'], href: '/social-growth', icon: 'fa-rocket' },
  { id: 'community', group: 'pages', title: 'Community', detail: 'Connect with the campus community', keywords: ['community', 'network', 'connect', 'campus'], href: '/community', icon: 'fa-people-group' },
  { id: 'about', group: 'pages', title: 'About FindOneCampus', detail: 'Learn about the platform and its mission', keywords: ['about', 'mission', 'what is findonecampus', 'find one campus'], href: '/about', icon: 'fa-circle-info' },
  { id: 'advertise', group: 'pages', title: 'Advertise on FindOneCampus', detail: 'Sponsored placements for your brand or business', keywords: ['advertising', 'advertise', 'sponsor', 'promote', 'ads'], href: '/advertise', icon: 'fa-bullhorn' },
  { id: 'contact', group: 'pages', title: 'Contact', detail: 'Get in touch with FindOneCampus', keywords: ['contact', 'support', 'help', 'email', 'customer service'], href: '/contact', icon: 'fa-envelope' },
  { id: 'register', group: 'pages', title: 'Become a Provider', detail: 'Apply to offer your services on the campus', keywords: ['register', 'sign up', 'apply', 'become provider', 'sell services', 'join'], href: '/become-a-provider', icon: 'fa-user-plus' },
  { id: 'login', group: 'pages', title: 'Provider Login', detail: 'Access your provider account', keywords: ['login', 'sign in', 'account', 'provider dashboard'], href: '/provider-login', icon: 'fa-right-to-bracket' },
  { id: 'faq', group: 'pages', title: 'Frequently Asked Questions', detail: 'Find answers about membership, verification and the platform', keywords: ['help', 'faq', 'questions', 'verification', 'membership', 'is findonecampus free'], href: '/faq', icon: 'fa-circle-question' },
]

const STOP_WORDS = new Set(['find', 'me', 'a', 'an', 'the', 'in', 'for', 'near', 'looking', 'please', 'someone', 'who', 'can', 'i', 'need'])
const BATCH_SIZE = 200
const CACHE_MS = 5 * 60 * 1000

function normalize(value: unknown) {
  return String(value ?? '').normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[,;:!?]/g, ' ').replace(/\s+/g, ' ').trim()
}

function wordsFor(query: string) {
  const words = normalize(query).split(' ').filter(Boolean)
  const useful = words.filter(word => !STOP_WORDS.has(word))
  return useful.length ? useful : words
}

function score(item: SearchItem, query: string) {
  const words = wordsFor(query)
  const phrase = words.join(' ')
  const fields = [
    { text: normalize(item.title), weight: 100 },
    { text: normalize(item.detail), weight: 75 },
    ...item.keywords.map(value => ({ text: normalize(value), weight: 60 })),
    { text: normalize(item.excerpt), weight: 20 },
  ]

  if (!words.length || !words.every(word =>
    fields.some(field => field.text.includes(word))
  )) return -1

  let total = 0
  for (const field of fields) {
    if (field.text === phrase) total += field.weight * 4
    else if (field.text.startsWith(phrase)) total += field.weight * 2
    else if (field.text.includes(phrase)) total += field.weight
  }
  for (const word of words) {
    total += Math.max(0, ...fields.map(field =>
      field.text.includes(word) ? field.weight : 0
    ))
  }
  return total
}

type Table = 'providers' | 'news_updates' | 'books' | 'courses'

// Read only the public fields already used in the existing website.
// Pagination avoids silently ignoring older records.
async function fetchRows<T>(table: Table, columns: string): Promise<T[]> {
  const all: T[] = []
  for (let offset = 0; ; offset += BATCH_SIZE) {
    let request = supabase.from(table).select(columns)
    if (table === 'providers') request = request.eq('is_approved', true)
    const { data, error } = await request
      .order('id', { ascending: true })
      .range(offset, offset + BATCH_SIZE - 1)
    if (error) throw error
    const batch = (data ?? []) as unknown as T[]
    all.push(...batch)
    if (batch.length < BATCH_SIZE) break
  }
  return all
}

async function fetchIndex(): Promise<{ items: SearchItem[]; unavailable: Group[] }> {
  const sources = await Promise.allSettled([
    fetchRows<Provider>('providers', 'id,full_name,profession,bio,city,country,skills,verification_status,membership,membership_expires_at')
      .then(rows => rows.map((p): SearchItem => ({
        id: String(p.id), group: 'providers', title: p.full_name || 'Provider',
        detail: [p.profession, p.city, p.country].filter(Boolean).join(' · '),
        keywords: Array.isArray(p.skills) ? p.skills : [],
        excerpt: p.bio ?? undefined, href: '/providers/' + p.id,
        image:getProfessionAvatar(p.profession,p.full_name),icon: 'fa-user-tie', verified: p.verification_status === 'verified', pro: isActivePro(p),
      }))),
    fetchRows<News>('news_updates', 'id,title,author,excerpt')
      .then(rows => rows.map((n): SearchItem => ({
        id: String(n.id), group: 'news', title: n.title, detail: n.author || 'News & Updates',
        keywords: [], excerpt: n.excerpt ?? undefined, href: '/news/' + n.id, icon: 'fa-newspaper',
      }))),
    fetchRows<Course>('courses', 'id,title,instructor,price,category,description,image_url')
      .then(rows => rows.map((c): SearchItem => ({
        id: String(c.id), group: 'courses', title: c.title,
        detail: [c.instructor, c.price===0?'Free':c.price != null ? '₦' + Number(c.price).toLocaleString('en-NG') : ''].filter(Boolean).join(' · '),
        keywords: [c.category||'',c.description||''], image:c.image_url, href: '/courses/' + c.id, icon: 'fa-graduation-cap',
      }))),
    fetchRows<Book>('books', 'id,title,author,price,category,description,cover_config')
      .then(rows => rows.map((b): SearchItem => ({
        id: String(b.id), group: 'books', title: b.title,
        detail: [b.category||'Book', b.price===0?'Free':b.price!=null?'₦'+Number(b.price).toLocaleString('en-NG'):''].filter(Boolean).join(' · '),
        keywords: [b.category||'',b.description||''], image:b.cover_config?.image_url, href: '/books/' + b.id, icon: 'fa-book',
      }))),
  ])

  const unavailable: Group[] = []
  const items: SearchItem[] = [...pages]
  const sourceGroups: Group[] = ['providers', 'news', 'courses', 'books']

  sources.forEach((result, index) => {
    if (result.status === 'fulfilled') items.push(...result.value)
    else {
      unavailable.push(sourceGroups[index])
      console.error('Search source unavailable:', sourceGroups[index], result.reason)
    }
  })

  return { items, unavailable }
}

// Cache only public search fields, and reuse them between home and results pages.
let cache: { expires: number; promise: ReturnType<typeof fetchIndex> } | null = null

function getIndex() {
  if (!cache || cache.expires <= Date.now()) {
    const entry = { expires: Date.now() + CACHE_MS, promise: fetchIndex() }
    cache = entry
    void entry.promise.then(result => {
      if (result.unavailable.length && cache === entry) cache = null
    }).catch(() => {
      if (cache === entry) cache = null
    })
  }
  return cache.promise
}

function rank(items: SearchItem[], query: string) {
  return items.map(item => ({ item, score: score(item, query) }))
    .filter(result => result.score >= 0)
    .sort((a, b) => {
      const groupOrder = groups.findIndex(g => g.id === a.item.group)
        - groups.findIndex(g => g.id === b.item.group)
      if (groupOrder) return groupOrder

      if (a.item.group === 'providers') {
        const verified = Number(Boolean(b.item.verified)) - Number(Boolean(a.item.verified))
        if (verified) return verified
      }

      const relevance = b.score - a.score
      if (relevance) return relevance

      return Number(Boolean(b.item.pro)) - Number(Boolean(a.item.pro))
        || a.item.title.localeCompare(b.item.title)
    }).map(result => result.item)
}

function ResultRow({ item }: { item: SearchItem }) {
  return (
    <Link href={item.href} className="flex items-start sm:items-center gap-3 p-3 sm:p-4 rounded-xl hover:bg-primary/10 focus-visible:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition group">
      <div className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center font-semibold text-sm ${item.group === 'providers' ? 'bg-gradient-to-br from-primary to-accent text-white' : 'bg-paper border border-black/5 text-primary'}`}>
        {item.image && /^https:\/\//i.test(item.image) ? <img src={item.image} alt="" className="w-full h-full rounded-lg object-contain" loading="lazy"/> : item.group === 'providers'
          ? item.title.charAt(0).toUpperCase()
          : <i className={`fas ${item.icon}`} aria-hidden="true" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium flex flex-wrap items-center gap-1.5">
          {item.title}
          {item.verified && <i className="fas fa-check-circle text-blue-500 text-xs" title="Verified provider" aria-label="Verified provider" />}
          {item.pro && <span className="text-[9px] bg-accent/15 text-accent font-bold px-1.5 py-0.5 rounded uppercase">Pro</span>}
        </div>
        <div className="text-xs text-muted mt-1">{item.detail}</div>
        {item.group === 'news' && item.excerpt && <div className="text-xs text-muted line-clamp-2 mt-1">{item.excerpt}</div>}
      </div>
      <i className="fas fa-arrow-right text-xs text-muted mt-2 sm:mt-0" aria-hidden="true" />
    </Link>
  )
}

export default function HomeSearch({
  initialQuery = '',
  fullPage = false,
}: {
  initialQuery?: string
  fullPage?: boolean
}) {
  const [query, setQuery] = useState(initialQuery)
  const [previewOpen, setPreviewOpen] = useState(Boolean(normalize(initialQuery)))
  const searchRef = useRef<HTMLDivElement>(null)
  const [results, setResults] = useState<SearchItem[] | null>(null)
  const [unavailable, setUnavailable] = useState<Group[]>([])
  const [loading, setLoading] = useState(Boolean(normalize(initialQuery)))
  const [filter, setFilter] = useState<Filter>('all')
  const [limits, setLimits] = useState<Partial<Record<Group, number>>>({})
  const router = useRouter()
  const resultURL = '/search?q=' + encodeURIComponent(query.trim())

  function updateQuery(value: string) {
    setPreviewOpen(Boolean(normalize(value)))
    if (query === value) return
    setQuery(value)
    setResults(null)
    setUnavailable([])
    setLoading(Boolean(normalize(value)))
    setFilter('all')
    setLimits({})
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (query.trim()) { countSearch(query); router.push(resultURL) }
  }

  useEffect(() => {
    if (!normalize(query)) return
    let active = true

    const timer = setTimeout(async () => {
      try {
        const index = await getIndex()
        if (active) {
          setResults(rank(index.items, query))
          setUnavailable(index.unavailable)
        }
      } catch (error) {
        console.error('Global search failed:', error)
        if (active) {
          setResults(rank(pages, query))
          setUnavailable(['providers', 'news', 'courses', 'books'])
        }
      } finally {
        if (active) setLoading(false)
      }
    }, 250)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  // Dismiss the homepage preview without clearing the current search.
  useEffect(() => {
    if (fullPage || !previewOpen) return

    function handleOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !searchRef.current?.contains(event.target)) {
        setPreviewOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setPreviewOpen(false)
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [previewOpen, fullPage])

  const matched = results ?? []
  const activeGroups = filter === 'all' ? groups : groups.filter(group => group.id === filter)
  const countFor = (group: Group) => matched.filter(item => item.group === group).length

  return (
    <div ref={searchRef} className={fullPage ? 'relative max-w-5xl mx-auto' : 'relative max-w-3xl mx-auto'}>
      {fullPage && (
        <div className="flex justify-end mb-3">
          <Link href="/" aria-label="Close search and return to homepage"
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-primary/10 transition">
            <i className="fas fa-times" aria-hidden="true" />
            Close search
          </Link>
        </div>
      )}
      <form onSubmit={submit} className="relative flex items-center bg-white border border-black/10 rounded-full shadow-[0_20px_60px_-20px_rgba(0,0,0,0.15)] focus-within:border-primary focus-within:shadow-[0_20px_60px_-20px_rgba(193,18,31,0.25)] transition-all overflow-hidden">
        <i aria-hidden="true" className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-search'} absolute left-4 sm:left-7 text-muted pointer-events-none`} />
        <input type="search" aria-label="Search the entire campus" value={query} onChange={e => updateQuery(e.target.value)}
          onFocus={() => { if (normalize(query)) setPreviewOpen(true) }}
          placeholder="Search the campus..." className="w-full min-w-0 bg-transparent pl-11 sm:pl-16 pr-2 sm:pr-4 py-4 sm:py-6 text-sm sm:text-lg focus:outline-none" />
        <div className="pr-2">
          <button type="submit" className="btn-primary !py-3 sm:!py-3.5 !px-4 sm:!px-6 text-sm whitespace-nowrap"><span>Search</span></button>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className="text-muted mr-2">Try:</span>
        {['strategist', 'python', 'scholarships', 'design', 'social growth'].map(term => (
          <button key={term} type="button" onClick={() => updateQuery(term)}
            className="px-3 py-1.5 rounded-full bg-paper border border-black/5 hover:border-primary/30 hover:text-primary transition">{term}</button>
        ))}
      </div>

      {fullPage && loading && <p className="text-muted text-sm mt-8 text-center" role="status">Searching the campus…</p>}

      {results && (fullPage || previewOpen) && (
        <div className={fullPage
          ? 'mt-8 text-left space-y-5'
          : 'relative mt-4 bg-white rounded-2xl shadow-2xl border border-black/5 text-left w-full z-50 max-h-[70vh] overflow-y-auto'}>
          <div className={`px-4 py-3 flex items-center justify-between gap-2 border-b border-black/5 ${fullPage ? '' : 'sticky top-0 z-10 bg-white'}`}>
            <p className="text-sm text-muted" role="status">{matched.length} {matched.length === 1 ? 'result' : 'results'} found</p>
            {!fullPage && (
              <div className="flex items-center gap-3">
                {matched.length > 0 && <Link href={resultURL} className="text-primary text-xs sm:text-sm font-medium hover:underline">View all results</Link>}
                <button type="button" onClick={() => setPreviewOpen(false)}
                  aria-label="Close search results" title="Close search results"
                  className="w-10 h-10 shrink-0 rounded-full border border-black/10 bg-paper text-ink flex items-center justify-center hover:text-primary transition">
                  <i className="fas fa-times" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {fullPage && matched.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-full border text-sm ${filter === 'all' ? 'bg-primary text-white border-primary' : 'bg-paper border-black/10 text-ink'}`}>All ({matched.length})</button>
              {groups.filter(g => countFor(g.id) > 0).map(g => (
                <button key={g.id} type="button" aria-pressed={filter === g.id} onClick={() => setFilter(g.id)}
                  className={`px-4 py-2 rounded-full border text-sm ${filter === g.id ? 'bg-primary text-white border-primary' : 'bg-paper border-black/10 text-ink'}`}>
                  {g.label} ({countFor(g.id)})
                </button>
              ))}
            </div>
          )}

          {unavailable.length > 0 && (
            <p className="text-sm text-muted px-4 py-3">Some results could not be loaded: {groups.filter(g => unavailable.includes(g.id)).map(g => g.label).join(', ')}.</p>
          )}

          {matched.length === 0 && (
            <div className="p-6 text-center text-sm text-muted">
              No matching results. Try another name, skill, title or keyword.
            </div>
          )}

          {activeGroups.map(group => {
            const items = matched.filter(item => item.group === group.id)
            const initialLimit = fullPage ? 20 : group.id === 'providers' ? 10 : 4
            const limit = limits[group.id] ?? initialLimit
            if (!items.length) return null

            return (
              <section key={group.id} className={fullPage ? 'premium-card bg-white rounded-2xl p-3 sm:p-5' : 'p-3 border-b border-black/5 last:border-b-0'}>
                <div className="px-3 py-2 flex items-center justify-between gap-2">
                  <h2 className={fullPage ? 'serif text-2xl' : 'text-xs text-muted uppercase tracking-wider'}>{group.label}</h2>
                  <span className="text-xs text-muted">{items.length} found</span>
                </div>
                {items.slice(0, limit).map(item => <ResultRow key={item.group + ':' + item.id} item={item} />)}
                {items.length > limit && <button type="button"
                  className="w-full mt-2 py-3 rounded-xl border border-black/10 text-sm font-medium text-primary hover:bg-primary/10 transition"
                  onClick={() => setLimits(previous => ({ ...previous, [group.id]: limit + initialLimit }))}>
                  Show more ({items.length - limit} remaining)
                </button>}
              </section>
            )
          })}

          {!fullPage && matched.length > 0 && (
            <Link href={resultURL} className="block text-center p-4 text-sm font-semibold text-primary hover:underline">
              View all campus search results <i className="fas fa-arrow-right ml-1 text-xs" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
