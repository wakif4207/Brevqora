import { ArrowRight, ArrowUpRight, BarChart3, Compass, Layers3, LineChart, ListFilter, ShieldCheck, Target, Workflow } from 'lucide-react'
import { Brand } from '../components/Brand'
import { MarketPreview } from '../components/MarketPreview'
import { TickerStrip } from '../components/TickerStrip'
import { ExpandableCards } from '../components/ExpandableCards'

const features = [
  { icon: LineChart, title: 'Market charts', text: 'Explore price action with interactive charts and focused market views.', href: '#/markets' },
  { icon: Layers3, title: 'Focused watchlists', text: 'Find the symbols that matter and move between instruments quickly.', href: '#/markets' },
  { icon: BarChart3, title: 'Paper trading', text: 'Practice decisions with virtual cash and track positions in one workspace.', href: '#/trade' },
]
const workflow = [
  { icon: Compass, title: 'Explore', summary: 'Find an instrument', body: 'Search by symbol or company and compare daily moves across the available stocks and ETFs.', href: '#/markets', link: 'Explore markets' },
  { icon: ListFilter, title: 'Analyze', summary: 'Inspect the chart', body: 'Select a symbol and inspect its chart. Sample ranges are illustrative, while connected quotes show session snapshots.', href: '#/markets', link: 'View charts' },
  { icon: Target, title: 'Practice', summary: 'Place a paper order', body: 'Choose a side and quantity, then hold to confirm a simulated order. Your paper positions stay on this device.', href: '#/trade', link: 'Launch demo' },
]
const about = [
  { icon: Workflow, title: 'One workspace', summary: 'A connected market view', body: 'Brevqora brings charts, watchlists, market headlines and paper trading together in a focused interface.', href: '#/markets', link: 'Explore workspace' },
  { icon: ShieldCheck, title: 'Practice first', summary: 'A transparent simulation', body: 'The trade demo uses virtual cash and local positions. It does not place real brokerage orders.', href: '#/trade', link: 'Open trade demo' },
  { icon: Target, title: 'Clear information', summary: 'Designed for quick reading', body: 'Readable financial numerals, responsive layouts and light and dark themes help you follow the market on any screen.', href: '#/updates', link: 'Read updates' },
]
export function LandingPage({ signedIn }: { signedIn: boolean }) {
  const publicCards = <T extends { href: string; link: string }>(cards: T[]) => signedIn ? cards : cards.map(card => card.href === '#/trade' ? { ...card, href: '#/signin', link: 'Sign in' } : card)
  return <>
    <main>
      <section className="hero" id="markets">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="shell hero-inner">
          <div className="hero-copy">
            <h1>See the market<br />with clarity.</h1>
            <p>Brevqora brings market data, focused watchlists and portfolio insights into one clear trading workspace.</p>
            <div className="hero-actions">
              <a className="button button-primary" href={signedIn ? '#/trade' : '#/signin'}>{signedIn ? 'Open dashboard' : 'Sign in'} <ArrowRight size={18} /></a>
              <a className="button button-secondary" href="#/markets">Explore markets <ArrowUpRight size={16} /></a>
            </div>
          </div>
          <div className="hero-preview"><MarketPreview /></div>
        </div>
      </section>
      <TickerStrip />
      <section className="features-section reveal" id="features">
        <div className="shell grid-12">
          <div className="section-intro"><h2>Tools for a clearer view.</h2><p>Explore the workspace, one decision at a time.</p></div>
          <div className="feature-list">
            {features.map(({ icon: Icon, title, text, href }) => <article className="feature" key={title}>
              <span className="feature-icon"><Icon size={23} /></span>
              <h3>{title}</h3><p>{text}</p><a href={!signedIn && href === '#/trade' ? '#/signin' : href}>{!signedIn && href === '#/trade' ? 'Sign in' : 'Explore'} <ArrowRight size={15} /></a>
            </article>)}
          </div>
        </div>
      </section>
      <section className="card-section reveal" id="workflow">
        <div className="shell"><div className="card-section-heading"><h2>How the workspace works</h2><p>Move from discovery to practice in three steps.</p></div>
          <ExpandableCards cards={publicCards(workflow)} /></div>
      </section>
      <section className="card-section about-section reveal" id="about">
        <div className="shell"><div className="card-section-heading"><h2>About Brevqora</h2><p>A market workspace built for independent exploration.</p></div>
          <ExpandableCards cards={publicCards(about)} /></div>
      </section>
    </main>
    <footer className="site-footer"><div className="shell footer-inner"><Brand footer /><span>© {new Date().getFullYear()} Brevqora</span><a href="#top">Back to top ↑</a></div></footer>
  </>
}
