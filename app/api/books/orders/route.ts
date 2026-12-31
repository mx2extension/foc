import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  randomBytes,
  randomUUID,
  createHash,
} from 'node:crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Item = {
  id: string
  title: string
  author: string | null
  price: number
}

type Order = {
  reference: string
  buyer_email: string
  items: Item[]
  total: number | string
  currency: string
  status: 'pending' | 'paid'
  flutterwave_transaction_id?: string | null
}

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error('Server database configuration missing')
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

function publicDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !key) {
    throw new Error('Public catalogue configuration missing')
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

function hashToken(token: string) {
  return createHash('sha256')
    .update(token)
    .digest('hex')
}

function toKobo(value: unknown) {
  const number = Number(value)

  if (
    !Number.isFinite(number) ||
    number < 0 ||
    number > 9999999999.99
  ) {
    throw new Error('Invalid price')
  }

  return Math.round(number * 100)
}

function response(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}

function safeLink(value: unknown): string | null {
  if (typeof value !== 'string') return null

  try {
    const url = new URL(value)

    return url.protocol === 'https:'
      ? url.href
      : null
  } catch {
    return null
  }
}

function publicOrder(order: Order) {
  return {
    reference: order.reference,
    total: Number(order.total),
    status: order.status,
    items: order.items,
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>

  try {
    const parsed = await request.json()

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed)
    ) {
      return response(
        { error: 'Invalid request.' },
        400
      )
    }

    body = parsed
  } catch {
    return response(
      { error: 'Invalid request.' },
      400
    )
  }

  try {
    const supabase = db()

    // ==============================
    // CREATE GUEST ORDER
    // ==============================

    if (body.action === 'create') {
      const rawIds = body.bookIds

      const name =
        typeof body.name === 'string'
          ? body.name.trim()
          : ''

      const email =
        typeof body.email === 'string'
          ? body.email.trim().toLowerCase()
          : ''

      if (
        !name ||
        name.length > 120 ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ) {
        return response(
          {
            error:
              'Please enter your name and a valid email address.',
          },
          400
        )
      }

      if (
        !Array.isArray(rawIds) ||
        rawIds.length === 0 ||
        rawIds.length > 30 ||
        !rawIds.every(
          id =>
            typeof id === 'string' &&
            /^[a-zA-Z0-9_-]{1,100}$/.test(id)
        )
      ) {
        return response(
          { error: 'Invalid cart.' },
          400
        )
      }

     const ids = Array.from(new Set(rawIds as string[]))

      // Obtain authoritative prices from Supabase.

      const { data: books, error } = await publicDb()
        .from('books')
        .select('id,title,author,price')
        .in('id', ids)

      if (error) throw error

      if (!books || books.length !== ids.length) {
        return response(
          {
            error:
              'One or more books are no longer available. Please review your cart.',
          },
          409
        )
      }

      if (
        books.some(
          book =>
            book.price == null ||
            !Number.isFinite(Number(book.price)) ||
            Number(book.price) < 0
        )
      ) {
        return response(
          {
            error:
              'One or more books do not have a valid price.',
          },
          409
        )
      }

      const items: Item[] = books.map(book => ({
        id: String(book.id),
        title: book.title,
        author: book.author,
        price: toKobo(book.price) / 100,
      }))

      const total =
        items.reduce(
          (sum, item) => sum + toKobo(item.price),
          0
        ) / 100

      if (total > 9999999999.99) {
        return response(
          { error: 'Cart total is too large.' },
          400
        )
      }

      if (
        total > 0 &&
        (
          !process.env.FLW_SECRET_KEY ||
          !process.env.NEXT_PUBLIC_FLW_PUBLIC_KEY
        )
      ) {
        return response(
          {
            error:
              'Online payment is temporarily unavailable.',
          },
          503
        )
      }

      const reference = 'BOOK-' + randomUUID()

      const accessToken =
        randomBytes(32).toString('hex')

      const status =
        total === 0 ? 'paid' : 'pending'

      const { error: insertError } = await supabase
        .from('book_orders')
        .insert({
          reference,
          access_token_hash: hashToken(accessToken),

          buyer_name: name,
          buyer_email: email,

          items,
          total,
          currency: 'NGN',
          status,

          paid_at:
            status === 'paid'
              ? new Date().toISOString()
              : null,
        })

      if (insertError) throw insertError

      return response({
        reference,
        accessToken,
        total,
        status,
        items,
        name,
        email,
      })
    }

    // ==============================
    // VERIFY PAYMENT
    // ==============================

    if (body.action === 'verify') {
      const reference =
        typeof body.reference === 'string'
          ? body.reference
          : ''

      const accessToken =
        typeof body.accessToken === 'string'
          ? body.accessToken
          : ''

      if (
        !/^BOOK-[a-f0-9-]{36}$/i.test(reference) ||
        !/^[a-f0-9]{64}$/i.test(accessToken)
      ) {
        return response(
          { error: 'Invalid order details.' },
          400
        )
      }

      let { data: order, error } = await supabase
        .from('book_orders')
        .select(
          'reference,buyer_email,items,total,currency,status,flutterwave_transaction_id'
        )
        .eq('reference', reference)
        .eq(
          'access_token_hash',
          hashToken(accessToken)
        )
        .maybeSingle()

      if (error) throw error

      if (!order) {
        return response(
          { error: 'Order not found.' },
          404
        )
      }

      if (order.status !== 'paid') {
        const secret = process.env.FLW_SECRET_KEY

        if (!secret) {
          return response(
            {
              error:
                'Payment verification is temporarily unavailable.',
            },
            503
          )
        }

        const verification = await fetch(
          'https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=' +
            encodeURIComponent(reference),
          {
            headers: {
              Authorization: 'Bearer ' + secret,
              Accept: 'application/json',
            },

            cache: 'no-store',
            signal: AbortSignal.timeout(15000),
          }
        )

        if (verification.status === 404) {
          return response(publicOrder(order as Order))
        }

        if (!verification.ok) {
          return response(
            {
              error:
                'Unable to verify payment right now. Please check again shortly.',
            },
            502
          )
        }

        const result = await verification.json()
        const payment = result?.data

        if (
          result?.status !== 'success' ||
          payment?.status !== 'successful'
        ) {
          return response(
            publicOrder(order as Order)
          )
        }

        // Confirm all payment details.

        if (
          payment.tx_ref !== reference ||
          payment.currency !== 'NGN' ||
          toKobo(payment.amount) !==
            toKobo(order.total) ||
          !['string', 'number'].includes(
            typeof payment.id
          ) ||
          !payment.id ||
          String(
            payment.customer?.email || ''
          ).toLowerCase() !==
            order.buyer_email.toLowerCase()
        ) {
          console.error(
            'Book payment verification mismatch',
            reference
          )

          return response(
            {
              error:
                'Payment needs manual review. Keep your payment receipt.',
            },
            409
          )
        }

        const { error: updateError } = await supabase
          .from('book_orders')
          .update({
            status: 'paid',
            flutterwave_transaction_id:
              String(payment.id),

            paid_at: new Date().toISOString(),
          })
          .eq('reference', reference)
          .eq('status', 'pending')

        if (updateError) throw updateError

        const updated = await supabase
          .from('book_orders')
          .select(
            'reference,buyer_email,items,total,currency,status,flutterwave_transaction_id'
          )
          .eq('reference', reference)
          .single()

        if (updated.error || !updated.data) {
          throw (
            updated.error ||
            new Error('Order not found after payment')
          )
        }

        order = updated.data
      }

      if (order.status !== 'paid') {
        return response(publicOrder(order as Order))
      }

      // ==============================
      // DELIVER PURCHASED BOOKS
      // ==============================

      const items = order.items as Item[]

      const {
        data: downloads,
        error: downloadError,
      } = await supabase
        .from('books')
        .select('id,download_url')
        .in(
          'id',
          items.map(item => item.id)
        )

      if (downloadError) {
        console.error(
          'Book delivery lookup failed',
          reference,
          downloadError.message
        )

        return response({
          ...publicOrder(order as Order),

          downloads: items.map(item => ({
            id: item.id,
            title: item.title,
            url: null,
          })),
        })
      }

      const links = new Map(
        (downloads ?? []).map(book => [
          String(book.id),
          safeLink(book.download_url),
        ])
      )

      return response({
        ...publicOrder(order as Order),

        downloads: items.map(item => ({
          id: item.id,
          title: item.title,
          url: links.get(item.id) ?? null,
        })),
      })
    }

    return response(
      { error: 'Unknown order action.' },
      400
    )
  } catch (error) {
    console.error('Book order error:', error)

    return response(
      {
        error:
          'Unable to process your order right now. Please try again or contact support.',
      },
      500
    )
  }
}