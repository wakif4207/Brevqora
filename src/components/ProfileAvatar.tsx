import { UserRound } from 'lucide-react'
import type { DemoProfile } from '../data/profile'
export function ProfileAvatar({ profile, large = false }: { profile: DemoProfile | null; large?: boolean }) {
  return <span className={'profile-avatar' + (large ? ' large' : '')}>
    {profile?.photo ? <img src={profile.photo} alt="" /> : profile?.displayName ? <span>{profile.displayName.slice(0, 2).toUpperCase()}</span> : <UserRound size={large ? 28 : 18} />}
  </span>
}