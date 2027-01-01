import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Newspaper, RefreshCw } from 'lucide-react'
import type { NewsItem } from '../data/marketFeed'
import { publicResource } from '../data/publicResource'
import { VirtualList } from '../components/VirtualList'

function NewsGrid({ articles }: { articles: NewsItem[] }) {
  const columnsAtWidth = () => window.innerWidth <= 620 ? 1 : window.innerWidth <= 960 ? 2 : 3
  const [columns, setColumns] = useState(columnsAtWidth)
  useEffect(() => {
    const resize = () => setColumns(columnsAtWidth())
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const rows = useMemo(() => Array.from({ length: Math.ceil(articles.length / columns) }, (_, i) => articles.slice(i * columns, (i + 1) * columns)), [articles, columns])
  return <VirtualList key={columns} items={rows} itemKey={row => row.map(item => item.id).join('-')} estimate={240} label="Market headlines"
    renderItem={row => <div className="news-grid virtual-news-row" style={{ gridTemplateColumns: 'repeat(' + columns + ', minmax(0, 1fr))' }}>
      {row.map(item => <article className="panel news-item" key={item.id}>
        <div className="news-meta"><Newspaper size={16} /> {item.source} · {new Date(item.datetime * 1000).toLocaleDateString()}</div>
        <h2>{item.headline}</h2><p>{item.summary}</p>
        {/^https?:\/\//.test(item.url) && <a className="text-link" href={item.url} target="_blank" rel="noreferrer">Read article <ArrowUpRight size={15} /></a>}
      </article>)}
    </div>} />
}

export function UpdatesPage() {
  const [articles, setArticles] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All sources')
  const load = useCallback(async (refresh = false) => {
    setLoading(true); setError('')
    try {
      if (location.protocol === 'file:') throw new Error('News requires the connected Vite server.')
      const data: unknown = await publicResource('/api/updates', 60000, refresh)
      if (!Array.isArray(data)) throw new Error('The news service returned an unexpected response.')
      setArticles(data.filter((n): n is NewsItem => !!n && typeof n.headline === 'string' && typeof n.url === 'string' && typeof n.datetime === 'number' && typeof n.source === 'string').slice(0, 24))
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load headlines.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])
  const sources = [...new Set(articles.map(n => n.source))]
  const visible = filter === 'All sources' ? articles : articles.filter(n => n.source === filter)
  return <main className="workspace shell">
    <div className="page-heading"><div><p className="eyebrow">Market briefing</p><h1>Updates</h1><p>Latest market headlines, with sources and publication times.</p></div>
      <button className="button button-secondary" disabled={loading} onClick={() => { setFilter('All sources'); void load(true) }}><RefreshCw size={16} /> Refresh</button></div>
    {error && <div className="service-error" role="alert"><span>{error}</span><button className="button button-secondary" onClick={() => void load(true)}>Retry</button></div>}
    {loading && !articles.length ? <div className="news-grid" role="status" aria-label="Loading headlines">{[1,2,3].map(n => <div className="panel news-skeleton" key={n}><div className="shimmer" /><div className="shimmer" /><div className="shimmer" /></div>)}</div> :
      visible.length ? <>
        <div className="news-filters"><label>Source <select value={filter} onChange={e => setFilter(e.target.value)}><option>All sources</option>{sources.map(s => <option key={s}>{s}</option>)}</select></label></div>
        <NewsGrid key={filter} articles={visible} />
      </> : !error && <div className="panel empty-state"><Newspaper size={28} /><h2>No headlines loaded</h2><button className="button button-secondary" onClick={() => void load()}>Retry</button></div>}
  </main>
}
