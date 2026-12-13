import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ExternalLink, Tv } from 'lucide-react'
import { useWatch } from '@/lib/hooks'
import { Avatar, Title } from '@/components/ui'
import { safeUrl, twitchChatSrc, twitchPlayerSrc } from '@/lib/embeds'

const Live = () => <span className="inline-flex items-center gap-1 rounded-full bg-[#e0262b] px-2 py-0.5 text-xs font-semibold text-white"><span className="size-1.5 animate-pulse rounded-full bg-white" />LIVE</span>

export default function Streams() {
  const streamers = useWatch('streamers')
  const status = useWatch('streamStatus')
  const [params, setParams] = useSearchParams()
  const live = useMemo(() => Object.fromEntries(status.filter((s) => s.live).map((s) => [s.id, s])), [status])
  const list = useMemo(() => [...streamers].sort((a, b) => (!!live[b.login] - !!live[a.login]) || (b.featured - a.featured) || ((a.order ?? 99) - (b.order ?? 99)) || a.name.localeCompare(b.name)), [streamers, live])
  const current = list.find((s) => s.login === params.get('s')) || list[0]
  const parent = location.hostname

  if (!list.length) return <><Title sub="Watch community streamers live">Streams</Title><p className="card text-muted">No streamers have been added yet.</p></>
  const now = live[current.login]
  return (
    <>
      <Title sub={`${Object.keys(live).length} live now · ${list.length} streamers`}>Streams</Title>
      <div className="grid gap-4 lg:grid-cols-[1fr_21rem]">
        <div>
          <div className="aspect-video overflow-hidden rounded-xl border border-line bg-black">
            <iframe key={current.login} title={`${current.name} on Twitch`} src={twitchPlayerSrc(current.login, parent)} className="size-full" allowFullScreen />
          </div>
          <section className="card mt-4">
            <div className="flex flex-wrap items-start gap-4">
              <Avatar user={{ displayName: current.name, avatarUrl: safeUrl(current.avatarUrl) }} size="size-16" />
              <div className="min-w-0 flex-1">
                <h2 className="flex flex-wrap items-center gap-2 text-2xl">{current.name}{now && <Live />}</h2>
                {(now?.title || current.tagline) && <p className="text-sm text-muted">{now?.title || current.tagline}</p>}
              </div>
              <a className="btn" href={`https://www.twitch.tv/${current.login}`} target="_blank" rel="noopener noreferrer"><Tv size={16} />Follow on Twitch</a>
            </div>
            {current.bio && <p className="mt-4 text-sm">{current.bio}</p>}
            {current.schedule && <p className="mt-3 text-sm"><span className="text-muted">Schedule: </span>{current.schedule}</p>}
            {current.links?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {current.links.filter((l) => safeUrl(l.url)).map((l) => <a key={l.url} className="btn-ghost" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer">{l.label}<ExternalLink size={13} /></a>)}
              </div>
            )}
          </section>
        </div>
        <div className="h-[28rem] overflow-hidden rounded-xl border border-line bg-black lg:h-auto lg:min-h-[32rem]">
          <iframe key={current.login} title={`${current.name} chat`} src={twitchChatSrc(current.login, parent)} className="size-full" />
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-xl">All streamers</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <button key={s.id} onClick={() => { setParams({ s: s.login }); scrollTo({ top: 0, behavior: 'smooth' }) }}
            className={`card flex items-center gap-4 text-left transition hover:border-accent ${s.login === current.login ? 'border-accent' : ''}`}>
            <Avatar user={{ displayName: s.name, avatarUrl: safeUrl(s.avatarUrl) }} size="size-12" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2"><span className="truncate text-lg">{s.name}</span>{live[s.login] && <Live />}</span>
              <span className="block truncate text-sm text-muted">{live[s.login]?.title || s.tagline || `twitch.tv/${s.login}`}</span>
            </span>
          </button>
        ))}
      </div>
      {status.length === 0 && <p className="mt-4 text-xs text-muted">Live badges appear once the optional live-status function is switched on. The player above always shows the channel's real state.</p>}
    </>
  )
}
