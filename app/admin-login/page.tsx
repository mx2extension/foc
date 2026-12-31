'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { adminRequest } from '@/lib/admin-client'

export default function AdminLogin() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let active = true

    localStorage.removeItem('foc_admin')

    adminRequest('access')
      .then(() => {
        if (active) router.replace('/dashboard/admin')
      })
      .catch(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
    }
  }, [router])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()

    if (loading) return

    setLoading(true)
    setError('')

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        })

      if (loginError) {
        throw new Error('Invalid credentials. Access denied.')
      }

      try {
        await adminRequest('access')
      } catch {
        await supabase.auth.signOut({ scope: 'local' })
        throw new Error('Administrator access could not be verified.')
      }

      setPassword('')
      router.replace('/dashboard/admin')
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-5 py-20 sm:py-32">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <img
            src="https://res.cloudinary.com/drnrbfltr/image/upload/v1782561824/5b840287-582b-4833-a671-b7701bc87206.png"
            alt="FindOneCampus"
            className="mx-auto w-16 h-16 rounded-full object-contain mb-5"
          />

          <p className="text-primary font-semibold text-sm mb-4">
            FindOneCampus
          </p>

          <h1 className="serif text-4xl sm:text-5xl mb-3">
            Admin <span className="gradient-text">Access.</span>
          </h1>

          <p className="text-sm text-muted">
            Authorized personnel only.
          </p>
        </div>

        <div className="premium-card p-6 sm:p-8">

          {checking ? (
            <div className="py-12 text-center text-muted text-sm">
              <i className="fas fa-spinner fa-spin mr-2" />
              Checking session...
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium mb-2"
                >
                  Email address
                </label>

                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder="Administrator email"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium mb-2"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input !pr-12"
                    placeholder="Enter password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
                  >
                    <i
                      className={`fas ${
                        showPassword ? 'fa-eye-slash' : 'fa-eye'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-red-500 text-sm"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center !py-3.5 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Sign in
                    <i className="fas fa-arrow-right text-xs" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <Link
          href="/"
          className="mt-8 flex items-center justify-center gap-2 text-sm text-muted hover:text-primary transition"
        >
          <i className="fas fa-arrow-left text-xs" />
          Return to FindOneCampus
        </Link>

      </div>
    </main>
  )
}