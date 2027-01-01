import type { AccountMode } from '../data/accountMode'

export function AccountSwitcher({ mode, onChange }: { mode: AccountMode; onChange: (mode: AccountMode) => void }) {
  return <div className="account-switcher">
    <div className="account-mode" role="group" aria-label="Account mode">
      {(['demo', 'real'] as const).map(value => <button key={value} type="button" aria-pressed={mode === value}
        onClick={() => onChange(value)}>{value === 'demo' ? 'Demo' : 'Real'}</button>)}
    </div>
    {mode === 'real' && <a className="button button-primary" href="#/add-money">Add money</a>}
  </div>
}