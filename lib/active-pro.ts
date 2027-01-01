/** Existing undated manual grants remain active. Dated memberships expire on read. */
export function isActivePro(provider: {membership?: string | null; membership_expires_at?: string | null}, now = Date.now()) {
  if (provider.membership !== 'pro') return false
  if (!provider.membership_expires_at) return true
  const expires = Date.parse(provider.membership_expires_at)
  return Number.isFinite(expires) && expires > now
}
