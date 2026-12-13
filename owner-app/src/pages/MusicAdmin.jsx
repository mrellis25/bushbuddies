import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import * as session from '@backend'
import { useWatch } from '@/lib/hooks'
import { Avatar, Title } from '@/components/ui'
import { embedFor, isHttps, linksToText, parseLinks, parseTracks, tracksToText } from '@/lib/embeds'

const blank = { name: '', genre: '', bio: '', imageUrl: '', linksText: '', tracksText: '', order: 10 }

export default function MusicAdmin({ run }) {
  const artists = useWatch('artists')
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const edit = (a) => setForm({ ...blank, ...a, linksText: linksToText(a.links), tracksText: tracksToText(a.tracks) })
  const tracks = form ? parseTracks(form.tracksText) : []
  const submit = async (e) => {
    e.preventDefault()
    if (form.imageUrl && !isHttps(form.imageUrl)) return setError('The artist picture link must start with https://')
    const { linksText, tracksText, ...rest } = form
    await run(session.saveArtist({ ...rest, name: form.name.trim(), order: Number(form.order) || 10, links: parseLinks(linksText), tracks, addedAt: form.addedAt || Date.now() })
      .then(() => { setForm(null); setError('') }))
  }
  const remove = (a) => { if (confirm(`Remove ${a.name} and their tracks?`)) run(session.deleteArtist(a.id)) }
  const sorted = [...artists].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name))
  return (
    <>
      <Title sub="Add artists and tracks. Members play them on the Music page." action={<button className="btn" onClick={() => setForm({ ...blank })}><Plus size={16} />Add artist</button>}>Music</Title>
      {form && (
        <form onSubmit={submit} className="card mb-6 grid gap-3 sm:grid-cols-2">
          <h2 className="text-lg sm:col-span-2">{form.id ? 'Edit artist' : 'New artist'}</h2>
          <label className="text-sm">Artist name<input className="input mt-1" required maxLength={60} value={form.name} onChange={set('name')} /></label>
          <label className="text-sm">Genre<input className="input mt-1" maxLength={30} placeholder="Lo-fi" value={form.genre} onChange={set('genre')} /></label>
          <label className="text-sm sm:col-span-2">Bio<textarea className="input mt-1" rows={3} maxLength={600} value={form.bio} onChange={set('bio')} /></label>
          <label className="text-sm">Picture link (optional)<input className="input mt-1" placeholder="https://…" value={form.imageUrl} onChange={set('imageUrl')} /></label>
          <label className="text-sm">Sort position (1 shows first)<input className="input mt-1" type="number" min="1" max="999" value={form.order} onChange={set('order')} /></label>
          <label className="text-sm sm:col-span-2">Tracks, one per line as <code>Title | link</code>. Spotify, YouTube and SoundCloud play on the site; other links open in a new tab.
            <textarea className="input mt-1 font-mono text-xs" rows={5} placeholder="Midnight Run | https://open.spotify.com/track/…" value={form.tracksText} onChange={set('tracksText')} /></label>
          {form.tracksText.trim() && <p className="text-xs text-muted sm:col-span-2">{tracks.length} valid track{tracks.length === 1 ? '' : 's'}: {tracks.map((t) => `${t.title} (${embedFor(t.url)?.provider || 'link only'})`).join(', ')}</p>}
          <label className="text-sm sm:col-span-2">Artist links, one per line as <code>Label | https://link</code><textarea className="input mt-1" rows={2} placeholder="Bandcamp | https://name.bandcamp.com" value={form.linksText} onChange={set('linksText')} /></label>
          {error && <p role="alert" className="text-sm text-highlight sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2"><button className="btn">Save artist</button><button type="button" className="btn-ghost" onClick={() => { setForm(null); setError('') }}>Cancel</button></div>
        </form>
      )}
      {sorted.length === 0 && !form && <p className="card text-muted">No artists yet. Add the first one.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {sorted.map((a) => (
          <div key={a.id} className="card flex items-center gap-4">
            <Avatar user={{ displayName: a.name, avatarUrl: isHttps(a.imageUrl) ? a.imageUrl : '' }} size="size-12" />
            <div className="min-w-0 flex-1"><p className="truncate text-lg">{a.name}</p><p className="truncate text-sm text-muted">{[a.genre, `${a.tracks?.length || 0} tracks`].filter(Boolean).join(' · ')}</p></div>
            <button className="btn-ghost" aria-label={`Edit ${a.name}`} onClick={() => edit(a)}><Pencil size={14} /></button>
            <button className="btn-ghost" aria-label={`Remove ${a.name}`} onClick={() => remove(a)}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </>
  )
}
