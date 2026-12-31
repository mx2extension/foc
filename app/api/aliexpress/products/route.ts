import { NextResponse } from 'next/server'
import { CatalogueError, getCatalogue } from '@/lib/aliexpress-affiliate'
import { COUNTRIES } from '@/lib/aliexpress-countries'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_CACHE = { 'Cache-Control': 'no-store' }
const SORTS = new Set(['LAST_VOLUME_DESC', 'SALE_PRICE_ASC', 'SALE_PRICE_DESC'])
const COUNTRY_CODES = new Set(COUNTRIES.map(([code]) => code))

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const q = (params.get('q') || '').trim().replace(/\s+/g, ' ')
  const country = (params.get('country') || 'NG').toUpperCase()
  const rawPage = params.get('page') || '1'
  const page = Number(rawPage)
  const sort = params.get('sort') || 'LAST_VOLUME_DESC'
  if (q.length > 80 || !COUNTRY_CODES.has(country) || !/^\d+$/.test(rawPage) || !Number.isSafeInteger(page) || page < 1 || page > 100 || !SORTS.has(sort)) {
    return NextResponse.json({ error: 'INVALID_QUERY', message: 'Please check your search filters.' }, { status: 400, headers: NO_CACHE })
  }
  try {
    const result = await getCatalogue({ q, country, page, sort })
    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=120' },
    })
  } catch (error) {
    const kind = error instanceof CatalogueError ? error.kind : 'upstream'
    // Do not return or log credentials, signed parameters or upstream payloads.
    if (kind === 'configuration') return NextResponse.json({ error: 'NOT_CONFIGURED', message: 'International shopping is not available yet.' }, { status: 503, headers: NO_CACHE })
    if (kind === 'busy') return NextResponse.json({ error: 'BUSY', message: 'The shop is busy. Please try again shortly.' }, { status: 503, headers: NO_CACHE })
    if (kind === 'untracked') return NextResponse.json({ error: 'NO_TRACKED_LINKS', message: 'Products are temporarily unavailable.' }, { status: 502, headers: NO_CACHE })
    return NextResponse.json({ error: 'UPSTREAM_UNAVAILABLE', message: 'AliExpress products are temporarily unavailable.' }, { status: 502, headers: NO_CACHE })
  }
}
