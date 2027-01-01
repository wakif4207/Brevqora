import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { markets, type Market, type PricePoint } from './markets'
import { publicResource } from './publicResource'

export type NewsItem = { id: number; headline: string; source: string; datetime: number; url: string; summary: string }
type RemoteQuote = { symbol: string; price: number; change: number; previousClose: number; history: PricePoint[] }
type Feed = {
  quotes: Market[]; connected: boolean; loading: boolean; error: string; updated: number | null; refresh: () => void
}
const FeedContext = createContext<Feed | null>(null)
export function useFeed() {
  const feed = useContext(FeedContext)
  if (!feed) throw new Error('Market feed is unavailable')
  return feed
}
function mergePoints(previous: PricePoint[], incoming: PricePoint[]) {
  const points = new Map<number, number>()
  for (const p of [...previous, ...incoming]) if (Number.isFinite(p.time) && p.value > 0) points.set(p.time, p.value)
  return [...points].sort((a, b) => a[0] - b[0]).slice(-240).map(([time, value]) => ({ time, value }))
}
function savedHistory(): Record<string, PricePoint[]> {
  try { return JSON.parse(localStorage.getItem('brevqora-quote-history') ?? '{}') ?? {} } catch { return {} }
}
export function FeedProvider({ children }: { children: ReactNode }) {
  const [quotes, setQuotes] = useState<Market[]>(markets)
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(location.protocol !== 'file:')
  const [error, setError] = useState('')
  const [updated, setUpdated] = useState<number | null>(null)
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision(n => n + 1), [])
  useEffect(() => {
    if (location.protocol === 'file:') { setLoading(false); return }
    let active = true
    async function load() {
      setLoading(true)
      try {
        const data = await publicResource<{ at: number; quotes: RemoteQuote[] }>('/api/quotes', 10000, revision > 0)
        if (!Array.isArray(data.quotes) || !data.quotes.length) throw new Error('No quotes were returned.')
        if (!active) return
        const stored = savedHistory()
        const next = markets.filter(m => data.quotes.some(q => q.symbol === m.symbol)).map(m => {
          const q = data.quotes.find(item => item.symbol === m.symbol)
          if (!q) return m
          const history = mergePoints(Array.isArray(stored[m.symbol]) ? stored[m.symbol] : [], q.history ?? [])
          stored[m.symbol] = history
          return { ...m, price: q.price, change: q.change, previousClose: q.previousClose, history }
        })
        try { localStorage.setItem('brevqora-quote-history', JSON.stringify(stored)) } catch { /* Storage may be unavailable. */ }
        setQuotes(next); setConnected(true); setUpdated(data.at); setError('')
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Market quotes are unavailable.')
      } finally { if (active) setLoading(false) }
    }
    void load()
    const timer = window.setInterval(refresh, 15000)
    return () => { active = false; window.clearInterval(timer) }
  }, [revision, refresh])
  return <FeedContext.Provider value={{ quotes, connected, loading, error, updated, refresh }}>{children}</FeedContext.Provider>
}
