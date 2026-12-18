# 🎄 Secret Santa

A festive Secret Santa gift-exchange organizer built with **Next.js** (App Router). It draws names, keeps the rules in one place, and emails every participant a private reveal link.

## Features

- Add participants (name + email) - one by one or imported from a CSV file
- Set a minimum budget (NPR), exchange date and custom rules
- Generate a random draw where nobody is assigned to themselves
- Automatically email each participant their personal reveal link (with a Christmas HTML template)
- Reveal page with a flying-Santa animation, the drawn name and the exchange details
- Organizer data is saved server-side as JSON, so it survives refreshes and restarts
- Festive extras: falling snow, twinkling lights, bunting, confetti and candy-cane ribbons
- Fully responsive, with `prefers-reduced-motion` support

## Tech stack

| Layer | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 3, lucide-react icons |
| Animation | GSAP + custom Tailwind animations |
| Email | Nodemailer over Gmail SMTP |
| Fonts | Fraunces + Inter via `next/font` |

## Getting started (local)

Requires **Node.js 20.9+**.

```bash
npm install
cp .env.example .env.local   # then fill in your Gmail app password (see below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Email setup (Gmail)

Invitations are emailed to every participant with an email address when you generate the draw.

1. Enable 2-Step Verification on your Google account
2. Create a Gmail **App Password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Copy `.env.example` to `.env.local` and fill in:
   ```
   GMAIL_USER=you@gmail.com
   GMAIL_APP_PASSWORD=your-16-character-app-password
   ```
4. Restart the server

If email isn't configured, the organizer page shows the error and you can still share links manually from the saved JSON (`/api/state`).

## Production

```bash
npm ci
npm run build
npm start              # port 3000; use `npm start -- -p 4000` to change
```

Checklist before going live:

- Set `GMAIL_USER` and `GMAIL_APP_PASSWORD` (`.env.local` or, preferably, real environment variables from your process manager)
- Keep `data/` on persistent storage and back it up - `data/secret-santa.json` is the only copy of the organizer's saved exchange
- Run on a Node server (`next start`), not static hosting: the JSON store and email API need the Node runtime
- Reveal links use the URL you open the app from, so generate the links from the production domain (not `localhost`) before emailing them

### Security note

There is no login. Anyone who can reach the deployment can open the organizer page or read `/api/state`. If it will be publicly reachable, put it behind basic auth (e.g. a reverse proxy) or add an admin password.

## Data & persistence

- `GET /api/state` - current saved exchange
- `POST /api/state` - save the whole exchange
- `DELETE /api/state` - wipe it ("Start over" button)

Data is stored in `data/secret-santa.json` (gitignored) with a `localStorage` mirror as an offline fallback.

## Project structure

```
app/
  layout.js          Root layout, metadata and fonts
  page.js            Home route (renders the app inside Suspense)
  globals.css        Tailwind directives, snow keyframes, candy-cane ribbon
  api/
    state/route.js       GET / POST / DELETE exchange state (JSON file)
    send-links/route.js  Sends invitation emails via Gmail SMTP
components/
  SecretSantaApp.js  Main client component (organizer + reveal views)
  Snowflakes.js      Falling-snow effect (client-only)
  ChristmasLights.js Twinkling light string
  Bunting.js         Festive flag banner
lib/
  store.js           JSON file persistence
  email-template.mjs Christmas HTML email
public/              Static assets (icons, logos, manifest, robots.txt)
tailwind.config.js   Palette ("Christmas Eve" light theme) and animations
data/                Runtime data (gitignored)
```
