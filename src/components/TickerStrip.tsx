import { TrendingUp } from 'lucide-react'
import { indices } from '../data/markets'

export function TickerStrip() {
  return <section className="ticker-strip" aria-label="Illustrative market indices">
    <div className="shell ticker-inner">
      <div className="ticker-label"><span className="ticker-icon"><TrendingUp size={18} /></span><span>Market snapshot<small>Demo data</small></span></div>
      {indices.map((index, i) => <div className="ticker-item" key={index.symbol}>
        <div><strong>{index.symbol}</strong><span className="ticker-value">{index.value}</span></div>
        <span className="gain ticker-change">{index.change}</span>
        <svg viewBox="0 0 65 26" className="ticker-spark" aria-hidden="true">
          <polyline points={i === 1 ? '1,23 8,17 14,20 20,14 26,16 32,10 38,13 44,8 50,10 56,5 64,3' : '1,22 8,18 14,20 20,14 26,17 32,12 38,15 44,8 50,10 56,6 64,4'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>)}
    </div>
  </section>
}
