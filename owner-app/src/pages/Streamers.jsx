import { useState } from 'react'
import { Pencil, Plus, Trash2, Tv } from 'lucide-react'
import * as session from '@backend'
import { useWatch } from '@/lib/hooks'
import { Avatar, Title } from '@/components/ui'
import { isHttps, linksToText, parseLinks, twitchLogin } from '@/lib/embeds'

const blank = { name: '', login: '', tagline: '', bio: '', schedule: '', avatarUrl: '', linksText: '', featured: false, order: 10 }

export default function Streamers({ run }) {
  const streamers = useWatch('streamers')
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const edit = (s) => setForm({ ...blank, ...s, linksText: linksToText(s.links) })
  const submit = async (e) => {
    e.preventDefault()
    const login = twitchLogin(form.login)
    if (!login) return setError('Enter the Twitch channel name or paste the twitch.tv link.')
    if (form.avatarUrl && !isHttps(form.avatarUrl)) return setError('The profile picture link must start with https://')
    const { linksText, ...rest } = form
    await run(session.saveStreamer({ ...rest, login, name: form.name.trim(), order: Number(form.order) || 10, links: parseLinks(linksText), addedAt: form.addedAt || Date.now() })
      .then(() => { setForm(null); setError('') }))
  }
  const remove = (s) => { if (confirm(`Remove ${s.name} from the site?`)) run(session.deleteStreamer(s.id)) }
  const sorted = [...streamers].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name))
  return (
    <>
      <Title sub="Add community streamers. Members watch them live on the Streams page." action={<button className="btn" onClick={() => setForm({ ...blank })}><Plus size={16} />Add streamer</button>}>Streamers</Title>
      {form && (
        <form onSubmit={submit} className="card mb-6 grid gap-3 sm:grid-cols-2">
          <h2 className="text-lg sm:col-span-2">{form.id ? 'Edit streamer' : 'New streamer'}</h2>
          <label className="text-sm">Display name<input className="input mt-1" required maxLength={40} value={form.name} onChange={set('name')} /></label>
          <label className="text-sm">Twitch channel or link<input className="input mt-1" required placeholder="fernstalker or twitch.tv/fernstalker" value={form.login} onChange={set('login')} /></label>
          <label className="text-sm">Tagline<input className="input mt-1" maxLength={80} placeholder="Evrima apex hunts and pack nights" value={form.tagline} onChange={set('tagline')} /></label>
          <label className="text-sm">Schedule<input className="input mt-1" maxLength={80} placeholder="Mon, Wed, Fri 19:00 SAST" value={form.schedule} onChange={set('schedule')} /></label>
          <label className="text-sm sm:col-span-2">Bio<textarea className="input mt-1" rows={3} maxLength={600} value={form.bio} onChange={set('bio')} /></label>
          <label className="text-sm">Profile picture link (optional)<input className="input mt-1" placeholder="https://…" value={form.avatarUrl} onChange={set('avatarUrl')} /></label>
          <label className="text-sm">Sort position (1 shows first)<input className="input mt-1" type="number" min="1" max="999" value={form.order} onChange={set('order')} /></label>
          <label className="text-sm sm:col-span-2">Links, one per line as <code>Label | https://link</code><textarea className="input mt-1" rows={3} placeholder="YouTube | https://youtube.com/@name" value={form.linksText} onChange={set('linksText')} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.featured} onChange={set('featured')} />Featured (shown first when nobody is live)</label>
          {error && <p role="alert" className="text-sm text-highlight sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2"><button className="btn">Save streamer</button><button type="button" className="btn-ghost" onClick={() => { setForm(null); setError('') }}>Cancel</button></div>
        </form>
      )}
      {sorted.length === 0 && !form && <p className="card text-muted">No streamers yet. Add the first one.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {sorted.map((s) => (
          <div key={s.id} className="card flex items-center gap-4">
            <Avatar user={{ displayName: s.name, avatarUrl: isHttps(s.avatarUrl) ? s.avatarUrl : '' }} size="size-12" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate text-lg">{s.name}{s.featured && <span className="badge">featured</span>}</p>
              <p className="flex items-center gap-1 truncate text-sm text-muted"><Tv size={13} />twitch.tv/{s.login}</p>
            </div>
            <button className="btn-ghost" aria-label={`Edit ${s.name}`} onClick={() => edit(s)}><Pencil size={14} /></button>
            <button className="btn-ghost" aria-label={`Remove ${s.name}`} onClick={() => remove(s)}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </>
  )
}
