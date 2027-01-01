import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { InteractionLayer } from '../components/InteractionLayer'
import { Header } from '../components/Header'
import { WorkspaceLayout } from '../components/WorkspaceLayout'
import { FeedProvider } from '../data/marketFeed'
import { activeProfile, endProfileSession, saveProfile, type DemoProfile } from '../data/profile'
import { LandingPage } from './LandingPage'
import { MarketsPage } from './MarketsPage'
import { TradePage } from './TradePage'
import { UpdatesPage } from './UpdatesPage'
import { SignInPage } from './SignInPage'
import { AboutPage } from './AboutPage'
import { AccountSwitcher } from '../components/AccountSwitcher'
import { readAccountMode, saveAccountMode, type AccountMode } from '../data/accountMode'
import { AddMoneyPage } from './AddMoneyPage'
import { RealDashboard } from './RealDashboard'

function initialTheme() {
  try { return localStorage.getItem('brevqora-theme') === 'dark' } catch { return false }
}
function readScroll(): Record<string, number> {
  try { return JSON.parse(sessionStorage.getItem('brevqora-scroll') ?? '{}') ?? {} } catch { return {} }
}
export function App() {
  const [dark, setDark] = useState(initialTheme)
  const [hash, setHash] = useState(window.location.hash)
  const [profile, setProfile] = useState<DemoProfile | null>(activeProfile)
  const [mode, setMode] = useState<AccountMode>(readAccountMode)
  const current = useRef(window.location.hash)
  const scroll = useRef(readScroll())
  useEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    let frame = 0
    function remember() {
      if (location.hash !== current.current) return
      scroll.current[current.current] = window.scrollY
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0
        try { sessionStorage.setItem('brevqora-scroll', JSON.stringify(scroll.current)) } catch { /* Storage may be unavailable. */ }
      })
    }
    function onHash() { current.current = location.hash; setHash(location.hash) }
    window.addEventListener('scroll', remember, { passive: true }); window.addEventListener('hashchange', onHash)
    return () => { history.scrollRestoration = previous; cancelAnimationFrame(frame); window.removeEventListener('scroll', remember); window.removeEventListener('hashchange', onHash) }
  }, [])
  useLayoutEffect(() => {
    const section = new URLSearchParams(hash.split('?')[1] ?? '').get('section')
    if (section && ['order-ticket','portfolio-allocation','account-activity'].includes(section)) {
      document.getElementById(section)?.scrollIntoView({ behavior: 'instant' }); return
    }
    const saved = scroll.current[hash]
    if (typeof saved === 'number') window.scrollTo({ top: saved, behavior: 'instant' })
    else if (hash && !hash.startsWith('#/') && hash !== '#top') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
    } else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('brevqora-theme', dark ? 'dark' : 'light') } catch { /* Storage may be unavailable. */ }
  }, [dark])
  const route = hash.startsWith('#/') ? hash.slice(2).split('?')[0] : 'home'
  const requestedSymbol = new URLSearchParams(hash.split('?')[1] ?? '').get('symbol')
  const symbol = requestedSymbol ?? 'AAPL'
  const effectiveRoute = !profile && ['trade', 'add-money'].includes(route) ? 'signin' : route
  useEffect(() => {
    if (profile && route === 'add-money' && mode !== 'real') {
      setMode('real'); saveAccountMode('real')
    }
  }, [profile, route, mode])
  function changeMode(next: AccountMode) {
    setMode(next); saveAccountMode(next)
    if (next === 'demo' && route === 'add-money') window.location.hash = '#/trade'
  }
  function signIn(p: DemoProfile) {
    saveProfile(p); setProfile(p)
    if (!profile) window.location.hash = '#/trade'
  }
  function signOut() {
    endProfileSession(); setProfile(null); setMode('demo'); saveAccountMode('demo'); window.location.hash = '#/signin'
  }
  const content = effectiveRoute === 'markets' ? <MarketsPage key={requestedSymbol ?? "markets"} initialSymbol={requestedSymbol ?? undefined} canTrade={!!profile} /> :
    effectiveRoute === 'trade' ? mode === 'real' ? <RealDashboard /> : <TradePage key={symbol} initialSymbol={symbol} /> :
    effectiveRoute === 'add-money' ? <AddMoneyPage /> :
    effectiveRoute === 'updates' ? <UpdatesPage /> :
    effectiveRoute === 'about' ? <AboutPage signedIn={!!profile} /> :
    effectiveRoute === 'signin' ? <SignInPage profile={profile} onSignIn={signIn} onSignOut={signOut} /> : <LandingPage signedIn={!!profile} />
  const workspace = !!profile && effectiveRoute !== 'home'
  return <FeedProvider><div className="site" id="top">
    <InteractionLayer /><Header name={profile?.displayName ?? ''} dark={dark} onTheme={() => setDark(v => !v)} />
    {profile && <div className="account-bar"><AccountSwitcher mode={mode} onChange={changeMode} /></div>}
    {workspace ? <WorkspaceLayout route={effectiveRoute} profile={profile} mode={mode}>{content}</WorkspaceLayout> : <div className="public-content">{content}</div>}
  </div></FeedProvider>
}
