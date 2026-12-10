import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { logger } from 'firebase-functions';

initializeApp();

const CLIENT_ID = defineString('DISCORD_CLIENT_ID');
const CLIENT_SECRET = defineSecret('DISCORD_CLIENT_SECRET');
const REDIRECT_URIS = defineString('ALLOWED_REDIRECT_URIS');
const DISCORD_API = 'https://discord.com/api/v10';

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function fetchDiscordUser(code, redirectUri) {
  const tokenRes = await fetch(`${DISCORD_API}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID.value(),
      client_secret: CLIENT_SECRET.value(),
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) throw new HttpError(401, 'Discord rejected the login code. Try again.');
  const { access_token: accessToken } = await tokenRes.json();

  const userRes = await fetch(`${DISCORD_API}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) throw new HttpError(502, 'Could not load your Discord profile.');
  return userRes.json();
}

function avatarUrl({ id, avatar }) {
  if (!avatar) return '';
  const ext = avatar.startsWith('a_') ? 'gif' : 'png';
  return `https://cdn.discordapp.com/avatars/${id}/${avatar}.${ext}?size=256`;
}

/**
 * Resolves which Firebase uid owns this Discord account.
 * discordLinks/{discordId} is the source of truth, so one Discord account maps to one profile.
 */
async function resolveUid(db, discordId, linkToUid) {
  const linkRef = db.doc(`discordLinks/${discordId}`);
  return db.runTransaction(async (tx) => {
    const link = await tx.get(linkRef);
    if (link.exists) {
      const { uid } = link.data();
      if (linkToUid && linkToUid !== uid) {
        throw new HttpError(409, 'That Discord account is already linked to another profile.');
      }
      return uid;
    }
    if (linkToUid) {
      const profile = await tx.get(db.doc(`users/${linkToUid}`));
      if (profile.get('discordId')) {
        throw new HttpError(409, 'This profile already has a different Discord account linked.');
      }
    }
    const uid = linkToUid || `discord:${discordId}`;
    tx.set(linkRef, { uid, createdAt: FieldValue.serverTimestamp() });
    return uid;
  });
}

async function upsertProfile(db, uid, discord) {
  const userRef = db.doc(`users/${uid}`);
  const settingsRef = db.doc('siteConfig/settings');
  const photo = avatarUrl(discord);
  const discordFields = {
    discordId: discord.id,
    discordUsername: discord.username,
    discordAvatarUrl: photo,
    updatedAt: FieldValue.serverTimestamp(),
  };

  await db.runTransaction(async (tx) => {
    const [user, settings] = await Promise.all([tx.get(userRef), tx.get(settingsRef)]);

    if (user.exists) {
      // Never overwrite name or role. Refresh the avatar only if they chose Discord sync.
      const synced = user.get('avatarSource') === 'discord' ? { photoURL: photo } : {};
      tx.update(userRef, { ...discordFields, ...synced });
      return;
    }

    const name = (discord.global_name || discord.username).slice(0, 32);
    tx.set(userRef, {
      uid,
      displayName: name.length >= 2 ? name : discord.username,
      role: settings.get('requireApproval') === false ? 'member' : 'pending',
      applicationStatus: 'open',
      photoURL: photo,
      avatarSource: photo ? 'discord' : 'none',
      bio: '',
      steamId: '',
      favoriteDinos: [],
      preferredServers: [],
      skinCodes: [],
      createdAt: FieldValue.serverTimestamp(),
      ...discordFields,
    });
  });
}

/**
 * POST /api/auth/discord  { code, redirectUri }
 * Optional "Authorization: Bearer <Firebase ID token>" links Discord to the signed-in account.
 * Returns { token } (Firebase custom token).
 */
export const discordAuth = onRequest(
  { region: 'us-central1', secrets: [CLIENT_SECRET], maxInstances: 10 },
  async (req, res) => {
    try {
      if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');

      const { code, redirectUri } = req.body ?? {};
      const allowed = REDIRECT_URIS.value().split(',').map((s) => s.trim());
      if (typeof code !== 'string' || !allowed.includes(redirectUri)) {
        throw new HttpError(400, 'Invalid login request.');
      }

      let linkToUid = null;
      const header = req.get('authorization') ?? '';
      if (header.startsWith('Bearer ')) {
        try {
          linkToUid = (await getAuth().verifyIdToken(header.slice(7))).uid;
        } catch {
          throw new HttpError(401, 'Your session expired. Sign in again.');
        }
      }

      const discord = await fetchDiscordUser(code, redirectUri);
      const db = getFirestore();
      const uid = await resolveUid(db, discord.id, linkToUid);
      await upsertProfile(db, uid, discord);

      res.json({ token: await getAuth().createCustomToken(uid) });
    } catch (error) {
      if (!(error instanceof HttpError)) logger.error('discordAuth failed', error);
      res.status(error.status ?? 500).json({ error: error.status ? error.message : 'Login failed.' });
    }
  },
);
