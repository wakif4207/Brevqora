import { useState } from 'react'
import { Activity } from 'lucide-react'
import { markets, formatChange, money } from '../data/markets'
import { useFeed } from '../data/marketFeed'
import { AnimatedPrice } from './AnimatedPrice'
import { MarketShowcase } from './MarketShowcase'

const ranges = ['1D', '1W', '1M', '1Y', 'ALL']
export function MarketPreview() {
  const feed = useFeed()
  const [symbol, setSymbol] = useState('AAPL')
  const [range, setRange] = useState('1D')
  const instruments = feed.connected ? feed.quotes : markets
  const selected = instruments.find(m => m.symbol === symbol) ?? instruments[0]
  if (!selected) return null
  return <section className="market-preview" aria-label="Interactive market preview">
    <div className="preview-header">
      <div className="preview-title"><Activity size={18} /> Market overview</div>
      {feed.connected && <span className="demo-status"><i /> Quotes updated</span>}
    </div>
    <div className="preview-chart">
      <div className="chart-heading"><div>
        <div className="instrument-label">{selected.name} <span>·</span> {selected.symbol}</div>
        <div className="chart-price"><AnimatedPrice value={selected.price} /> <span className={selected.change >= 0 ? 'gain' : 'loss'}>{formatChange(selected.change)}</span></div>
      </div></div>
      <MarketShowcase key={selected.symbol} market={selected} range={range} />
      {feed.connected ? <p className="chart-note">Recorded quote snapshots</p> :
        <div className="range-controls" aria-label="Chart time range">
          {ranges.map(item => <button key={item} type="button" aria-pressed={range === item} onClick={() => setRange(item)}>{item}</button>)}
        </div>}
    </div>
    <div className="watchlist">
      <div className="watchlist-heading"><span>Watchlist</span></div>
      {instruments.slice(0, 3).map(market => <button className="watch-row" key={market.symbol} type="button" aria-pressed={selected.symbol === market.symbol} onClick={() => setSymbol(market.symbol)}>
        <span className="symbol-avatar" style={{ backgroundColor: market.color }}>{market.initials}</span>
        <span className="symbol-name"><strong>{market.symbol}</strong><small>{market.name}</small></span>
        <span className="row-price">{money(market.price)}</span>
        <span className={market.change >= 0 ? 'gain row-change' : 'loss row-change'}>{formatChange(market.change)}</span>
      </button>)}
    </div>
  </section>
}
