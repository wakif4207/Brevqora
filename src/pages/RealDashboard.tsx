import { Banknote, Wallet } from 'lucide-react'

export function RealDashboard() {
  return <main className="workspace real-dashboard">
    <div className="page-heading"><div><p className="eyebrow">Real account</p><h1>Trading workspace</h1></div></div>
    <div className="account-summary dashboard-metrics">
      <div><Wallet size={19} /><small>Account equity</small><strong>$0.00</strong></div>
      <div><Banknote size={19} /><small>Available cash</small><strong>$0.00</strong></div>
      <div><Wallet size={19} /><small>Open positions</small><strong>0</strong></div>
    </div>
    <section className="panel real-empty"><h2>Fund your real account</h2>
      <p>Your real account has no funds or positions.</p>
      <a className="button button-primary" href="#/add-money">Add money</a>
    </section>
  </main>
}