import { useEffect, useState } from 'react'
import { ArrowUpRight, ChartNoAxesCombined, ClipboardList, Wallet } from 'lucide-react'
import { formatChange, markets, money } from '../data/markets'
import { useFeed } from '../data/marketFeed'
import { FeedStatus } from '../components/FeedConnection'
import { AnimatedPrice } from '../components/AnimatedPrice'
import { MarketShowcase } from '../components/MarketShowcase'
import { AllocationChart, EquityHistory, clearEquityHistory } from '../components/DashboardAnalytics'
import { WatchSparkline } from '../components/WatchSparkline'
import { HoldConfirm } from '../components/HoldConfirm'
import { Form } from '../components/ui/form'
import { Field, FieldLabel } from '../components/ui/field'
import { Input } from '../components/ui/input'

type Order = { id: number; symbol: string; side: 'Buy' | 'Sell'; quantity: number; price: number }
type Account = { cash: number; positions: Record<string, number>; orders: Order[] }
const initial: Account = { cash: 100000, positions: {}, orders: [] }
function readAccount(): Account {
  try {
    const value = JSON.parse(localStorage.getItem('brevqora-paper-account') ?? 'null')
    return value && Number.isFinite(value.cash) && value.positions && Array.isArray(value.orders) ? value : initial
  } catch { return initial }
}
export function TradePage({ initialSymbol = 'AAPL' }: { initialSymbol?: string }) {
  const { quotes, connected } = useFeed()
  const [account, setAccount] = useState<Account>(readAccount)
  const [symbol, setSymbol] = useState(initialSymbol)
  const [quantity, setQuantity] = useState('1')
  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy')
  const [message, setMessage] = useState('')
  const [resetConfirm, setResetConfirm] = useState(false)
  const [tab, setTab] = useState<'Positions' | 'Orders'>('Orders')
  const [range, setRange] = useState('1D')
  const [historyVersion, setHistoryVersion] = useState(0)
  const market = quotes.find(q => q.symbol === symbol) ?? quotes[0] ?? markets[0]
  const count = Number(quantity)
  const total = count * market.price
  const positions = Object.entries(account.positions).filter(([, n]) => n > 0)
  const value = positions.reduce((sum, [s, n]) => sum + n * (quotes.find(q => q.symbol === s)?.price ?? markets.find(q => q.symbol === s)?.price ?? 0), 0)
  const equity = account.cash + value
  const pnl = equity - 100000
  const allocation = [
    { name: 'Cash', value: account.cash },
    ...positions.map(([s, n]) => ({ name: s, value: n * (quotes.find(q => q.symbol === s)?.price ?? markets.find(q => q.symbol === s)?.price ?? 0) })),
  ]
  useEffect(() => { try { localStorage.setItem('brevqora-paper-account', JSON.stringify(account)) } catch { /* Storage may be unavailable. */ } }, [account])
  function execute() {
    if (!Number.isSafeInteger(count) || count < 1 || count > 100000) { setMessage('Enter a whole quantity between 1 and 100,000.'); return }
    const held = account.positions[market.symbol] ?? 0
    if (side === 'Buy' && total > account.cash) { setMessage('Insufficient paper cash.'); return }
    if (side === 'Sell' && count > held) { setMessage('You do not hold enough shares to sell.'); return }
    const direction = side === 'Buy' ? 1 : -1
    setAccount({ cash: account.cash - direction * total, positions: { ...account.positions, [market.symbol]: held + direction * count },
      orders: [{ id: Date.now(), symbol: market.symbol, side, quantity: count, price: market.price }, ...account.orders] })
    setMessage(side + ' order simulated for ' + count + ' ' + market.symbol + ' shares.')
  }
  return <main className="workspace dashboard">
    <div className="page-heading"><div><p className="eyebrow">Paper trading</p><h1>Trading workspace</h1><p>Practice with virtual cash and track your positions.</p></div><span className="status-chip"><i />{connected ? 'Finnhub quotes' : 'Sample prices'}</span></div>
    <FeedStatus /><div className="account-summary dashboard-metrics">
      <div><Wallet size={19} /><small>Paper equity</small><strong>{money(equity)}</strong></div>
      <div><Wallet size={19} /><small>Available cash</small><strong>{money(account.cash)}</strong></div>
      <div><ChartNoAxesCombined size={19} /><small>Change from starting equity</small><strong className={pnl >= 0 ? 'gain' : 'loss'}>{pnl >= 0 ? '+' : ''}{money(pnl)}</strong></div>
      <div><ClipboardList size={19} /><small>Open positions</small><strong>{positions.length}</strong></div>
    </div>
    <div className="dashboard-grid">
      <section className="panel dashboard-chart">
        <div className="panel-heading"><div><p className="eyebrow">{market.kind ?? 'Instrument'}</p><h2>{market.symbol} · {market.name}</h2></div>
          <a className="icon-link" href={'#/markets?symbol=' + market.symbol} aria-label="Open market details"><ArrowUpRight size={19} /></a></div>
        <div className="workspace-price"><AnimatedPrice value={market.price} /> <span className={market.change >= 0 ? 'gain' : 'loss'}>{formatChange(market.change)}</span></div>
        <MarketShowcase key={market.symbol} market={market} range={range} trading />
        <div className="range-controls">{['1D','1W','1M','1Y','ALL'].map(r => <button key={r} aria-pressed={range === r} onClick={() => setRange(r)}>{r}</button>)}</div>
        <p className="chart-note">{connected ? 'Recorded quote snapshots · available history only' : 'Illustrative price history'}</p>
      </section>
      <section className="panel order-panel" id="order-ticket"><h2>Order ticket</h2>
        <Form onSubmit={e => e.preventDefault()}>
          <Field><FieldLabel>Instrument</FieldLabel><select value={market.symbol} onChange={e => { setSymbol(e.target.value); setMessage('') }}>{quotes.map(q => <option key={q.symbol} value={q.symbol}>{q.symbol} · {q.name}</option>)}</select></Field>
          <div className="side-controls">{(['Buy','Sell'] as const).map(s => <button type="button" key={s} aria-pressed={side === s} onClick={() => { setSide(s); setMessage('') }}>{s}</button>)}</div>
          <Field className="quantity-field"><FieldLabel>Shares</FieldLabel>
            <div className="quantity-control">
              <button className="quantity-step" type="button" aria-label="Decrease shares" disabled={count <= 1}
                onClick={() => setQuantity(String(Math.max(1, Math.floor(count || 1) - 1)))}>−</button>
              <Input type="number" min="1" max="100000" step="1" value={quantity} onChange={e => setQuantity(e.target.value)} required />
              <button className="quantity-step" type="button" aria-label="Increase shares" disabled={count >= 100000}
                onClick={() => setQuantity(String(Math.min(100000, Math.max(0, Math.floor(count || 0)) + 1)))}>+</button>
            </div>
          </Field>
          <div className="order-total"><span>Estimated value</span><strong>{money(Number.isFinite(total) ? total : 0)}</strong></div>
          <HoldConfirm label={'Hold to ' + side.toLowerCase()} onConfirm={execute} />
          {message && <p role="status" className="order-message">{message}</p>}
        </Form>
      </section>
      <EquityHistory key={historyVersion} equity={equity} />
      <AllocationChart items={allocation} equity={equity} />
      <section className="panel dashboard-watch"><div className="panel-heading"><h2>Watchlist</h2><a className="text-link" href="#/markets">Markets <ArrowUpRight size={14} /></a></div>
        {quotes.slice(0, 6).map(q => <button className="instrument-row" key={q.symbol} aria-pressed={market.symbol === q.symbol} onClick={() => { setSymbol(q.symbol); setMessage('') }}>
          <span className="symbol-avatar" style={{ backgroundColor: q.color }}>{q.initials}</span><span className="symbol-name"><strong>{q.symbol}</strong><small>{q.name}</small></span>
          <WatchSparkline values={q.history?.length ? q.history.map(p => p.value) : connected ? [] : q.trend} positive={q.change >= 0} />
          <span className="row-numbers"><strong>{money(q.price)}</strong><small className={q.change >= 0 ? 'gain' : 'loss'}>{formatChange(q.change)}</small></span>
        </button>)}
      </section>
      <section className="panel history-panel" id="account-activity"><div className="panel-heading"><h2>Account activity</h2>
        <button className="button button-secondary" type="button" onClick={() => setResetConfirm(!resetConfirm)}>{resetConfirm ? 'Cancel' : 'Reset demo'}</button></div>
        {resetConfirm && <div className="reset-confirm"><span>Clear this paper account and restore $100,000?</span>
          <button className="button button-secondary" type="button" onClick={() => { clearEquityHistory(); setHistoryVersion(v => v + 1); setAccount(initial); setResetConfirm(false); setMessage('Paper account reset.') }}>Confirm reset</button></div>}
        <div className="range-controls">{(['Positions','Orders'] as const).map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
        {tab === 'Positions' ? positions.length ? positions.map(([s, n]) => <div className="history-row" key={s}><strong>{s}</strong><span>{n} shares held</span></div>) : <p className="chart-note">No positions yet. Simulate a buy to add one.</p> :
          account.orders.length ? <div className="event-table-wrap"><table className="event-table">
            <thead><tr><th>Time</th><th>Instrument</th><th>Side</th><th>Shares</th><th>Price</th></tr></thead>
            <tbody>{account.orders.slice(0, 20).map((o, i) => <tr key={o.id + '-' + i}>
              <td>{new Date(o.id).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
              <td><strong>{o.symbol}</strong></td><td><span className={'event-side ' + (o.side === 'Buy' ? 'gain' : 'loss')}>{o.side}</span></td>
              <td>{o.quantity}</td><td>{money(o.price)}</td>
            </tr>)}</tbody>
          </table></div> : <p className="chart-note">No simulated orders yet.</p>}
      </section>
    </div>
  </main>
}