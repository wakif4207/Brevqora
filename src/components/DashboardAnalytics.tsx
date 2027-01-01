import { useEffect, useMemo, useState } from 'react'
import { money } from '../data/markets'
import { TouchPriceChart } from './TouchPriceChart'

type Snapshot = { time: number; equity: number }
export type AllocationItem = { name: string; value: number }
const historyKey = 'brevqora-equity-history'
const seriesColors = ['var(--primary)', 'var(--gain)', 'var(--muted)', '#6479bd', '#a16caa', '#b48639']

function readHistory(): Snapshot[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(historyKey) ?? '[]')
    return Array.isArray(stored) ? stored.filter(p => Number.isFinite(p?.time) && Number.isFinite(p?.equity)).slice(-240) : []
  } catch { return [] }
}

export function EquityHistory({ equity }: { equity: number }) {
  const [history, setHistory] = useState<Snapshot[]>(readHistory)
  useEffect(() => {
    if (!Number.isFinite(equity)) return
    const current = readHistory()
    if (current.at(-1)?.equity === equity) { setHistory(current); return }
    const next = [...current, { time: Date.now(), equity }].slice(-240)
    try { localStorage.setItem(historyKey, JSON.stringify(next)) } catch { /* Storage may be unavailable. */ }
    setHistory(next)
  }, [equity])
  const points = useMemo(() => history.map(p => ({ date: new Date(p.time), price: p.equity })), [history])
  const labels = useMemo(() => points.map(p => p.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), [points])
  return <section className="panel dashboard-performance">
    <div className="panel-heading"><div><p className="eyebrow">Portfolio</p><h2>Equity over time</h2></div></div>
    <div className="workspace-price">{money(equity)}</div>
    {points.length > 1 ? <TouchPriceChart points={points} labels={labels} symbol="Portfolio equity" trading />
      : <div className="analytics-empty"><strong>Building your history</strong><span>Equity changes will appear here as your paper portfolio moves.</span></div>}
    <p className="chart-note">Recorded on this device</p>
  </section>
}

export function AllocationChart({ items, equity }: { items: AllocationItem[]; equity: number }) {
  const sorted = items.filter(item => item.value > 0).sort((a, b) => b.value - a.value)
  const visible = sorted.length > 5
    ? [...sorted.slice(0, 5), { name: 'Other', value: sorted.slice(5).reduce((sum, item) => sum + item.value, 0) }]
    : sorted
  const circumference = 2 * Math.PI * 72
  let offset = 0
  return <section className="panel allocation-panel" id="portfolio-allocation">
    <div className="panel-heading"><div><p className="eyebrow">Portfolio</p><h2>Asset allocation</h2></div></div>
    <div className="allocation-visual">
      <svg viewBox="0 0 180 180" role="img" aria-label="Portfolio allocation by value">
        <circle cx="90" cy="90" r="72" fill="none" stroke="var(--border)" strokeWidth="18" />
        {visible.map((item, i) => {
          const length = equity > 0 ? item.value / equity * circumference : 0
          const start = offset
          offset += length
          return <circle key={item.name} cx="90" cy="90" r="72" fill="none" stroke={seriesColors[i % seriesColors.length]}
            strokeWidth="18" strokeDasharray={length + ' ' + (circumference - length)} strokeDashoffset={-start} transform="rotate(-90 90 90)" />
        })}
        <text x="90" y="87" textAnchor="middle" className="donut-label">Assets</text>
        <text x="90" y="108" textAnchor="middle" className="donut-value">{visible.length}</text>
      </svg>
      <div className="allocation-legend">{visible.length ? visible.map((item, i) => <div key={item.name}>
        <i style={{ backgroundColor: seriesColors[i % seriesColors.length] }} />
        <span>{item.name}</span><strong>{(item.value / equity * 100).toFixed(1)}%</strong>
      </div>) : <span>No assets to allocate.</span>}</div>
    </div>
  </section>
}

export function clearEquityHistory() {
  try { localStorage.removeItem(historyKey) } catch { /* Storage may be unavailable. */ }
}