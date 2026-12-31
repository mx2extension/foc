// Server-only AliExpress affiliate catalogue. Never import this file in client components.
import { createHmac } from 'node:crypto'

export type AffiliateProduct = {
  id: string
  title: string
  image: string | null
  price: number | null
  currency: string | null
  url: string
  positiveFeedback: string | null
}
export type Catalogue = {
  products: AffiliateProduct[]
  page: number
  hasMore: boolean
  currency: string
  fetchedAt: string
}
export type CatalogueRequest = {
  q: string
  country: string
  page: number
  sort: string
}
export const PAGE_SIZE = 24

const SYNC_ENDPOINT = 'https://api-sg.aliexpress.com/sync'
const TOP_ENDPOINT = 'https://eco.taobao.com/router/rest'
const METHOD = 'aliexpress.affiliate.product.query'

export class CatalogueError extends Error {
  constructor(public kind: 'configuration' | 'upstream' | 'busy' | 'untracked') {
    super(kind)
    this.name = 'CatalogueError'
  }
}

function config() {
  const key = process.env.ALIEXPRESS_APP_KEY?.trim()
  const secret = process.env.ALIEXPRESS_APP_SECRET?.trim()
  const trackingId = process.env.ALIEXPRESS_TRACKING_ID?.trim()
  const protocol = process.env.ALIEXPRESS_API_PROTOCOL?.trim() || 'sync'
  if (!key || !secret || !trackingId || !['sync', 'top'].includes(protocol)) {
    throw new CatalogueError('configuration')
  }
  return { key, secret, trackingId, protocol }
}

// TOP-style named API requests use the sorted parameter pairs, without
// a REST path prefix. The two gateways have separate timestamp/signature formats.
export function signParams(params: Record<string, string>, secret: string, protocol: string) {
  const input = Object.keys(params).filter(k => k !== 'sign').sort()
    .map(k => k + params[k]).join('')
  return createHmac(protocol === 'top' ? 'md5' : 'sha256', secret)
    .update(input, 'utf8').digest('hex').toUpperCase()
}

function timestamp(protocol: string) {
  const now = Date.now()
  if (protocol !== 'top') return String(now)
  // The legacy TOP gateway documents China Standard Time (GMT+8).
  return new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')
}

function approvedURL(value: unknown, kind: 'link' | 'image'): string | null {
  if (typeof value !== 'string' || value.length > 3000) return null
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return null
    const host = url.hostname.toLowerCase()
    const belongsTo = (domain: string) => host === domain || host.endsWith('.' + domain)
    if (kind === 'link') {
      // Accept the documented affiliate short-link host, not raw product links.
      if (host !== 's.click.aliexpress.com' || !url.pathname.startsWith('/e/')) return null
    }
    if (kind === 'image' && !belongsTo('alicdn.com') && !belongsTo('aliexpress-media.com') && !belongsTo('aliexpress.com')) return null
    url.protocol = 'https:'
    return url.toString()
  } catch { return null }
}

function safePrice(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (typeof value === 'string' && !/^\d+(\.\d+)?$/.test(value.trim())) return null
  const price = Number(value)
  return Number.isFinite(price) && price > 0 ? price : null
}

