import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

type Request = { url?: string; method?: string }
type Response = { statusCode: number; setHeader: (name: string, value: string) => void; end: (body: string) => void }
type Point = { time: number; value: number }
type Quote = { c: number; dp: number; pc: number }
type QuoteCache = { at: number; quotes: { symbol: string; price: number; change: number; previousClose: number; history: Point[] }[] }
const symbols = ['AAPL','NVDA','MSFT','TSLA','AMZN','GOOGL','META','AMD','SPY','QQQ']

function marketEndpoints(key: string): Plugin {
  const histories = new Map<string, Point[]>()
  let cache: QuoteCache | null = null
  let pending: Promise<QuoteCache> | null = null
  let newsCache: { at: number; data: unknown[] } | null = null
  let newsPending: Promise<unknown[]> | null = null
  async function news(): Promise<unknown[]> {
    if (newsCache && Date.now() - newsCache.at < 60000) return newsCache.data
    if (newsPending) return newsPending
    newsPending = (async () => {
      const url = new URL('https://finnhub.io/api/v1/news')
      url.searchParams.set('category', 'general'); url.searchParams.set('token', key)
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
      if (!response.ok) throw new Error('News unavailable')
      const data: unknown = await response.json()
      const articles = Array.isArray(data) ? data.slice(0, 24) : []
      newsCache = { at: Date.now(), data: articles }
      return articles
    })()
    try { return await newsPending } finally { newsPending = null }
  }
  async function quotes() {
    if (cache && Date.now() - cache.at < 15000) return cache
    if (pending) return pending
    pending = (async () => {
      const results = await Promise.all(symbols.map(async symbol => {
        try {
          const url = new URL('https://finnhub.io/api/v1/quote')
          url.searchParams.set('symbol', symbol); url.searchParams.set('token', key)
          const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
          if (!response.ok) return null
          const q = await response.json() as Quote
          if (!(q.c > 0) || !Number.isFinite(q.dp) || !(q.pc > 0)) return null
          const time = Math.floor(Date.now() / 1000)
          const previous = histories.get(symbol) ?? []
          const history = [...previous.filter(p => p.time < time), { time, value: q.c }].slice(-240)
          histories.set(symbol, history)
          return { symbol, price: q.c, change: q.dp, previousClose: q.pc, history }
        } catch { return null }
      }))
      const valid = results.filter((q): q is NonNullable<typeof q> => q !== null)
      if (!valid.length) throw new Error('Quotes unavailable')
      cache = { at: Date.now(), quotes: valid }
      return cache
    })()
    try { return await pending } finally { pending = null }
  }
  const handler = async (request: unknown, response: unknown, next: () => void) => {
    const req = request as Request
    const res = response as Response
    const path = req.url?.split('?')[0]
    if (path !== '/api/updates' && path !== '/api/quotes') return next()
    res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', path === '/api/quotes' ? 'public, max-age=5' : 'public, max-age=60')
    if (req.method !== 'GET') { res.statusCode = 405; res.end(JSON.stringify({ error: 'Method not allowed' })); return }
    if (!key) { res.statusCode = 503; res.end(JSON.stringify({ error: 'Market service is not configured' })); return }
    try {
      if (path === '/api/quotes') { res.end(JSON.stringify(await quotes())); return }
      res.end(JSON.stringify(await news()))
    } catch { res.statusCode = 502; res.end(JSON.stringify({ error: 'Market service unavailable' })) }
  }
  return { name: 'brevqora-market-data', configureServer(server) { server.middlewares.use(handler) },
    configurePreviewServer(server) { server.middlewares.use(handler) } }
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  return { plugins: [react(), tailwindcss(), marketEndpoints(env.FINNHUB_NEWS_API_KEY ?? '')] }
})
