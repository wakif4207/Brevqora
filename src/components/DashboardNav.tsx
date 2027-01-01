import { useEffect, useRef, useState } from 'react'
import { Activity, BarChart3, ClipboardList, Info, LayoutDashboard, Newspaper, PanelLeftOpen, Wallet, X } from 'lucide-react'
import { ProfileAvatar } from './ProfileAvatar'
import type { DemoProfile } from '../data/profile'
import { usePhone } from '../utils/usePhone'
import type { AccountMode } from '../data/accountMode'
export function DashboardNav({ route, profile, mode }: { route: string; profile: DemoProfile | null; mode: AccountMode }) {
  const phone = usePhone()
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open && phone && !dialog.current?.open) dialog.current?.showModal()
    if ((!open || !phone) && dialog.current?.open) dialog.current.close()
  }, [open, phone])
  const links = [
    { label: 'Dashboard', route: 'trade', icon: LayoutDashboard },
    { label: 'Markets', route: 'markets', icon: Activity },
    { label: 'Updates', route: 'updates', icon: Newspaper },
    { label: 'About', route: 'about', icon: Info },
  ]
  const nav = <aside className="dashboard-sidebar" aria-label="Workspace navigation">
    <div className="sidebar-heading">Workspace</div>
    {links.map(({ label, route: target, icon: Icon }) => <a key={target} href={'#/' + target}
      className={route === target ? 'sidebar-active' : ''} aria-current={route === target ? 'page' : undefined}><Icon size={18} /> {label}</a>)}
    <div className="sidebar-heading">Trading</div>
    {mode === 'real' ? <a href="#/add-money" className={route === 'add-money' ? 'sidebar-active' : ''}><Wallet size={18} /> Add money</a> :
    [{ label: 'Order ticket', id: 'order-ticket', icon: BarChart3 }, { label: 'Allocation', id: 'portfolio-allocation', icon: Wallet }, { label: 'Activity', id: 'account-activity', icon: ClipboardList }].map(({ label, id, icon: Icon }) =>
      <a key={id} href={'#/trade?section=' + id}><Icon size={18} /> {label}</a>)}
    <div className="sidebar-heading">Preferences</div>
    <a href="#/signin" className={route === 'signin' ? 'sidebar-active' : ''} aria-current={route === 'signin' ? 'page' : undefined}>
      <ProfileAvatar profile={profile} /> {profile?.displayName ?? 'Profile'}
    </a>
  </aside>
  if (!phone) return nav
  return <>
    <button className="workspace-menu-trigger" type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <PanelLeftOpen size={18} /> Workspace <span>{links.find(l => l.route === route)?.label ?? 'Profile'}</span>
    </button>
    <dialog className="workspace-drawer" ref={dialog} onClose={() => setOpen(false)} onClick={e => {
      if (e.target === e.currentTarget || (e.target instanceof Element && e.target.closest('a'))) setOpen(false)
    }}>
      <div className="drawer-heading"><strong>Workspace</strong><button type="button" aria-label="Close workspace navigation" onClick={() => setOpen(false)}><X size={20} /></button></div>
      {nav}
    </dialog>
  </>
}