export function normaliseCatalogue(raw: any, page: number): Catalogue {
  if (!raw || raw.error_response || (raw.code && !raw.aliexpress_affiliate_product_query_response && !raw.resp_result)) {
    throw new CatalogueError('upstream')
  }
  const response = raw.aliexpress_affiliate_product_query_response || raw
  const result = response?.resp_result
  if (!result || Number(result.resp_code) !== 200 || !result.result) {
    throw new CatalogueError('upstream')
  }
  const payload = result.result
  const list = payload.products?.product ?? (Array.isArray(payload.products) ? payload.products : [])
  const rows: any[] = Array.isArray(list) ? list : list && typeof list === 'object' ? [list] : []
  const products: AffiliateProduct[] = []
  const seen = new Set<string>()
  for (const p of rows) {
    const id = typeof p?.product_id === 'string' || typeof p?.product_id === 'number' ? String(p.product_id) : ''
    const title = typeof p?.product_title === 'string' ? p.product_title.trim().slice(0, 240) : ''
    // Do not generate an untracked direct product link when the affiliate
    // API has not returned a usable promotion link.
    const url = approvedURL(p?.promotion_link, 'link')
    if (!id || !title || !url || seen.has(id)) continue
    const amount = safePrice(p.target_sale_price)
    const validCurrency = typeof p.target_sale_price_currency === 'string' && /^[A-Z]{3}$/.test(p.target_sale_price_currency)
      ? p.target_sale_price_currency : null
    const fallbackAmount = safePrice(p.sale_price)
    const fallbackCurrency = typeof p.sale_price_currency === 'string' && /^[A-Z]{3}$/.test(p.sale_price_currency)
      ? p.sale_price_currency : null
    const price = amount !== null && validCurrency ? amount : fallbackCurrency ? fallbackAmount : null
    const currency = amount !== null && validCurrency ? validCurrency : fallbackAmount !== null ? fallbackCurrency : null
    const feedback = typeof p.evaluate_rate === 'string' && /^(100(?:\.0+)?|\d{1,2}(?:\.\d+)?)%$/.test(p.evaluate_rate) ? p.evaluate_rate : null
    seen.add(id)
    products.push({ id, title, image: approvedURL(p.product_main_image_url, 'image'), price, currency, url, positiveFeedback: feedback })
  }
  if (rows.length && !products.length) throw new CatalogueError('untracked')
  const totalPages = Number(payload.total_page_no)
  const hasMore = Number.isInteger(totalPages) && totalPages > 0 ? page < totalPages : rows.length >= PAGE_SIZE
  return { products, page, hasMore: page < 100 && hasMore, currency: 'USD', fetchedAt: new Date().toISOString() }
}

async function requestCatalogue(query: CatalogueRequest): Promise<Catalogue> {
  const { key, secret, trackingId, protocol } = config()
  const params: Record<string, string> = {
    app_key: key,
    method: METHOD,
    timestamp: timestamp(protocol),
    sign_method: protocol === 'top' ? 'hmac' : 'sha256',
    format: 'json',
    v: '2.0',
    tracking_id: trackingId,
    target_currency: 'USD',
    target_language: 'EN',
    ship_to_country: query.country,
    page_no: String(query.page),
    page_size: String(PAGE_SIZE),
    sort: query.sort,
  }
  if (query.q) params.keywords = query.q
  params.sign = signParams(params, secret, protocol)
  const res = await fetch(protocol === 'top' ? TOP_ENDPOINT : SYNC_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', Accept: 'application/json' },
    body: new URLSearchParams(params),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  })
  if (!res.ok) throw new CatalogueError('upstream')
  return normaliseCatalogue(await res.json(), query.page)
}

// Bounded in-memory cache + coalescing to avoid repeated identical calls.
// Netlify instances can restart; no Supabase or persistent catalogue is required.
const cache = new Map<string, { data: Catalogue; expires: number }>()
const inFlight = new Map<string, Promise<Catalogue>>()
const CACHE_MS = 5 * 60 * 1000

export async function getCatalogue(query: CatalogueRequest): Promise<Catalogue> {
  config()
  const key = JSON.stringify(query)
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) return hit.data
  const existing = inFlight.get(key)
  if (existing) return existing
  if (inFlight.size >= 6) throw new CatalogueError('busy')
  const request = requestCatalogue(query).then(data => {
    if (cache.size >= 128) cache.delete(cache.keys().next().value!)
    cache.set(key, { data, expires: Date.now() + CACHE_MS })
    return data
  })
  inFlight.set(key, request)
  try { return await request } finally { inFlight.delete(key) }
}
