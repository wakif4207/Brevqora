import { useMemo, useState } from 'react'
import { LineChart, Line, Grid, XAxis, ChartTooltip } from '@bklit/ui'
import { money, type Market } from '../data/markets'
import { TouchPriceChart } from './TouchPriceChart'
import { usePhone } from '../utils/usePhone'

export function MarketShowcase({ market, range, trading = false }: { market: Market; range: string; trading?: boolean }) {
  const phone = usePhone()
  const [inspect, setInspect] = useState<number | null>(null)
  const data = useMemo(() => {
    const scale = Math.max(0, ['1D','1W','1M','1Y','ALL'].indexOf(range))
    const duration = [86400000, 7 * 86400000, 30 * 86400000, 365 * 86400000, Infinity][scale]
    const end = market.history?.at(-1)?.time ?? 0
    const raw = market.history?.length
      ? market.history.filter(p => (end - p.time) * 1000 <= duration).map(p => ({ date: new Date(p.time * 1000), price: p.value }))
      : market.trend.map((p, i, all) => ({
        date: new Date(Date.UTC(2026, 0, 5, 9, 30) + (range === '1D' ? 6.5 * 3600000 : Number.isFinite(duration) ? duration : 730 * 86400000) * i / Math.max(1, all.length - 1)),
        price: Number((market.price * (1 + (p - all[all.length - 1] + Math.sin(i * .8) * scale * .6) / 1000)).toFixed(2)),
      }))
    const high = Math.max(...raw.map(p => p.price)) + .01
    return raw.map(p => ({ ...p, offset: p.price - high }))
  }, [market, range])
  const live = !!market.history?.length
  const labels = useMemo(() => data.map(p => live
    ? p.date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })
    : range === '1D' ? p.date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
      : p.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })), [data, live, range])
  const index = inspect === null ? null : Math.min(inspect, data.length - 1)
  const point = index === null ? null : data[index]
  return <div className="bklit-showcase" aria-label={market.symbol + ' price chart'}>
    {trading && data.length > 0 && <div className="chart-stats">
      <div><span>First</span><strong>{money(data[0].price)}</strong></div>
      <div><span>High</span><strong>{money(Math.max(...data.map(p => p.price)))}</strong></div>
      <div><span>Low</span><strong>{money(Math.min(...data.map(p => p.price)))}</strong></div>
      <div><span>Last</span><strong>{money(data[data.length - 1].price)}</strong></div>
    </div>}
    {phone || trading ? <TouchPriceChart points={data} labels={labels} symbol={market.symbol} trading={trading} /> : data.length > 1 ? <LineChart data={data} aspectRatio="3 / 1" className="showcase-chart" yDomainTween={false}>
      <Grid horizontal />
      <Line dataKey="offset" stroke="var(--primary)" fadeEdges={false} animate={false} showHighlight />
      <XAxis labels={labels} />
      <ChartTooltip content={({ point: p }) => <span className="chart-tooltip-price">{money(Number(p.price))}</span>} />
    </LineChart> : <div className="chart-wait"><strong>{data[0] ? money(data[0].price) : '—'}</strong><span>Waiting for the next quote snapshot.</span></div>}
    {!phone && !trading && data.length > 1 && <div className="chart-inspector">
      <label>Inspect price <input type="range" min="0" max={data.length - 1} value={index ?? data.length - 1}
        onFocus={() => setInspect(data.length - 1)} onBlur={() => setInspect(null)} onChange={e => setInspect(Number(e.target.value))} /></label>
      {point && <output>{money(point.price)} · {labels[index!]}</output>}
    </div>}
  </div>
}