import type { ReactNode } from 'react'
import { DashboardNav } from './DashboardNav'
import type { DemoProfile } from '../data/profile'
import type { AccountMode } from '../data/accountMode'
export function WorkspaceLayout({ route, profile, mode, children }: { route: string; profile: DemoProfile | null; mode: AccountMode; children: ReactNode }) {
  return <div className={"dashboard-shell workspace-layout workspace-route-" + route}>
    <DashboardNav route={route} profile={profile} mode={mode} />
    <div className="workspace-content">{children}</div>
  </div>
}
