import { useState } from 'react'
import { Camera } from 'lucide-react'
import { Form } from '../components/ui/form'
import { Field, FieldLabel } from '../components/ui/field'
import { Input } from '../components/ui/input'
import { ProfileAvatar } from '../components/ProfileAvatar'
import { readProfile, type DemoProfile } from '../data/profile'

const empty: DemoProfile = { fullName: '', displayName: '', email: '', experience: '', goal: '' }
function imagePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const size = Math.min(1, 256 / Math.max(image.width, image.height))
        canvas.width = Math.max(1, Math.round(image.width * size)); canvas.height = Math.max(1, Math.round(image.height * size))
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Image processing unavailable')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/webp', .85))
      } catch (e) { reject(e) } finally { URL.revokeObjectURL(url) }
    }
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Unable to read image')) }
    image.src = url
  })
}
export function SignInPage({ profile, onSignIn, onSignOut }: { profile: DemoProfile | null; onSignIn: (p: DemoProfile) => void; onSignOut: () => void }) {
  const [mode, setMode] = useState<'signin' | 'create' | 'edit' | 'view'>(profile ? 'view' : 'signin')
  const [draft, setDraft] = useState<DemoProfile>(profile ?? empty)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  function changeMode(next: typeof mode) {
    setError(''); setMode(next); setDraft(next === 'edit' && profile ? { ...profile } : empty)
  }
  function update(key: keyof DemoProfile, value: string) { setDraft(p => ({ ...p, [key]: value })) }
  function submit() {
    if (mode === 'signin') {
      const saved = readProfile()
      if (!saved || saved.email.toLowerCase() !== email.trim().toLowerCase()) { setError('No matching profile on this device.'); return }
      onSignIn(saved); setMode('view'); setError(''); return
    }
    if (!draft.fullName.trim() || !draft.displayName.trim()) { setError('Enter your full name and display name.'); return }
    onSignIn({ ...draft, fullName: draft.fullName.trim(), displayName: draft.displayName.trim(), email: draft.email.trim() })
    setMode('view'); setError('')
  }
  const details: [string, string | undefined][] = profile ? [
    ['Full name', profile.fullName], ['Display name', profile.displayName], ['Email', profile.email],
    ['Phone', profile.phone], ['City', profile.city], ['Country', profile.country], ['Time zone', profile.timezone],
    ['Experience', profile.experience], ['Goal', profile.goal], ['Market interests', profile.interests], ['Risk preference', profile.riskPreference],
  ] : []
  return <main className={'workspace profile-page' + (!profile ? ' signin-layout' : '')}>
    <section className="panel signin-panel">
      {mode === 'view' && profile ? <>
        <div className="profile-heading"><ProfileAvatar profile={profile} large /><div><h1>{profile.displayName}</h1><p>{profile.email}</p></div></div>
        <dl className="profile-details">{details.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="profile-actions"><button className="button button-primary" onClick={() => changeMode('edit')}>Edit profile</button>
          <button className="button button-secondary" onClick={() => { onSignOut(); changeMode('signin') }}>Sign out</button></div>
      </> : <>
        <h1>{mode === 'edit' ? 'Edit profile' : mode === 'create' ? 'Create profile' : 'Sign in'}</h1>
        <Form onSubmit={e => { e.preventDefault(); submit() }}>
          {mode === 'signin' ? <Field name="email"><FieldLabel>Email</FieldLabel><Input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></Field> : <>
            {mode === 'edit' && <div className="photo-editor"><ProfileAvatar profile={draft} large />
              <label className="button button-secondary photo-upload"><Camera size={16} /> Change photo
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setError('Choose a PNG, JPEG or WebP image under 5 MB.'); return }
                  try { const photo = await imagePreview(file); update('photo', photo); setError('') } catch { setError('Unable to read that image. Try another file.') }
                }} />
              </label>
              {draft.photo && <button type="button" className="text-link" onClick={() => update('photo', '')}>Remove</button>}
            </div>}
            <Field name="fullName"><FieldLabel>Full name</FieldLabel><Input value={draft.fullName} onChange={e => update('fullName', e.target.value)} maxLength={80} required /></Field>
            <Field name="displayName"><FieldLabel>Display name</FieldLabel><Input value={draft.displayName} onChange={e => update('displayName', e.target.value)} maxLength={40} required /></Field>
            <Field name="email"><FieldLabel>Email</FieldLabel><Input type="email" autoComplete="email" value={draft.email} onChange={e => update('email', e.target.value)} required /></Field>
            {mode === 'edit' && <>
              <h2>Contact details</h2>
              {([['phone','Phone'], ['city','City'], ['country','Country'], ['timezone','Time zone']] as const).map(([key, label]) =>
                <Field key={key} name={key}><FieldLabel>{label}</FieldLabel><Input type={key === 'phone' ? 'tel' : 'text'} value={draft[key] ?? ''} maxLength={80} onChange={e => update(key, e.target.value)} /></Field>)}
              <h2>Trading preferences</h2>
              {([['experience','Trading experience',['Beginner','Intermediate','Experienced']], ['goal','Primary goal',['Explore markets','Practice trading','Track a portfolio']], ['riskPreference','Risk preference',['Conservative','Moderate','Aggressive']]] as const).map(([key, label, options]) =>
                <Field key={key}><FieldLabel>{label}</FieldLabel><select value={draft[key] ?? ''} onChange={e => update(key, e.target.value)}><option value="">Select an option</option>{options.map(o => <option key={o}>{o}</option>)}</select></Field>)}
              <Field name="interests"><FieldLabel>Market interests</FieldLabel><Input value={draft.interests ?? ''} maxLength={120} onChange={e => update('interests', e.target.value)} placeholder="Stocks, ETFs" /></Field>
            </>}
          </>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit">{mode === 'signin' ? 'Sign in' : mode === 'create' ? 'Create profile' : 'Save changes'}</button>
          <button className="button button-secondary" type="button" onClick={() => changeMode(mode === 'signin' ? 'create' : profile ? 'view' : 'signin')}>{mode === 'signin' ? 'Create a profile' : 'Cancel'}</button>
        </Form>
      </>}
    </section>
  </main>
}