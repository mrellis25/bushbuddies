import { test } from 'node:test'
import assert from 'node:assert/strict'
import { embedFor, twitchLogin, parseLinks, parseTracks, safeUrl, twitchPlayerSrc } from '../src/lib/embeds.js'

test('twitch login accepts names, @names and links; rejects junk', () => {
  assert.equal(twitchLogin('FernStalker'), 'fernstalker')
  assert.equal(twitchLogin('@fernstalker'), 'fernstalker')
  assert.equal(twitchLogin('https://www.twitch.tv/FernStalker?sr=a'), 'fernstalker')
  assert.equal(twitchLogin('ab'), '')
  assert.equal(twitchLogin('bad name!'), '')
  assert.equal(twitchLogin('https://evil.com/fernstalker'), '')
})
test('embeds only for Spotify, YouTube and SoundCloud over https', () => {
  assert.equal(embedFor('https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT?si=x').src, 'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?theme=0')
  assert.equal(embedFor('https://open.spotify.com/intl-de/playlist/37i9dQZF1DXcBWIGoYBM5M').height, 352)
  assert.equal(embedFor('https://www.youtube.com/watch?v=jfKfPfyJRdk').src, 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk')
  assert.equal(embedFor('https://youtu.be/jfKfPfyJRdk?t=5').src, 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk')
  assert.match(embedFor('https://soundcloud.com/forss/flickermood').src, /^https:\/\/w\.soundcloud\.com\/player\/\?url=https%3A%2F%2Fsoundcloud\.com%2Fforss%2Fflickermood/)
  for (const bad of ['http://open.spotify.com/track/abc', 'https://evil.com/track/abc', 'https://open.spotify.com.evil.com/track/abc', 'javascript:alert(1)', 'https://x.bandcamp.com/track/a', '', null])
    assert.equal(embedFor(bad), null, String(bad))
})
test('links and tracks drop non-https and cap length', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '')
  assert.equal(safeUrl('http://a.com'), '')
  assert.deepEqual(parseLinks('YouTube | https://youtube.com/x\nbad | javascript:alert(1)\nhttps://www.example.com/a'), [{ label: 'YouTube', url: 'https://youtube.com/x' }, { label: 'example.com', url: 'https://www.example.com/a' }])
  assert.deepEqual(parseTracks('Song | https://youtu.be/jfKfPfyJRdk\nbroken | data:text/html,hi\nhttps://soundcloud.com/a/b'), [{ title: 'Song', url: 'https://youtu.be/jfKfPfyJRdk' }, { title: 'Untitled track', url: 'https://soundcloud.com/a/b' }])
  assert.equal(parseLinks(Array(20).fill('a | https://a.com').join('\n')).length, 6)
})
test('player src encodes the parent host', () => {
  assert.equal(twitchPlayerSrc('fern', 'bushbuddies.com'), 'https://player.twitch.tv/?channel=fern&parent=bushbuddies.com&muted=true&autoplay=false')
})
