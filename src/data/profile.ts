export type DemoProfile = {
  fullName: string; displayName: string; email: string; experience: string; goal: string
  photo?: string; phone?: string; city?: string; country?: string; timezone?: string
  interests?: string; riskPreference?: string
}
const profileKey = 'brevqora-local-profile'
const sessionKey = 'brevqora-profile-active'
export function readProfile(): DemoProfile | null {
  try {
    const p = JSON.parse(localStorage.getItem(profileKey) ?? 'null') as DemoProfile | null
    return p?.fullName && p.displayName && p.email ? p : null
  } catch { return null }
}
export function activeProfile() {
  try { return sessionStorage.getItem(sessionKey) === 'yes' ? readProfile() : null } catch { return null }
}
export function saveProfile(profile: DemoProfile) {
  try { localStorage.setItem(profileKey, JSON.stringify(profile)); sessionStorage.setItem(sessionKey, 'yes') } catch { /* Storage may be unavailable. */ }
}
export function endProfileSession() {
  try { sessionStorage.removeItem(sessionKey) } catch { /* Storage may be unavailable. */ }
}