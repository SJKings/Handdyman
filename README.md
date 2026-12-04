# Handdyman

Book a vetted handyman in Lagos and Abuja. Customers do not sign up: they book, get a **booking code** (e.g. `HD-7K3Q9`), and use it with the last 4 digits of their phone to check, move or cancel the visit.

| Part | Stack | Folder | Hosted on |
| --- | --- | --- | --- |
| Website + public API (the backend) | Next.js 16 (App Router, route handlers) | `apps/web` | Vercel |
| Admin (bookings, pros, prices, offers, settings) | NestJS 11 | `apps/admin` | Vercel |
| Mobile app (phones, 7" and 10" tablets) | React Native, Expo SDK 58, Expo Router | `apps/mobile` | Google Play via EAS Build |
| Shared catalogue, validation, database store | Plain JS + types | `packages/shared` | — |
| Design export (screens, Play Store assets) | HTML | `design/` | — |

Data lives in Postgres on Vercel (Vercel → Storage → Neon). Both the website and the admin read and write the same tables (`hd_bookings`, `hd_pros`, `hd_kv`, `hd_applications`), which are created automatically on first use. Without a database each app falls back to an in-memory demo store, so a fresh deploy works straight away, but data then resets and is not shared between the website and the admin.

## Set up on Vercel

Two Vercel projects are made from this one repository:

1. **handdyman** — Root Directory `apps/web` (Framework: Next.js).
2. **handdyman-admin** — Root Directory `apps/admin` (Framework: NestJS).

In both, keep **Settings → Build and Deployment → Root Directory → "Include files outside the root directory"** switched on (the apps use `packages/shared`).

### Create your admin password

1. Open the **handdyman-admin** project in Vercel.
2. **Settings → Environment Variables → Add**: name `ADMIN_PASSWORD`, value = the password you want (at least 10 characters), environments Production (and Preview if you like). Mark it **Sensitive**.
3. Optional: add `ADMIN_SESSION_SECRET` with any long random string.
4. **Deployments → ⋯ → Redeploy** so the new value is picked up.
5. Open the admin URL and sign in with that password.

To change the password, edit the variable and redeploy: everyone signed in is signed out. Until `ADMIN_PASSWORD` is set the admin shows these steps instead of a sign-in form. Sign-in is rate limited (8 tries per 15 minutes per IP) and sessions last 12 hours.

### Connect the database

1. In Vercel go to **Storage → Create Database → Neon (Postgres)** and create it.
2. **Connect** it to the **handdyman** project *and* the **handdyman-admin** project. Vercel adds `DATABASE_URL` (or `STORAGE_DATABASE_URL` if you chose a prefix) to both; either name works.
3. Redeploy both projects. The "demo data" banner disappears.

### Other settings

| Variable | Project | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_PLAY_URL` | handdyman | Google Play link for the "Get it on Google Play" buttons |
| `EXPO_PUBLIC_API_URL` | mobile (EAS) | Website URL the app talks to; defaults to `https://handdyman.vercel.app` |

## Public API (served by `apps/web`)

| Method | Path | Body / query |
| --- | --- | --- |
| GET | `/api/catalog` | services with live prices, areas, slots, next 7 days, offers |
| POST | `/api/bookings` | `serviceId, jobs[], day, slot, name, phone, street, area, notes?, pay?, offerCode?` → `{ code, booking }` |
| GET | `/api/bookings/:code?last4=1234` | booking status |
| POST | `/api/bookings/:code/reschedule` | `last4, day, slot` |
| POST | `/api/bookings/:code/cancel` | `last4` |
| POST | `/api/resend` | `phone` — texts the code again (plug an SMS provider into `app/api/resend/route.ts`) |
| POST | `/api/pros/apply` | pro applications from the website |
| GET | `/api/health` | `{ ok, store }` |

## Run locally

Node 20+.

```bash
cd packages/shared && npm test
```

```bash
cd apps/web && npm install && npm run dev        # http://localhost:3000
```

```bash
cd apps/admin && npm install && ADMIN_PASSWORD=change-me-now npm run dev   # http://localhost:3001
```

```bash
cd apps/mobile && npm install && EXPO_PUBLIC_API_URL=http://<your-computer-ip>:3000 npx expo start
```

Admin smoke test: `cd apps/admin && npm run build && npm test`.

## Build the Android app for Google Play

```bash
cd apps/mobile && npm install -g eas-cli && eas login
```

```bash
eas build --platform android --profile production   # .aab for Play Console
```

```bash
eas submit --platform android --profile production  # uploads to the internal testing track
```

`--profile preview` makes an installable `.apk` for testing. The package name is `ng.handdyman.app`. Store screenshots (phone, 7" and 10" tablet), the 512×512 icon and the feature graphic are in `design/`.

## Still to wire up

- **SMS**: booking codes are shown in the app and on the website; `/api/resend` and the admin's "Text customer" link are where an SMS provider (e.g. Termii) plugs in.
- **Online payment**: "Pay online now" is recorded on the booking; connect Paystack or Flutterwave to send the payment link.
- **Prices** are starting points: change them in the admin under *Services & prices*.
