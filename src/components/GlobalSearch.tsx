import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { useFeed } from '../data/marketFeed'

export function GlobalSearch({ signedIn = false }: { signedIn?: boolean }) {
  const { quotes } = useFeed()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const pages = [
    { label: 'Markets', detail: 'Workspace', href: '#/markets' },
    ...(signedIn ? [{ label: 'Dashboard', detail: 'Trading workspace', href: '#/trade' }, { label: 'Add money', detail: 'Real account funding', href: '#/add-money' }] : []),
    { label: 'Updates', detail: 'Market news', href: '#/updates' },
    { label: 'About', detail: 'Brevqora', href: '#about' },
    { label: signedIn ? 'Profile' : 'Sign in', detail: 'Your session', href: '#/signin' },
  ]
  const term = query.trim().toLowerCase()
  const results = [
    ...quotes.filter(q => (q.symbol + ' ' + q.name).toLowerCase().includes(term)).slice(0, 5)
      .map(q => ({ label: q.symbol, detail: q.name, href: '#/markets?symbol=' + q.symbol })),
    ...pages.filter(p => (p.label + ' ' + p.detail).toLowerCase().includes(term)),
  ].slice(0, 8)
  function close() { setOpen(false); setQuery(''); setActive(0); input.current?.blur() }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setOpen(true); input.current?.focus()
      }
      if (e.key === 'Escape') { setOpen(false); input.current?.blur() }
    }
    function outside(e: PointerEvent) { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', key); document.addEventListener('pointerdown', outside)
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside) }
  }, [])
  return <div className={'global-search' + (open ? ' is-open' : '')} ref={root}>
    <div className="global-search-box">
      <Search className="search-roll" size={18} aria-hidden="true" />
      <input ref={input} value={query} placeholder={open ? "Search markets…" : ""} aria-label="Search markets and pages"
        role="combobox" aria-expanded={open} aria-controls="global-search-results"
        aria-activedescendant={open && results[active] ? 'search-option-' + active : undefined}
        onFocus={() => setOpen(true)} onChange={e => { setQuery(e.target.value); setActive(0); setOpen(true) }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault(); setOpen(true); setActive(n => Math.max(0, Math.min(results.length - 1, n + (e.key === 'ArrowDown' ? 1 : -1))))
          }
          if (e.key === 'Enter' && results[active]) { e.preventDefault(); window.location.hash = results[active].href; close() }
        }} />
      {!open && !query && <span className="search-roll-text" aria-hidden="true"><span><b>Search markets…</b><b>Search AAPL…</b><b>Search updates…</b></span></span>}
      {open && query ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setActive(0); input.current?.focus() }}><X size={15} /></button> : <kbd>⌘ K</kbd>}
    </div>
    {open && <div className="search-results" id="global-search-results" role="listbox" aria-label="Search results">
      <div className="search-caption">{term ? 'Search results' : 'Quick access'}</div>
      {results.length ? results.map((r, i) => <a key={r.href} id={'search-option-' + i} role="option" aria-selected={i === active} href={r.href} onMouseEnter={() => setActive(i)} onClick={close}>
        <span><strong>{r.label}</strong><small>{r.detail}</small></span><ArrowUpRight size={15} />
      </a>) : <p>No matching markets or pages.</p>}
    </div>}
  </div>
}
