/**
 * Cloudflare Pages Function — replaces Firebase Cloud Function `discordAuth`.
 *
 * Path: /api/auth/discord
 * (Cloudflare Pages Functions map functions/api/auth/discord.js → /api/auth/discord)
 *
 * Required secrets / env (set in Cloudflare dashboard or wrangler):
 *   DISCORD_CLIENT_ID
 *   DISCORD_CLIENT_SECRET
 *   FIREBASE_PROJECT_ID
 *   FIREBASE_CLIENT_EMAIL          (service account)
 *   FIREBASE_PRIVATE_KEY           (service account private key, with \n)
 *
 * Optional:
 *   ALLOWED_ORIGINS                (comma-separated, default: request origin)
 *
 * This is a template. Port the logic from your existing Firebase function:
 *   functions/index.js (or similar) that implements discordAuth.
 *
 * Typical flow:
 * 1. Client sends Discord OAuth code (+ optional state / redirect_uri).
 * 2. Exchange code for Discord access token.
 * 3. Fetch Discord user profile.
 * 4. Create or look up Firebase Auth user; mint custom token.
 * 5. Optionally write discordLinks/{discordId} in Firestore.
 * 6. Return custom token (and any profile fields) to the client.
 */

import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function getAdmin() {
  if (getApps().length) return { auth: getAuth(), db: getFirestore() };

  const privateKey = (env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
  initializeApp({
    credential: cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });
  return { auth: getAuth(), db: getFirestore() };
}

// Cloudflare Pages Functions receive (context) with env on context.env
export async function onRequest(context) {
  const { request, env } = context;

  // CORS
  const origin = request.headers.get("Origin") || "*";
  const cors = {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405, cors);
  }

  try {
    const body = await request.json();
    const { code, redirectUri, linkUid } = body; // adapt to your client payload

    if (!code) {
      return json({ error: "Missing code" }, 400, cors);
    }

    const clientId = env.DISCORD_CLIENT_ID || env.VITE_DISCORD_CLIENT_ID;
    const clientSecret = env.DISCORD_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return json({ error: "Discord credentials not configured" }, 500, cors);
    }

    // 1. Exchange code for token
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri || `${new URL(request.url).origin}/auth/discord/callback`,
      }),
    });

    if (!tokenRes.ok) {
      const err = await tokenRes.text();
      console.error("Discord token exchange failed", err);
      return json({ error: "Discord token exchange failed" }, 400, cors);
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch Discord user
    const userRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userRes.ok) {
      return json({ error: "Failed to fetch Discord user" }, 400, cors);
    }
    const discordUser = await userRes.json();
    // discordUser: { id, username, global_name, avatar, email?, ... }

    // 3. Firebase Admin — create custom token
    // NOTE: firebase-admin may need the "nodejs_compat" compatibility flag
    // or use the REST API / a lighter JWT approach if the full SDK is too heavy for Workers.
    // Prefer: set compatibility_flags = ["nodejs_compat"] in wrangler.toml for Pages Functions.

    const { auth, db } = getAdminFromEnv(env);

    const discordId = discordUser.id;
    let uid;

    // Look up existing link
    const linkRef = db.collection("discordLinks").doc(discordId);
    const linkSnap = await linkRef.get();

    if (linkSnap.exists) {
      uid = linkSnap.data().uid;
    } else if (linkUid) {
      // User is already signed in with email and is linking Discord
      uid = linkUid;
      await linkRef.set({ uid, linkedAt: new Date().toISOString() });
    } else {
      // New Discord-only sign-in: create Firebase user
      const displayName =
        discordUser.global_name || discordUser.username || "Discord User";
      const photoURL = discordUser.avatar
        ? `https://cdn.discordapp.com/avatars/${discordId}/${discordUser.avatar}.png`
        : "";

      const userRecord = await auth.createUser({
        displayName,
        photoURL: photoURL || undefined,
      });
      uid = userRecord.uid;
      await linkRef.set({ uid, linkedAt: new Date().toISOString() });
    }

    const customToken = await auth.createCustomToken(uid, {
      discordId,
      provider: "discord",
    });

    return json(
      {
        token: customToken,
        discord: {
          id: discordId,
          username: discordUser.username,
          globalName: discordUser.global_name,
          avatar: discordUser.avatar,
        },
      },
      200,
      cors
    );
  } catch (e) {
    console.error(e);
    return json({ error: e.message || "Internal error" }, 500, cors);
  }
}

function getAdminFromEnv(env) {
  // Lazy init; in Workers you often init once per isolate
  if (!globalThis.__firebaseAdmin) {
    const privateKey = (env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
    if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !privateKey) {
      throw new Error("Firebase Admin credentials missing");
    }
    const app = initializeApp({
      credential: cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
    });
    globalThis.__firebaseAdmin = {
      auth: getAuth(app),
      db: getFirestore(app),
    };
  }
  return globalThis.__firebaseAdmin;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...extraHeaders,
    },
  });
}
