'use client'

import { useEffect, useRef, useState } from 'react'
import { COUNTRIES } from '@/lib/aliexpress-countries'

// Public response shape only; the server signing module is never imported here.
type Product = {
  id: string
  title: string
  image: string | null
  price: number | null
  currency: string | null
  url: string
  positiveFeedback: string | null
}
type Catalogue = { products: Product[]; page: number; hasMore: boolean; fetchedAt: string }
type Query = { q: string; country: string; sort: string; page: number }

const DEPARTMENTS = [
  { label: 'All products', query: '' },
  { label: 'Technology', query: 'electronics accessories' },
  { label: 'Books & stationery', query: 'stationery' },
  { label: 'Office & study', query: 'office supplies' },
  { label: 'Fashion', query: 'fashion accessories' },
  { label: 'Home & living', query: 'home accessories' },
  { label: 'Sports', query: 'sports accessories' },
]

function ProductImage({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false)
  if (!product.image || failed) {
    return <div className="w-full aspect-square bg-paper flex items-center justify-center text-muted"><i aria-hidden="true" className="fas fa-image text-2xl" /></div>
  }
  return <img
    src={product.image}
    alt={product.title}
    loading="lazy"
    decoding="async"
    className="aspect-square w-full object-contain bg-white"
    onError={() => setFailed(true)}
  />
}

function formatPrice(product: Product) {
  if (product.price === null || !product.currency) return 'See current price'
  try {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: product.currency, currencyDisplay: 'code' }).format(product.price)
  } catch { return 'See current price' }
}

const SAVED_KEY = 'foc-aliexpress-shopping-list-v1'

function restoreSaved(raw: string | null): Product[] {
  try {
    const values = JSON.parse(raw || '[]')
    if (!Array.isArray(values)) return []
    const seen = new Set<string>()
    return values.slice(0, 100).filter((p: any) => {
      if (!p || typeof p.id !== 'string' || typeof p.title !== 'string' || typeof p.url !== 'string' || seen.has(p.id)) return false
      try {
        const url = new URL(p.url)
        if (url.protocol !== 'https:' || url.hostname !== 's.click.aliexpress.com' || !url.pathname.startsWith('/e/') || url.username || url.password || url.port) return false
        if (p.image) {
          const image = new URL(p.image)
          const host = image.hostname
          if (image.protocol !== 'https:' || !['alicdn.com', 'aliexpress-media.com', 'aliexpress.com'].some(d => host === d || host.endsWith('.' + d))) p.image = null
        }
        seen.add(p.id)
        return true
      } catch { return false }
    })
  } catch { return [] }
}

function ShoppingList({ products, onClose, onRemove }: { products: Product[]; onClose: () => void; onRemove: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => { if (dialog?.open) dialog.close() }
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="foc-shopping-list-title" onCancel={e => { e.preventDefault(); onClose() }}
      className="fixed inset-0 m-auto w-[94vw] max-w-lg max-h-[85dvh] overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-ink p-0 shadow-2xl backdrop:bg-black/50">
      <div className="sticky top-0 z-10 flex justify-between items-center gap-3 px-4 py-4 border-b border-[var(--border)] bg-[var(--surface)]">
        <h2 id="foc-shopping-list-title" className="font-semibold text-lg">Shopping list ({products.length})</h2>
        <button type="button" className="p-2 text-muted" aria-label="Close shopping list" onClick={onClose}><i className="fas fa-times" aria-hidden="true" /></button>
      </div>
      <div className="p-4">
        <p className="text-xs sm:text-sm text-muted mb-4">Saved products can be purchased individually on AliExpress.</p>
        {!products.length && <div className="text-center py-10 text-muted text-sm">Your shopping list is empty.</div>}
        <ul className="space-y-3">
          {products.map(product => <li key={product.id} className="flex gap-3 items-center border-b border-[var(--border)] pb-3">
            <div className="w-16 shrink-0 rounded-md overflow-hidden"><ProductImage product={product}/></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium line-clamp-2">{product.title}</p>
              <a href={product.url} target="_blank" rel="sponsored noopener noreferrer" className="text-primary text-xs font-semibold inline-block mt-2">Go to AliExpress <i className="fas fa-arrow-up-right-from-square ml-1" aria-hidden="true"/></a>
            </div>
            <button type="button" onClick={() => onRemove(product.id)} aria-label={'Remove ' + product.title} className="text-muted hover:text-primary p-2"><i className="fas fa-trash" aria-hidden="true"/></button>
          </li>)}
        </ul>
      </div>
    </dialog>
  )
}

