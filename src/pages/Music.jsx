import { useMemo, useState } from 'react'
import { ExternalLink, Music2, Play } from 'lucide-react'
import { useWatch } from '@/lib/hooks'
import { Avatar, Title } from '@/components/ui'
import { embedFor, safeUrl } from '@/lib/embeds'
import theme from '@/theme'

export default function Music() {
  const artists = useWatch('artists')
  const [genre, setGenre] = useState('')
  const [now, setNow] = useState(null) // { artist, track }
  const list = useMemo(() => [...artists].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name)), [artists])
  const genres = [...new Set(list.map((a) => a.genre).filter(Boolean))]
  const shown = list.filter((a) => !genre || a.genre === genre)
  const embed = now && embedFor(now.track.url, theme.colors.accent.replace('#', ''))

  if (!list.length) return <><Title sub="Community artists and tracks">Music</Title><p className="card text-muted">No artists have been added yet.</p></>
  return (
    <>
      <Title sub={`${list.length} artists`} action={genres.length > 1 && (
        <select className="input max-w-44" aria-label="Filter by genre" value={genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="">All genres</option>{genres.map((g) => <option key={g}>{g}</option>)}
        </select>
      )}>Music</Title>

      <section className="card mb-6">
        {now ? (
          <>
            <p className="mb-3 text-sm text-muted">Now playing · <span className="text-text">{now.track.title}</span> by {now.artist.name}</p>
            {embed
              ? <iframe key={now.track.url} title={now.track.title} src={embed.src} loading="lazy" allow="autoplay; encrypted-media; fullscreen" className={`w-full rounded-lg ${embed.video ? 'mx-auto aspect-video max-w-2xl' : ''}`} style={embed.height ? { height: embed.height } : undefined} />
              : <a className="btn" href={safeUrl(now.track.url)} target="_blank" rel="noopener noreferrer">Open track<ExternalLink size={14} /></a>}
          </>
        ) : <p className="flex items-center gap-2 text-sm text-muted"><Music2 size={18} className="text-highlight" />Pick a track below to play it here.</p>}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {shown.map((a) => (
          <article key={a.id} className="card">
            <div className="flex items-start gap-4">
              <Avatar user={{ displayName: a.name, avatarUrl: safeUrl(a.imageUrl) }} size="size-16" />
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-xl">{a.name}</h2>
                {a.genre && <span className="badge">{a.genre}</span>}
              </div>
            </div>
            {a.bio && <p className="mt-3 text-sm">{a.bio}</p>}
            {a.tracks?.length > 0 && (
              <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
                {a.tracks.filter((t) => safeUrl(t.url)).map((t) => (
                  <li key={t.url}>
                    <button onClick={() => { setNow({ artist: a, track: t }); scrollTo({ top: 0, behavior: 'smooth' }) }}
                      className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-bg ${now?.track.url === t.url ? 'text-highlight' : ''}`}>
                      <Play size={14} className="shrink-0" /><span className="truncate">{t.title}</span>
                      <span className="badge ml-auto">{embedFor(t.url)?.provider || 'Link'}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {a.links?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {a.links.filter((l) => safeUrl(l.url)).map((l) => <a key={l.url} className="btn-ghost" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer">{l.label}<ExternalLink size={13} /></a>)}
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  )
}
