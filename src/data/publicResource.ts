type Entry = { expires: number; data: unknown }
const cache = new Map<string, Entry>()
const pending = new Map<string, Promise<unknown>>()
const waiting: Array<() => void> = []
let active = 0
const concurrency = 2

async function acquire() {
  if (active >= concurrency) await new Promise<void>(resolve => waiting.push(resolve))
  else active++
}
function release() {
  const next = waiting.shift()
  if (next) next()
  else active--
}
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Only for the app's public, read-only market endpoints.
export function publicResource<T>(url: '/api/quotes' | '/api/updates', ttl: number, refresh = false): Promise<T> {
  const existing = pending.get(url)
  if (existing) return existing as Promise<T>
  let entry = cache.get(url)
  if (!entry) {
    try {
      const saved = JSON.parse(sessionStorage.getItem('brevqora-public:' + url) ?? 'null') as Entry | null
      if (saved && Number.isFinite(saved.expires)) { entry = saved; cache.set(url, saved) }
    } catch { /* Storage may be unavailable. */ }
  }
  if (!refresh && entry && entry.expires > Date.now()) return Promise.resolve(entry.data as T)
  const request = (async () => {
    await acquire()
    try {
      for (let attempt = 0; ; attempt++) {
        try {
          const response = await fetch(url, { cache: refresh ? 'reload' : 'default' })
          if (!response.ok) {
            if ((response.status === 429 || response.status >= 500) && attempt < 2) {
              await delay(400 * 2 ** attempt + Math.random() * 150); continue
            }
            throw new Error('Market service is temporarily unavailable.')
          }
          const data: unknown = await response.json()
          const next = { data, expires: Date.now() + ttl }
          cache.set(url, next)
          try { sessionStorage.setItem('brevqora-public:' + url, JSON.stringify(next)) } catch { /* Storage may be unavailable. */ }
          return data
        } catch (error) {
          if (error instanceof TypeError && attempt < 2) { await delay(400 * 2 ** attempt + Math.random() * 150); continue }
          throw error
        }
      }
    } finally { release() }
  })()
  pending.set(url, request)
  void request.finally(() => pending.delete(url)).catch(() => {})
  return request as Promise<T>
}
