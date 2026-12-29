# WebRTC curriculum

Public, visual networking and WebRTC course for [https://webrtc.jemmy.info](https://webrtc.jemmy.info). Static site plus a free-tier Cloudflare Worker for the live playgrounds. No sign-in, no paywall, no analytics.

The richer module text, diagrams, and simulation models were ported from `docs/canvas-export/`. That folder is reference only and is not part of the Vite build.

## Local development

```bash
npm install
npm --prefix worker install

# Terminal 1: signaling Worker
npm run worker:dev

# Terminal 2: site
cp .env.example .env.local   # optional; localhost already defaults to the Worker
npm run dev
```

Open `http://127.0.0.1:5173`. Playgrounds that need signaling read `VITE_SIGNAL_URL`. If it is unset, localhost uses `http://127.0.0.1:8787`.

## Build

```bash
npm run build
```

Output is `dist/`. Preview with `npm run preview`.

## Tests

```bash
npm test
npx playwright install chromium
npm run build
npm run test:e2e
```

Playwright checks 466×678, 626×890, and 1280×800.

## Deploy (you run these; this repo does not deploy)

Create the Pages project once, then:

```bash
npm run build
npx wrangler pages deploy dist --project-name=webrtc-curriculum
```

Set the Pages build-time variable `VITE_SIGNAL_URL` to the Worker URL, for example `https://webrtc-curriculum-signal.<your-subdomain>.workers.dev`.

Worker:

```bash
cd worker
npx wrangler secret put SIGNAL_SECRET
npx wrangler deploy
```

`SIGNAL_SECRET` signs short-lived room tokens. Local `wrangler dev` falls back to a clearly labeled development secret if the variable is unset. Do not use that fallback in production.

The frontend talks to the Worker origin from `VITE_SIGNAL_URL`. There is no Pages Functions proxy. CORS and the Origin allowlist accept `https://webrtc.jemmy.info`, `https://webrtc-curriculum.pages.dev`, `*.webrtc-curriculum.pages.dev`, and localhost.

## Free-tier limits

This design stays on Cloudflare Pages, Workers Free, and SQLite-backed Durable Objects (`new_sqlite_classes`).

Workers Free, from current Cloudflare docs:

- 100,000 Worker requests per day
- 10 ms CPU per request
- Durable Objects: SQLite only; 100,000 requests/day; 13,000 GB-s duration/day; 5 million SQLite rows read/day; 100,000 rows written/day
- Exceeding a free limit fails the operation until the daily reset at 00:00 UTC. The Worker does not upgrade the account.

Playground fail-closed caps in this Worker:

- 4 peers per room
- 50 concurrent rooms
- 8 concurrent connections per IP
- room TTL 30 minutes, idle timeout 5 minutes
- 16 KB message cap
- 20 messages per 10 seconds per connection, then close
- Origin allowlist

On any limit the API returns `Playground busy, try again later`.

Live ICE and loopback use public STUN only:

- `stun:stun.l.google.com:19302`
- `stun:stun.cloudflare.com:3478`

There is no TURN relay. Calls behind symmetric NATs or UDP-blocking firewalls may fail. That is expected on the free tier.

Workers Logs and traces are enabled in `worker/wrangler.jsonc`. They do not add a paid product by themselves; watch the free-tier request and duration quotas.

## Content

Each module lives in `src/content/modules/`. Videos come only from `docs/canvas-export/videos.json`.
