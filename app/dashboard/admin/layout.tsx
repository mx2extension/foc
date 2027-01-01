'use client'

import AdminShell from '@/components/AdminShell'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import {
  adminRequest,
  AdminRequestError,
} from '@/lib/admin-client'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()

  const [verifiedPath, setVerifiedPath] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    setError('')

    async function verifyAdmin() {
      try {
        await adminRequest('access')

        if (active) {
          setVerifiedPath(pathname)
        }
      } catch (err) {
        if (!active) return

        setVerifiedPath('')

        if (
          err instanceof AdminRequestError &&
          (err.status === 401 || err.status === 403)
        ) {
          router.replace('/admin-login')
        } else {
          setError('Unable to verify administrator access.')
        }
      }
    }

    verifyAdmin()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setVerifiedPath('')
        router.replace('/admin-login')
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [router, pathname])

  if (error) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4 px-6">
        <p className="text-sm text-muted">{error}</p>

        <button
          onClick={() => window.location.reload()}
          className="btn-secondary"
        >
          Try again
        </button>
      </div>
    )
  }

  if (verifiedPath !== pathname) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center">

        <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />

        <p className="text-sm text-muted">
          Verifying administrator access...
        </p>

      </div>
    )
  }

  return <AdminShell>{children}</AdminShell>
}