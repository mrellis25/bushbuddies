# Prompt for Google Antigravity

Open this project folder in Antigravity, then paste everything inside the box below into the agent chat.
Before you do, find three things in the Firebase console (console.firebase.google.com):

1. **Project ID**: Project settings, General.
2. **Web app config**: Project settings, "Your apps", add a Web app if there isn't one, copy `apiKey`, `authDomain`, `projectId`, `appId`.
3. Make sure **Authentication** (Email/Password on) and **Firestore Database** (production mode) are created.

---

```
You are deploying the Bush Buddies web app in this folder to Firebase. It is a Vite + React + Tailwind project with two apps:
the member site (root) and the owner console (owner-app/). Read README.md and firestore.rules first.

WHAT CHANGED IN THIS VERSION
- New member pages: Streams (src/pages/Streams.jsx, Twitch live player + chat + streamer profiles) and Music (src/pages/Music.jsx, artists and playable Spotify/YouTube/SoundCloud tracks).
- New owner console pages: Streamers (owner-app/src/pages/Streamers.jsx) and Music (owner-app/src/pages/MusicAdmin.jsx).
- New Firestore collections: streamers, artists, streamStatus. Rules for them are already in firestore.rules.
- Optional Cloud Function in functions/ that fills streamStatus so LIVE badges appear (needs Blaze plan + Twitch app). Do NOT deploy it unless I say so.
- firebase.json now has two Hosting targets: "app" (dist/app) and "owner" (dist/owner).

DO THESE STEPS IN ORDER. Stop and ask me if anything is unclear or a command fails twice.

1. Install and verify
   - Run `npm install`, then `npm test` (all tests must pass), then `npm run build:all` (both builds must succeed). Fix any error you find without changing app behaviour.

2. Environment
   - Create `.env` from `.env.example`. Ask me for the values; I will paste VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID. Leave VITE_DISCORD_CLIENT_ID empty unless I give one.
   - Once the two hosting sites exist (step 3), also set VITE_OWNER_URL and VITE_MEMBER_URL in `.env` to their full https:// addresses so the top bar shows the "Owner console" and "Member site" buttons, then rebuild.
   - Never commit `.env`, and never print secrets back to me.

3. Firebase project and hosting sites
   - Run `npx firebase-tools login` (I will sign in in the browser) and `npx firebase-tools use <my project id>`. Edit `.firebaserc`: replace YOUR_FIREBASE_PROJECT_ID everywhere.
   - Create two Hosting sites if they don't exist (`npx firebase-tools hosting:sites:create <id>`): one for the member site and one for the owner console (suggest `<project>-owner`). Put their ids into `.firebaserc` replacing YOUR_MAIN_SITE_ID and YOUR_OWNER_SITE_ID. Then run `npx firebase-tools target:apply hosting app <main id>` and `target:apply hosting owner <owner id>` if `.firebaserc` needs it.

4. Deploy rules and hosting (NOT functions)
   - Run `npm run deploy:firebase` (builds both apps, then deploys hosting and Firestore rules). Do not run a bare `firebase deploy`, because functions need the paid Blaze plan.
   - Give me the two live URLs when it finishes.

5. Authorised domains
   - In Firebase Authentication > Settings > Authorised domains, make sure both hosting domains are listed (add them if the CLI can do it, otherwise tell me exactly where to click).

6. First owner
   - Tell me to sign up on the live member site with my email. Then tell me to open Firestore > users > my document and set `role` to `owner` (the app never lets anyone grant owner from the website). Wait for me to confirm.

7. Check
   - Open the live site and the owner site. Confirm: member site loads, I can sign in, the Streams and Music pages appear in the sidebar, and the owner site has Streamers and Music pages that can add and delete an item (use a test item, then delete it).
   - Twitch players only load on a real domain, not localhost screenshots. Check the Streams page on the live URL.

KNOWN LIMIT (do not try to fix unless I ask)
- The owner console's Overview, Users and Content pages and the member avatar upload and Discord login call `/api/...` routes that were written as Cloudflare Workers (worker/). Firebase Hosting cannot run those. Streams and Music do NOT use them: they read and write Firestore directly, so they work on the free Spark plan. If I ask for the rest to be ported, the plan is Cloud Functions (Blaze plan) behind a Hosting rewrite for /api/**, reusing the logic in worker/owner-api.js.

RULES
- Keep changes minimal. Don't refactor, rename or upgrade packages.
- Don't delete the worker/, infinityfree/ or cloudflare-free/ folders.
- Report at the end: URLs, what you ran, what passed, and anything I still need to do by hand.
```

---

## Optional: LIVE badges on the Streams page

Needs the Firebase Blaze plan (still free at this size) and a free Twitch developer app (dev.twitch.tv/console, add an application, copy Client ID and generate a Client Secret). Then tell Antigravity:

```
Deploy the optional live-status function. Run `npx firebase-tools functions:secrets:set TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET` (I will paste the values when prompted), then `npm run deploy:live-status`. After a few minutes confirm Firestore has a streamStatus collection with one document per streamer.
```

## Adding streamers and music

Owner console, left menu:
- **Streamers**: Add streamer, type the Twitch name (or paste the twitch.tv link), a short bio, schedule and links. A profile picture link is optional (right-click the streamer's Twitch avatar, copy image address).
- **Music**: Add artist, then tracks one per line as `Title | link`. Spotify, YouTube and SoundCloud links play on the site. Bandcamp and other links show as buttons that open in a new tab.
