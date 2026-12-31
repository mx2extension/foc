import { supabase } from '@/lib/supabase/client'

export class AdminRequestError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'AdminRequestError'
    this.status = status
  }
}

type Scope = 'access' | 'overview' | 'books' | 'courses'

export async function adminRequest<T = any>(
  scope: Scope,
  page = 1
): Promise<T> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession()

  if (error || !session?.access_token) {
    throw new AdminRequestError('Please log in.', 401)
  }

  const response = await fetch(
    `/api/admin/access?scope=${scope}&page=${page}`,
    {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new AdminRequestError(
      data.error || 'Request unsuccessful.',
      response.status
    )
  }

  return data
}

export async function adminLogout() {
  const { error } = await supabase.auth.signOut({
    scope: 'local',
  })

  if (error) {
    throw error
  }

  localStorage.removeItem('foc_admin')
}