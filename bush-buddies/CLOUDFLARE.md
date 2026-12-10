# Deploy Bush Buddies on Cloudflare

Firebase **Auth, Firestore, and Storage** stay as-is. Only **Hosting** and the **Discord auth Cloud Function** move to Cloudflare.

| Piece              | Before (Firebase)     | After (Cloudflare)                          |
|--------------------|-----------------------|---------------------------------------------|
| SPA                | Firebase Hosting      | **Cloudflare Pages**                        |
| `/api/auth/discord`| Cloud Function        | **Pages Function** (`functions/api/...`)    |
| Auth / DB / files  | Firebase              | Firebase (unchanged)                        |

---

## 1. Prerequisites

1. Firebase project still on **Blaze** (Auth, Firestore, Storage, Admin SDK).
2. [Cloudflare account](https://dash.cloudflare.com) with Pages enabled.
3. Node 20+, npm, and [Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/):
   ```bash
   npm i -g wrangler
   wrangler login
   ```
4. Discord app OAuth2 redirects must include your Pages URL, e.g.:
   - `https://<project>.pages.dev/auth/discord/callback`
   - `https://your-custom-domain/auth/discord/callback`
   - Keep `http://localhost:5173/auth/discord/callback` for local Vite.

---

## 2. Project layout changes

Copy these into your repo root (alongside existing `src/`, `package.json`, etc.):

```
public/_redirects              # SPA fallback for Pages
functions/api/auth/discord.js  # Pages Function (replace body with your real logic)
wrangler.toml                  # optional project metadata
CLOUDFLARE.md                  # this file
.env.example.cloudflare        # env checklist
```

Your existing Firebase `functions/` folder can stay for local emulators or dual deploy; Cloudflare uses the **root** `functions/` directory for Pages Functions (different from Firebase’s `functions/`).

If you already have a root `functions/` for Firebase, either:

- Move Firebase Cloud Functions under e.g. `firebase-functions/`, update `firebase.json` `"source": "firebase-functions"`, **or**
- Put the Pages Function under `functions/[[path]].js` only for Cloudflare and don’t run `firebase deploy --only functions` from the same tree without adjusting paths.

Recommended: keep Firebase functions in `firebase-functions/` and use root `functions/` only for Cloudflare Pages Functions.

---

## 3. Discord auth function

The file `functions/api/auth/discord.js` is a **template**. Port the real logic from your current Firebase `discordAuth` function:

- Exchange Discord OAuth `code` → access token  
- Load Discord user  
- Create / link Firebase user (Admin SDK)  
- Write `discordLinks/{discordId}` if needed  
- Return a **custom token**

### Firebase Admin on Workers

`firebase-admin` works best with the Node compatibility flag. In the Cloudflare dashboard for the Pages project, or in `wrangler.toml`:

```toml
compatibility_flags = ["nodejs_compat"]
```

Alternatively, implement token minting with the Firebase Auth REST API + a service-account JWT (no full Admin SDK). Use whichever matches your current function.

Service account needs **Service Account Token Creator** (same as the Firebase deploy note in README).

---

## 4. Environment variables

### Build-time (Pages → Settings → Environment variables)

| Name                         | Scope        |
|-----------------------------|--------------|
| `VITE_FIREBASE_API_KEY`     | Production / Preview |
| `VITE_FIREBASE_AUTH_DOMAIN` | …            |
| `VITE_FIREBASE_PROJECT_ID`  | …            |
| `VITE_FIREBASE_STORAGE_BUCKET` | …         |
| `VITE_FIREBASE_APP_ID`      | …            |
| `VITE_DISCORD_CLIENT_ID`    | …            |
| `VITE_USE_EMULATORS`        | `false`      |

### Runtime secrets (Pages Function)

| Name                    | Notes                                      |
|-------------------------|--------------------------------------------|
| `DISCORD_CLIENT_ID`     | Same as Vite public ID                     |
| `DISCORD_CLIENT_SECRET` | From Discord developer portal              |
| `FIREBASE_PROJECT_ID`   |                                            |
| `FIREBASE_CLIENT_EMAIL` | Service account email                      |
| `FIREBASE_PRIVATE_KEY`  | Full key; newlines as `\n` in the UI       |

Set secrets:

```bash
wrangler pages secret put DISCORD_CLIENT_SECRET --project-name bush-buddies
wrangler pages secret put FIREBASE_PRIVATE_KEY --project-name bush-buddies
# …etc
```

Or paste them in the dashboard under **Settings → Environment variables** (mark as encrypted).

---

## 5. Deploy

### Option A — Git integration (recommended)

1. Push the repo to GitHub/GitLab.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → connect repo.
3. Build settings:
   - **Framework preset:** Vite  
   - **Build command:** `npm run build`  
   - **Build output directory:** `dist`  
   - **Root directory:** `/` (or your monorepo subfolder)
4. Add all `VITE_*` env vars for Production (and Preview if desired).
5. After first deploy, add Function secrets.
6. Custom domain: Pages → **Custom domains**.

### Option B — Direct upload

```bash
npm ci
npm run build
npx wrangler pages deploy dist --project-name bush-buddies
```

---

## 6. Local development

```bash
# Terminal 1 — Vite (frontend)
cp .env.example .env   # fill VITE_* ; VITE_USE_EMULATORS=true if using Firebase emulators
npm run dev

# Terminal 2 — Pages Functions (Discord auth)
npx wrangler pages dev dist --compatibility-flags=nodejs_compat
# or: npx wrangler pages dev -- npm run dev   # some setups combine both
```

Point the Vite proxy at the Wrangler port (see `vite.config.cloudflare.js`), or call the function URL directly from the client during development.

Firebase emulators still work for Auth/Firestore/Storage when `VITE_USE_EMULATORS=true`.

---

## 7. Client code checklist

Search the frontend for:

- Hard-coded Firebase Hosting URLs  
- `/api/auth/discord` — should stay the same path (Pages Function matches it)  
- Redirect URI construction — must use the current origin (Pages URL or custom domain)

No change needed if the client already uses relative `/api/auth/discord` and `window.location.origin` for the OAuth redirect.

---

## 8. firebase.json

You can leave Firebase config in place for rules, Storage, and optional dual hosting:

```json
{
  "firestore": { "rules": "firestore.rules" },
  "storage": { "rules": "storage.rules" },
  "functions": [{ "source": "firebase-functions", "codebase": "default" }]
}
```

Remove or stop using the `hosting` block once traffic is on Cloudflare. Deploy rules only:

```bash
npx firebase deploy --only firestore:rules,storage
```

---

## 9. Common issues

| Symptom | Fix |
|--------|-----|
| Discord login 500 | Function secrets missing; or service account lacks Token Creator role |
| CORS errors | Ensure the Pages Function returns `Access-Control-Allow-Origin` for your Pages origin |
| SPA 404 on refresh | Confirm `public/_redirects` is in the build output (`dist/_redirects`) |
| `firebase-admin` fails in Worker | Enable `nodejs_compat`; or switch to REST + JWT |
| Avatar / Storage reads fail | Storage rules still read Firestore — same as before; no Cloudflare change |

---

## 10. Minimal `package.json` scripts (add)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "pages:dev": "wrangler pages dev dist --compatibility-flags=nodejs_compat",
    "pages:deploy": "npm run build && wrangler pages deploy dist --project-name bush-buddies"
  }
}
```

Install Wrangler as a dev dependency if you prefer not to use the global CLI:

```bash
npm i -D wrangler
```
