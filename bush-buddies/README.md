# Bush Buddies

React (Vite) + Tailwind v4 + Firebase app for a The Isle: Evrima Discord community.

## Setup

1. Create a Firebase project on the **Blaze** plan (required for Cloud Functions and Storage).
2. Enable **Authentication → Email/Password**, **Firestore** and **Storage**. Add a Web app.
3. `cp .env.example .env` and fill in the web config. `cp functions/.env.example functions/.env`.
4. Install: `npm install && (cd functions && npm install)`
5. Discord developer portal → New application → OAuth2: copy the client ID (into both env files)
   and add the redirects `http://localhost:5173/auth/discord/callback` and
   `https://<project>.web.app/auth/discord/callback` (plus any custom domain).
6. `npx firebase login && npx firebase use <project-id>`
7. `npx firebase functions:secrets:set DISCORD_CLIENT_SECRET`
8. `npm run deploy`

### Two first-deploy gotchas
- **Discord login returns 500:** custom tokens need signing rights. In Google Cloud → IAM, give the
  function's service account (by default `<project-number>-compute@developer.gserviceaccount.com`)
  the **Service Account Token Creator** role.
- **Storage rules read Firestore:** accept the permission prompt on first deploy, or avatar reads fail.

### Make yourself owner
Sign up in the app, then in the Firestore console set `users/<your-uid>.role` to `owner`.
The app never lets anyone grant `owner`.

## Local development

For local emulators (needs Java), set `VITE_USE_EMULATORS=true` and `VITE_FIREBASE_PROJECT_ID=demo-bush-buddies`,
put `DISCORD_CLIENT_SECRET=...` in `functions/.secret.local`, then run `npm run emulators` and `npm run dev`.

`npm run test:rules` runs the security rules tests in `tests/`.

## Roles

| | pending | member | moderator | admin | owner |
|---|---|---|---|---|---|
| Edit own profile | ✓ | ✓ | ✓ | ✓ | ✓ |
| Roster, directory, maps, check in | | ✓ | ✓ | ✓ | ✓ |
| Approve / deny, force check-out, edit zones | | | ✓ | ✓ | ✓ |
| Change roles (below own rank, up to own level) | | | | ✓ | ✓ |
| Site settings, map room password | | | | ✓ | ✓ |

## Data

| Path | Contents |
|---|---|
| `users/{uid}` | Public profile and role |
| `users/{uid}/private/account` | Email (owner + staff only) |
| `checkIns/{uid}` | One live entry per user |
| `mapZones/{id}` | Circles and pins, coordinates on a 0–1000 square |
| `siteConfig/settings` | Public: approval toggle, invite link, announcement |
| `siteConfig/private` | Members only: map room name and password |
| `discordLinks/{discordId}` | Function-only: maps a Discord account to one uid |

## Customising

- **Colors, name, logo, hero backdrop:** `src/theme/theme.config.js`
- **Species portraits:** drop `<species>.webp` files into `src/assets/species/`
- **Gateway map:** replace `src/assets/gateway-map.webp` with a square image of the same framing and zones
  stay aligned; a different crop shifts them. Used by the Territory tab and the Live Intel "Static map" view.
- **Dinosaurs and regions:** `src/data/isleData.js` (roster checked late November 2026)

## Behaviour notes

- Turning approval off affects new sign-ups only.
- Check-ins stay until the user checks out or staff remove them; entries older than 3h are flagged.
- Email and Discord sign-ins are separate accounts unless the user clicks **Link Discord** while signed in.
