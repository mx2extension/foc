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
  instructor: string | null
  price: number
}

type Order = {
  reference: string
  buyer_email: string
  items: Item[]
  total: number | string
  currency: string
  status: 'pending' | 'paid'
}

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL

  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error(
      'Server database configuration missing'
    )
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
    throw new Error(
      'Catalogue configuration missing'
    )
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
    value == null ||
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

function publicOrder(order: Order) {
  return {
    reference: order.reference,
    total: Number(order.total),
    status: order.status,
    items: order.items,
  }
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
    // CREATE COURSE ORDER
    // ==============================

    if (body.action === 'create') {
      const rawIds = body.courseIds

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
              'Please enter a valid name and email address.',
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
          { error: 'Invalid course cart.' },
          400
        )
      }

      const ids = Array.from(
        new Set(rawIds as string[])
      )

      // Obtain actual course prices from Supabase.

      const { data: courses, error } =
        await publicDb()
          .from('courses')
          .select('id,title,instructor,price')
          .in('id', ids)

      if (error) throw error

      if (!courses || courses.length !== ids.length) {
        return response(
          {
            error:
              'One or more courses are no longer available.',
          },
          409
        )
      }

      if (
        courses.some(
          course =>
            course.price == null ||
            !Number.isFinite(Number(course.price)) ||
            Number(course.price) < 0
        )
      ) {
        return response(
          {
            error:
              'One or more courses have an invalid price.',
          },
          409
        )
      }

      const items: Item[] = courses.map(course => ({
        id: String(course.id),
        title: course.title,
        instructor: course.instructor,
        price: toKobo(course.price) / 100,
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

      const reference = 'COURSE-' + randomUUID()

      const accessToken =
        randomBytes(32).toString('hex')

      const status =
        total === 0 ? 'paid' : 'pending'

      const { error: insertError } = await supabase
        .from('course_orders')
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
    // VERIFY COURSE PAYMENT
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
        !/^COURSE-[a-f0-9-]{36}$/i.test(reference) ||
        !/^[a-f0-9]{64}$/i.test(accessToken)
      ) {
        return response(
          { error: 'Invalid order details.' },
          400
        )
      }

      let { data: order, error } = await supabase
        .from('course_orders')
        .select(
          'reference,buyer_email,items,total,currency,status'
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
          { error: 'Course order not found.' },
          404
        )
      }

      if (order.status !== 'paid') {
        const secret = process.env.FLW_SECRET_KEY

        if (!secret) {
          return response(
            {
              error:
                'Payment verification is unavailable.',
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
          return response(
            publicOrder(order as Order)
          )
        }

        if (!verification.ok) {
          return response(
            {
              error:
                'Payment could not be verified. Please check again shortly.',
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

        // Never trust a browser payment callback alone.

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
            'Course payment verification mismatch',
            reference
          )

          return response(
            {
              error:
                'Payment requires manual review. Keep your receipt.',
            },
            409
          )
        }

        const { error: updateError } =
          await supabase
            .from('course_orders')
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
          .from('course_orders')
          .select(
            'reference,buyer_email,items,total,currency,status'
          )
          .eq('reference', reference)
          .single()

        if (updated.error || !updated.data) {
          throw (
            updated.error ||
            new Error('Order could not be updated')
          )
        }

        order = updated.data
      }

      if (order.status !== 'paid') {
        return response(
          publicOrder(order as Order)
        )
      }

      // ==============================
      // RELEASE COURSE MATERIALS
      // ==============================

      const items = order.items as Item[]

      // Read optional video_url and pdf_url
      // only after successful payment.

      const {
        data: materials,
        error: materialError,
      } = await supabase
        .from('courses')
        .select('*')
        .in(
          'id',
          items.map(item => item.id)
        )

      if (materialError) {
        console.error(
          'Course material lookup failed:',
          reference,
          materialError.message
        )

        return response({
          ...publicOrder(order as Order),

          materials: items.map(item => ({
            id: item.id,
            title: item.title,
            videoUrl: null,
            pdfUrl: null,
          })),
        })
      }

      const courseMap = new Map(
        (materials ?? []).map(course => [
          String(course.id),
          course,
        ])
      )

      return response({
        ...publicOrder(order as Order),

        materials: items.map(item => {
          const course = courseMap.get(item.id)

          return {
            id: item.id,
            title: item.title,
            videoUrl: safeLink(course?.video_url),
            pdfUrl: safeLink(course?.pdf_url),
          }
        }),
      })
    }

    return response(
      { error: 'Unknown order action.' },
      400
    )
  } catch (error) {
    console.error('Course order error:', error)

    return response(
      {
        error:
          'Unable to process your order. Please try again or contact support.',
      },
      500
    )
  }
}