function AffiliateCard({ product, saved, onSave }: { product: Product; saved: boolean; onSave: () => void }) {
  return (
    <article className="premium-card !p-0 overflow-hidden flex flex-col h-full">
      <div className="relative">
        <a href={product.url} target="_blank" rel="sponsored noopener noreferrer" className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <ProductImage product={product} />
        </a>
        <button type="button" onClick={onSave} aria-pressed={saved} aria-label={saved ? 'Remove from shopping list' : 'Add to shopping list'} title={saved ? 'Remove from shopping list' : 'Add to shopping list'}
          className={`absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center shadow-sm border border-[var(--border)] ${saved ? 'bg-primary text-white' : 'bg-[var(--surface)] text-ink'}`}>
          <i className={`fas ${saved ? 'fa-check' : 'fa-cart-plus'} text-xs`} aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-col flex-1 px-3 py-3 sm:p-4">
        <a href={product.url} target="_blank" rel="sponsored noopener noreferrer" className="font-semibold text-xs sm:text-sm leading-snug text-ink hover:text-primary line-clamp-2 min-h-[2.6em]">
          {product.title}
        </a>
        {product.positiveFeedback && <p className="mt-1.5 text-[10px] sm:text-xs text-muted"><i className="fas fa-star text-amber-500 mr-1" aria-hidden="true" /> {product.positiveFeedback} positive feedback</p>}
        <div className="mt-3 mb-3">
          <div className="font-bold text-ink text-sm sm:text-xl tabular-nums">{formatPrice(product)}</div>
          <p className="text-[10px] sm:text-xs text-muted mt-1">Check delivery on AliExpress</p>
        </div>
        <a href={product.url} target="_blank" rel="sponsored noopener noreferrer"
          className="mt-auto btn-primary !px-2 !py-2.5 sm:!px-4 text-[11px] sm:text-sm w-full justify-center text-center flex items-center gap-1.5">
          View on AliExpress <i className="fas fa-arrow-up-right-from-square text-[10px]" aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}

export default function AliExpressStorefront() {
  const [query, setQuery] = useState<Query>({ q: '', country: 'NG', sort: 'LAST_VOLUME_DESC', page: 1 })
  const [input, setInput] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [updated, setUpdated] = useState<string | null>(null)
  const [saved, setSaved] = useState<Product[]>([])
  const [savedReady, setSavedReady] = useState(false)
  const [listOpen, setListOpen] = useState(false)

  useEffect(() => {
    try { setSaved(restoreSaved(localStorage.getItem(SAVED_KEY))) } catch { /* Optional list storage. */ }
    setSavedReady(true)
  }, [])
  useEffect(() => {
    if (!savedReady) return
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)) } catch { /* List remains usable for this visit. */ }
  }, [saved, savedReady])

  function toggleSaved(product: Product) {
    setSaved(prev => prev.some(item => item.id === product.id)
      ? prev.filter(item => item.id !== product.id)
      : prev.length >= 100 ? prev : [...prev, product])
  }

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoading(true)
    setError('')
    async function load() {
      try {
        const params = new URLSearchParams({ q: query.q, country: query.country, sort: query.sort, page: String(query.page) })
        const response = await fetch('/api/aliexpress/products?' + params.toString(), { signal: controller.signal })
        const data = await response.json()
        if (!response.ok || !Array.isArray(data.products)) throw new Error(data.message || 'Products could not be loaded.')
        if (!active) return
        const result = data as Catalogue
        setProducts(prev => {
          const merged = new Map<string, Product>()
          if (query.page > 1) prev.forEach(p => merged.set(p.id, p))
          result.products.forEach(p => merged.set(p.id, p))
          return Array.from(merged.values())
        })
        setMore(result.hasMore)
        setUpdated(result.fetchedAt)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Products could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false; controller.abort() }
  }, [query, retry])

  function reset(updates: Partial<Query>) {
    setProducts([])
    setMore(false)
    setUpdated(null)
    setError('')
    setLoading(true)
    setQuery(prev => ({ ...prev, ...updates, page: 1 }))
  }

  function search(e: React.FormEvent) {
    e.preventDefault()
    reset({ q: input.trim() })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-28 pb-20 sm:pb-28">
      <header className="mb-6 sm:mb-8">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="section-label mb-3 sm:mb-4">FindOneCampus Shop</div>
            <h1 className="serif text-[clamp(2.2rem,6vw,4rem)] leading-none tracking-tight">
              Shop on <span className="text-primary">AliExpress.</span>
            </h1>
            <p className="text-muted mt-3 max-w-xl text-xs sm:text-base">Explore products from AliExpress. Shop directly with the seller and check delivery at checkout.</p>
          </div>
          <button type="button" className="btn-secondary !py-2.5 !px-4 text-xs sm:text-sm shrink-0" onClick={() => setListOpen(true)}>
            <i className="fas fa-cart-shopping mr-1.5" aria-hidden="true" /> Shopping list ({saved.length})
          </button>
        </div>
      </header>
      <section aria-label="Search AliExpress products">
        <form onSubmit={search} className="flex items-center gap-2 mb-3">
          <div className="relative min-w-0 flex-1">
            <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-muted text-sm" aria-hidden="true" />
            <input className="form-input w-full !pl-10 !pr-3 !py-3 text-sm sm:text-base" value={input} onChange={e => setInput(e.target.value)} maxLength={80} placeholder="Search AliExpress products" aria-label="Search AliExpress products" />
          </div>
          <button type="submit" className="btn-primary !px-4 !py-3 text-sm shrink-0">Search</button>
        </form>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 max-w-xl">
          <label className="min-w-0">
            <span className="block text-[11px] sm:text-xs text-muted font-medium mb-1">Ship to</span>
            <select className="form-input w-full text-xs sm:text-sm !py-2.5" value={query.country} onChange={e => reset({ country: e.target.value })}>
              {COUNTRIES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </select>
          </label>
          <label className="min-w-0">
            <span className="block text-[11px] sm:text-xs text-muted font-medium mb-1">Sort by</span>
            <select className="form-input w-full text-xs sm:text-sm !py-2.5" value={query.sort} onChange={e => reset({ sort: e.target.value })}>
              <option value="LAST_VOLUME_DESC">Popular</option>
              <option value="SALE_PRICE_ASC">Price: Low to high</option>
              <option value="SALE_PRICE_DESC">Price: High to low</option>
            </select>
          </label>
        </div>
        <div className="flex gap-1.5 sm:gap-2 mb-6 overflow-x-auto pb-1">
          {DEPARTMENTS.map(dept => (
            <button key={dept.label} aria-pressed={query.q === dept.query} type="button" onClick={() => { setInput(dept.query); reset({ q: dept.query }) }}
              className={`rounded-full shrink-0 whitespace-nowrap border px-3 py-2 text-[11px] sm:text-sm transition-colors ${query.q === dept.query ? 'bg-primary border-primary text-white' : 'bg-[var(--surface)] border-[var(--border)] text-ink hover:text-primary'}`}>
              {dept.label}
            </button>
          ))}
        </div>
      </section>

      <div className="border-b border-[var(--border)] pb-3 mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-semibold text-ink text-lg sm:text-2xl">{query.q ? `Results for “${query.q}”` : 'Discover products'}</h2>
          <p className="text-[11px] sm:text-xs text-muted mt-1">Affiliate links: FindOneCampus may earn a commission on qualifying purchases.</p>
        </div>
        {!!products.length && <span className="text-xs text-muted">{products.length} products</span>}
      </div>
      {loading && query.page === 1 && <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6" role="status" aria-label="Loading products">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="premium-card !p-0 overflow-hidden" aria-hidden="true"><div className="aspect-square bg-paper" /><div className="p-4 space-y-2"><div className="h-3 bg-paper rounded" /><div className="h-3 bg-paper rounded w-2/3" /><div className="h-8 bg-paper rounded mt-4" /></div></div>)}
      </div>}

      {!!products.length && <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">{products.map(product => <AffiliateCard key={product.id} product={product} saved={saved.some(item => item.id === product.id)} onSave={() => toggleSaved(product)} />)}</div>}

      {!loading && error && <div role="alert" className="text-center py-12 px-5">
        <i className="fas fa-circle-exclamation text-primary text-2xl mb-3" aria-hidden="true" />
        <p className="text-sm sm:text-base text-muted">{error}</p>
        <div className="flex justify-center flex-wrap gap-2 mt-4">
          <button type="button" onClick={() => { setLoading(true); setRetry(v => v + 1) }} className="btn-secondary !py-2.5 text-sm">Try again</button>
        </div>
      </div>}
      {!loading && !error && !products.length && <div className="text-center py-14">
        <i className="fas fa-box-open text-muted text-3xl mb-4" aria-hidden="true" />
        <p className="text-muted text-sm">No eligible products were returned for this search.</p>
        <button type="button" onClick={() => { setInput(''); reset({ q: '' }) }} className="btn-secondary mt-4 text-sm">Browse all products</button>
      </div>}
      {more && !error && !!products.length && <div className="mt-8 text-center">
        <button type="button" className="btn-secondary !py-3 !px-6 text-sm" disabled={loading} onClick={() => { setLoading(true); setQuery(prev => ({ ...prev, page: prev.page + 1 })) }}>
          {loading ? 'Loading more products…' : 'View more products'}
        </button>
      </div>}
      {!!products.length && <p className="text-center text-[11px] sm:text-xs text-muted mt-8">
        Displayed prices use the supplier’s returned currency. Confirm final price, availability, shipping and import charges on AliExpress.
        {updated && <> Catalogue refreshed {new Date(updated).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}.</>}
      </p>}
      {listOpen && <ShoppingList products={saved} onClose={() => setListOpen(false)} onRemove={id => setSaved(prev => prev.filter(item => item.id !== id))} />}
    </div>
  )
}
