import { useEffect, useRef, useState } from 'react'
import { Menu, Moon, Sun, X, ArrowUpRight, UserRound } from 'lucide-react'
import { Brand } from './Brand'
import { GlobalSearch } from './GlobalSearch'
export function Header({ dark, onTheme, name }: { dark: boolean; onTheme: () => void; name: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [phone, setPhone] = useState(() => window.matchMedia('(max-width: 700px)').matches)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 700px)')
    const change = () => { setPhone(media.matches); setMenuOpen(false) }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape' && menuOpen) { setMenuOpen(false); menuButton.current?.focus() }
      if (phone && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setMenuOpen(true)
        requestAnimationFrame(() => header.current?.querySelector<HTMLInputElement>('.global-search input')?.focus())
      }
    }
    function outside(e: PointerEvent) { if (!header.current?.contains(e.target as Node)) setMenuOpen(false) }
    window.addEventListener('keydown', key); document.addEventListener('pointerdown', outside)
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside) }
  }, [menuOpen, phone])
  const links = [['Markets', '#/markets'], ...(name ? [['Dashboard', '#/trade']] : []), ['Updates', '#/updates'], ['About', name ? '#/about' : '#about']]
  return <header className="site-header" ref={header}>
    <div className="header-inner">
      <Brand href={name ? "#/trade" : "#top"} />
      <nav id="main-navigation" className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
        {phone && menuOpen && <GlobalSearch signedIn={!!name} />}
        {links.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
        <a className="mobile-signin" href="#/signin" onClick={() => setMenuOpen(false)}>{name ? 'Profile' : 'Sign in'} <UserRound size={16} /></a>
      </nav>
      <div className="header-right">
        {!phone && <GlobalSearch signedIn={!!name} />}
        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={onTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
          <a className="button button-primary header-cta" href="#/signin">{name ? 'Profile' : 'Sign in'} <ArrowUpRight size={16} /></a>
          <button ref={menuButton} className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="main-navigation">{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </div>
    </div>
  </header>
}
