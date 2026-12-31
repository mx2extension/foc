import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function respond(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}

export async function GET(request: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const adminId = process.env.FOC_ADMIN_USER_ID

    if (!url || !anonKey || !serviceKey || !adminId) {
      return respond({ error: 'Server configuration incomplete.' }, 500)
    }

    const authorization = request.headers.get('authorization')

    if (!authorization?.startsWith('Bearer ')) {
      return respond({ error: 'Authentication required.' }, 401)
    }

    const token = authorization.slice(7)

    const authClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token)

    if (authError || !user) {
      return respond({ error: 'Invalid session.' }, 401)
    }

    if (user.id !== adminId) {
      return respond({ error: 'Administrator access denied.' }, 403)
    }

    const scope = request.nextUrl.searchParams.get('scope') || 'access'

    if (scope === 'access') {
      return respond({
        authorized: true,
        email: user.email,
      })
    }

    const admin = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })

    if (scope === 'overview') {
      const { data, error } = await admin.rpc('foc_admin_overview')

      if (error) {
        console.error('Admin overview:', error.message)
        return respond({ error: 'Unable to load statistics.' }, 500)
      }

      return respond({ stats: data })
    }

    if (scope !== 'books' && scope !== 'courses') {
      return respond({ error: 'Invalid request.' }, 400)
    }

    const table = scope === 'books' ? 'book_orders' : 'course_orders'

    const rawPage = Number(request.nextUrl.searchParams.get('page') || 1)

    const page =
      Number.isSafeInteger(rawPage) && rawPage > 0
        ? Math.min(rawPage, 10000)
        : 1

    const pageSize = 30
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, error, count } = await admin
      .from(table)
      .select(
        `
        reference,
        buyer_name,
        buyer_email,
        items,
        total,
        currency,
        status,
        flutterwave_transaction_id,
        created_at,
        paid_at
        `,
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .order('reference', { ascending: false })
      .range(from, to)

    if (error) {
      console.error('Admin orders:', error.message)
      return respond({ error: 'Unable to retrieve orders.' }, 500)
    }

    return respond({
      orders: data || [],
      total: count || 0,
      page,
      pageSize,
    })
  } catch (error) {
    console.error('Admin API error:', error)

    return respond({ error: 'An unexpected error occurred.' }, 500)
  }
}