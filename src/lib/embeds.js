// Everything that ends up in an iframe or a link is validated here, at render time, so a bad URL saved in the database can never run.
const parse = (u) => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' ? x : null } catch { return null } }
export const safeUrl = (u) => parse(u)?.href || ''
export const isHttps = (u) => !!parse(u)

/** Accepts "name", "@name" or a twitch.tv link and returns the lowercase channel login, or ''. */
export function twitchLogin(input) {
  const s = String(input ?? '').trim()
  const m = s.match(/twitch\.tv\/([a-zA-Z0-9_]{4,25})(?:[/?#]|$)/i) || s.match(/^@?([a-zA-Z0-9_]{4,25})$/)
  return m ? m[1].toLowerCase() : ''
}

export const twitchPlayerSrc = (login, parent, autoplay = false) =>
  `https://player.twitch.tv/?channel=${encodeURIComponent(login)}&parent=${encodeURIComponent(parent)}&muted=true&autoplay=${autoplay}`
export const twitchChatSrc = (login, parent) =>
  `https://www.twitch.tv/embed/${encodeURIComponent(login)}/chat?parent=${encodeURIComponent(parent)}&darkpopout`

const YT_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'])
const ID = /^[\w-]{11}$/

/** Turns a Spotify, YouTube or SoundCloud link into a safe embed. Anything else returns null (shown as a plain link). */
export function embedFor(url, accent = '2f5bff') {
  const u = parse(url)
  if (!u) return null
  const host = u.hostname.toLowerCase()

  if (host === 'open.spotify.com') {
    const m = u.pathname.match(/\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/)
    return m ? { provider: 'Spotify', src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0`, height: m[1] === 'track' || m[1] === 'episode' ? 152 : 352 } : null
  }
  if (YT_HOSTS.has(host)) {
    let id = ''
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
    else if (u.pathname === '/watch') id = u.searchParams.get('v') || ''
    else { const m = u.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})/); id = m?.[1] || '' }
    if (ID.test(id)) return { provider: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${id}`, height: 0, video: true }
    const list = u.searchParams.get('list')
    if (list && /^[\w-]{10,50}$/.test(list)) return { provider: 'YouTube', src: `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`, height: 0, video: true }
    return null
  }
  if (host === 'soundcloud.com' || host === 'www.soundcloud.com') {
    if (u.pathname.length < 3) return null
    return { provider: 'SoundCloud', src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u.origin + u.pathname)}&color=%23${accent}&auto_play=false&hide_related=true&show_comments=false`, height: 166 }
  }
  return null
}

/** "Label | https://link" per line → [{label, url}] (max 6, https only). */
export function parseLinks(text) {
  return String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 6).map((line) => {
    const [a, b] = line.includes('|') ? line.split('|').map((s) => s.trim()) : ['', line]
    const url = safeUrl(b)
    return url ? { label: (a || new URL(url).hostname.replace(/^www\./, '')).slice(0, 30), url } : null
  }).filter(Boolean)
}
export const linksToText = (links = []) => links.map((l) => `${l.label} | ${l.url}`).join('\n')

/** "Title | https://link" per line → [{title, url}] (max 40). */
export function parseTracks(text) {
  return String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 40).map((line) => {
    const i = line.lastIndexOf('|')
    const title = (i > -1 ? line.slice(0, i) : '').trim().slice(0, 80)
    const url = safeUrl(i > -1 ? line.slice(i + 1) : line)
    return url ? { title: title || 'Untitled track', url } : null
  }).filter(Boolean)
}
export const tracksToText = (tracks = []) => tracks.map((t) => `${t.title} | ${t.url}`).join('\n')
