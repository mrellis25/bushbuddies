import { signInWithCustomToken } from 'firebase/auth';
import { auth } from '../firebase';

const STATE_KEY = 'bb.discord.state';
const redirectUri = () => `${window.location.origin}/auth/discord/callback`;

export const discordEnabled = Boolean(import.meta.env.VITE_DISCORD_CLIENT_ID);

/** mode: 'login' signs in with Discord, 'link' attaches Discord to the current account. */
export function startDiscordAuth(mode = 'login') {
  const state = crypto.randomUUID();
  sessionStorage.setItem(STATE_KEY, JSON.stringify({ state, mode }));
  const params = new URLSearchParams({
    client_id: import.meta.env.VITE_DISCORD_CLIENT_ID,
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: 'identify',
    state,
  });
  window.location.assign(`https://discord.com/oauth2/authorize?${params}`);
}

export async function completeDiscordAuth(search) {
  const params = new URLSearchParams(search);
  const saved = JSON.parse(sessionStorage.getItem(STATE_KEY) || 'null');
  sessionStorage.removeItem(STATE_KEY);

  if (params.get('error')) throw new Error('Discord login was cancelled.');
  if (!saved || saved.state !== params.get('state')) {
    throw new Error('Login session expired. Please start again.');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (saved.mode === 'link') {
    await auth.authStateReady();
    if (!auth.currentUser) throw new Error('Sign in before linking Discord.');
    headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  }

  const res = await fetch('/api/auth/discord', {
    method: 'POST',
    headers,
    body: JSON.stringify({ code: params.get('code'), redirectUri: redirectUri() }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Discord login is unavailable right now.');
  await signInWithCustomToken(auth, body.token);
  return saved.mode;
}
