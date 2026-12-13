// OPTIONAL: keeps the LIVE badges on the Streams page up to date. Needs the Firebase Blaze plan and a free Twitch developer app.
// The site works without it: the player still shows the channel's real state, only the badges and "live first" sorting are missing.
const { onSchedule } = require('firebase-functions/v2/scheduler')
const { defineSecret } = require('firebase-functions/params')
const admin = require('firebase-admin')

admin.initializeApp()
const CLIENT_ID = defineSecret('TWITCH_CLIENT_ID')
const CLIENT_SECRET = defineSecret('TWITCH_CLIENT_SECRET')

exports.syncTwitchLive = onSchedule({ schedule: 'every 2 minutes', secrets: [CLIENT_ID, CLIENT_SECRET], timeoutSeconds: 60, memory: '256MiB' }, async () => {
  const db = admin.firestore()
  const logins = [...new Set((await db.collection('streamers').get()).docs.map((d) => d.data().login).filter(Boolean))]
  if (!logins.length) return

  const tokenRes = await fetch('https://id.twitch.tv/oauth2/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID.value(), client_secret: CLIENT_SECRET.value(), grant_type: 'client_credentials' }),
  })
  if (!tokenRes.ok) throw new Error(`Twitch token request failed (${tokenRes.status})`)
  const { access_token: token } = await tokenRes.json()

  const live = new Map()
  for (let i = 0; i < logins.length; i += 100) {
    const q = logins.slice(i, i + 100).map((l) => `user_login=${encodeURIComponent(l)}`).join('&')
    const res = await fetch(`https://api.twitch.tv/helix/streams?first=100&${q}`, { headers: { 'Client-Id': CLIENT_ID.value(), Authorization: `Bearer ${token}` } })
    if (!res.ok) throw new Error(`Twitch streams request failed (${res.status})`)
    for (const s of (await res.json()).data) live.set(s.user_login.toLowerCase(), { title: String(s.title || '').slice(0, 140), game: String(s.game_name || '').slice(0, 60) })
  }

  // Only write documents that changed, to stay far inside the free quota.
  const existing = new Map((await db.collection('streamStatus').get()).docs.map((d) => [d.id, d.data()]))
  const batch = db.batch()
  let writes = 0
  for (const login of logins) {
    const now = live.get(login)
    const next = { live: !!now, title: now?.title || '', game: now?.game || '' }
    const prev = existing.get(login)
    if (!prev || prev.live !== next.live || prev.title !== next.title || prev.game !== next.game) {
      batch.set(db.collection('streamStatus').doc(login), { ...next, checkedAt: Date.now() })
      writes++
    }
  }
  for (const id of existing.keys()) if (!logins.includes(id)) { batch.delete(db.collection('streamStatus').doc(id)); writes++ }
  if (writes) await batch.commit()
})
