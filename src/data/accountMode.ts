export type AccountMode = 'demo' | 'real'

export function readAccountMode(): AccountMode {
  try { return sessionStorage.getItem('brevqora-account-mode') === 'real' ? 'real' : 'demo' } catch { return 'demo' }
}

export function saveAccountMode(mode: AccountMode) {
  try { sessionStorage.setItem('brevqora-account-mode', mode) } catch { /* Storage may be unavailable. */ }
}
