import { ExpandableCards } from '../components/ExpandableCards'
import { Compass, Target, Workflow } from 'lucide-react'
const cards = [
  { icon: Workflow, title: 'Market workspace', summary: 'Charts and watchlists', body: 'Compare stocks and ETFs, inspect price charts and follow market updates.', href: '#/markets', link: 'Explore markets' },
  { icon: Target, title: 'Paper trading', summary: 'Practice with virtual cash', body: 'Track simulated positions, orders and portfolio allocation in the trading dashboard.', href: '#/trade', link: 'Open dashboard' },
  { icon: Compass, title: 'Market updates', summary: 'Recent headlines', body: 'Read recent market headlines from the connected news feed.', href: '#/updates', link: 'Read updates' },
]
export function AboutPage({ signedIn }: { signedIn: boolean }) {
  return <main className="workspace"><div className="page-heading"><div><h1>About Brevqora</h1><p>Market intelligence and paper trading in one workspace.</p></div></div>
    <ExpandableCards cards={signedIn ? cards : cards.map(card => card.href === '#/trade' ? { ...card, href: '#/signin', link: 'Sign in' } : card)} /></main>
}
