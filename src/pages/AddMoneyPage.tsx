import { Banknote, CreditCard, Landmark, Smartphone } from 'lucide-react'
import { useState } from 'react'

const methods = [
  { id: 'bank', label: 'Bank transfer', detail: 'Transfer from your bank account', icon: Landmark },
  { id: 'card', label: 'Debit card', detail: 'Fund using a supported debit card', icon: CreditCard },
  { id: 'wallet', label: 'Digital wallet', detail: 'Use a supported mobile wallet', icon: Smartphone },
] as const

export function AddMoneyPage() {
  const [method, setMethod] = useState<string>('bank')
  const [amount, setAmount] = useState('')
  const [notice, setNotice] = useState('')
  const valid = Number.isFinite(Number(amount)) && Number(amount) > 0
  return <main className="workspace funding-page">
    <div className="page-heading"><div><p className="eyebrow">Real account</p><h1>Add money</h1></div></div>
    <p className="funding-notice">Payment processing is not connected yet. No funds can be transferred from this page.</p>
    <section className="panel funding-panel">
      <div className="panel-heading"><h2>Funding method</h2><span className="status-chip"><Banknote size={16} /> $0.00 balance</span></div>
      <fieldset className="funding-methods"><legend>Choose a payment option</legend>
        {methods.map(({ id, label, detail, icon: Icon }) => <label className="funding-option" key={id}>
          <Icon size={22} /><span><strong>{label}</strong><small>{detail}</small></span>
          <input type="radio" name="funding-method" value={id} checked={method === id} onChange={() => { setMethod(id); setNotice('') }} />
        </label>)}
      </fieldset>
      <form className="funding-form" onSubmit={e => { e.preventDefault(); if (valid) setNotice((methods.find(item => item.id === method)?.label ?? 'Funding') + ' is unavailable until a payment provider is connected. No payment was made.') }}>
        <label htmlFor="funding-amount">Amount in USD</label>
        <input id="funding-amount" type="number" min="0.01" step="0.01" value={amount}
          onChange={e => { setAmount(e.target.value); setNotice('') }} placeholder="0.00" required />
        <button className="button button-primary" disabled={!valid} type="submit">Continue</button>
        {notice && <p className="service-error" role="status">{notice}</p>}
      </form>
    </section>
  </main>
}
