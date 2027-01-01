import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useFeed } from '../data/marketFeed'
import { formatChange, type Market } from '../data/markets'
import { MarketShowcase } from '../components/MarketShowcase'
import { AnimatedPrice } from '../components/AnimatedPrice'
import { FeedStatus } from '../components/FeedConnection'
import { usePhone } from '../utils/usePhone'
import { VirtualList } from '../components/VirtualList'

function MarketDetail({ market, range, setRange, connected, canTrade, compact = false }: {
  market: Market; range: string; setRange: (r: string) => void; connected: boolean; canTrade: boolean; compact?: boolean
}) {
  return <section className={compact ? 'inline-market-detail' : 'panel chart-panel'} aria-label={market.symbol + ' chart details'}>
    <div className="panel-heading"><div><p className="eyebrow">{market.kind}</p><h2>{market.symbol} · {market.name}</h2></div>
      {compact && canTrade && <a className="button button-secondary compact-trade" href={'#/trade?symbol=' + market.symbol}>Trade</a>}</div>
    <div className="workspace-price"><AnimatedPrice value={market.price} /> <span className={market.change >= 0 ? 'gain' : 'loss'}>{formatChange(market.change)}</span></div>
    <MarketShowcase key={market.symbol} market={market} range={range} />
    <div className="range-controls" aria-label="Chart time range">{['1D','1W','1M','1Y','ALL'].map(r =>
      <button key={r} aria-pressed={range === r} onClick={() => setRange(r)}>{r}</button>)}</div>
    {!compact && <><p className="chart-note">{connected ? 'Recorded quote snapshots · available history only' : 'Illustrative price history'}</p>
      {canTrade && <a className="button button-primary" href={'#/trade?symbol=' + market.symbol}>Trade</a>}</>}
  </section>
}
export function MarketsPage({ initialSymbol, canTrade }: { initialSymbol?: string; canTrade: boolean }) {
  const phone = usePhone()
  const { quotes, connected, loading, error } = useFeed()
  const [selected, setSelected] = useState<string | null>(initialSymbol ?? (phone ? null : 'AAPL'))
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('All')
  const [range, setRange] = useState('1D')
  const ranked = useMemo(() => [...quotes].filter(q => (kind === 'All' || q.kind === kind) && (q.symbol + ' ' + q.name).toLowerCase().includes(query.toLowerCase())).sort((a, b) => b.change - a.change), [quotes, query, kind])
  const market = quotes.find(q => q.symbol === selected) ?? quotes[0]
  function select(symbol: string) { setSelected(previous => phone && previous === symbol ? null : symbol); setRange('1D') }
  return <main className="workspace shell">
    <div className="page-heading"><div><p className="eyebrow">Market workspace</p><h1>Explore markets</h1><p>Compare stocks and ETFs ranked by daily percentage change.</p></div>
      {connected && <span className="status-chip"><i /> Quote snapshots</span>}</div>
    <FeedStatus />
    <div className="workspace-grid">
      <section className="panel list-panel">
        <div className="panel-heading"><h2>Top instruments</h2><span>{ranked.length} results</span></div>
        <div className="list-filters"><label className="search-field"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search symbol or name" /></label>
          <select aria-label="Filter instrument type" value={kind} onChange={e => setKind(e.target.value)}><option>All</option><option>Stock</option><option>ETF</option></select></div>
        {loading && !connected && !error ? <div className="skeleton-list" aria-label="Loading quotes">{[1,2,3,4].map(n => <div className="shimmer" key={n} />)}</div> :
          <div className="instrument-list">
            {ranked.length ? <VirtualList key={query + ':' + kind} items={ranked} itemKey={q => q.symbol} estimate={58}
              label="Instruments" onNavigate={q => select(q.symbol)} renderItem={q => <div className="instrument-item">
              <button className="instrument-row" aria-pressed={selected === q.symbol} aria-expanded={phone ? selected === q.symbol : undefined} onClick={() => select(q.symbol)}>
                <span className="symbol-avatar" style={{ backgroundColor: q.color }}>{q.initials}</span>
                <span className="symbol-name"><strong>{q.symbol}</strong><small>{q.name} · {q.kind}</small></span>
                <span className="row-numbers"><strong><AnimatedPrice value={q.price} /></strong><small className={q.change >= 0 ? 'gain' : 'loss'}>{formatChange(q.change)}</small></span>
              </button>
              {phone && selected === q.symbol && <MarketDetail market={q} range={range} setRange={setRange} connected={connected} canTrade={canTrade} compact />}
            </div>} /> : <p className="empty-state">No instruments match your search.</p>}
          </div>}
      </section>
      {!phone && market && <MarketDetail market={market} range={range} setRange={setRange} connected={connected} canTrade={canTrade} />}
    </div>
  </main>
}
