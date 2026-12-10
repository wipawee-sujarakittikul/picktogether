# PickTogether

**Better choices. Together.** A multilingual, no-login group decision-making web app with a built-in Node.js backend.

The frontend is React, TypeScript, Tailwind CSS and shadcn/ui, built with Vite. The backend uses only Node.js built-in modules and stores data in a JSON file, so no database service or API key is required. Light and dark themes are included.

## Requirements

- Node.js 22.12 or newer
- A modern browser

## Run locally

```bash
npm install
npm run build
npm start
```

Then open http://localhost:3000. For development use `npm run dev` and open http://localhost:5173.

## Included user flows

- Create a room without an account.
- Select from nine categories or create a custom activity.
- Choose one of ten voting modes: Quick Poll, Multi-select, Swipe, Ranked Choice, Rating, Smart Match, Random Picker, Spin the Wheel, This or That, and Schedule Together.
- Add options during a room, with host-only / everyone / host-approval policies.
- Share a room link and join as a guest.
- Vote, change a vote when enabled, and see live participant/vote counts.
- Close voting and view results.
- Run a host-only random draw or wheel selection.
- Switch between Thai and English; room content language is stored separately from each visitor's interface language.
- Persist rooms and votes across server restarts.

## How the no-login model works

- A random guest identifier is stored in the visitor's browser local storage.
- The room creator receives a separate random host-management token. The browser stores it locally; the backend stores only its SHA-256 hash.
- Public room links contain only the room code. They do not include the host token.
- Voting is stored once per guest identifier per room. If vote changes are enabled, a later submission replaces the previous submission.
- Results are hidden until the room is closed unless the host enables live results.

This is a lightweight guest identity mechanism, not strong identity verification. Clearing browser storage or changing browsers creates a new guest identity.

## Backend and persistence

The server exposes JSON endpoints under `/api` and persists data in `data/db.json`.

Main endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/rooms` | Create room |
| GET | `/api/rooms/:id` | Read public room state |
| POST | `/api/rooms/:id/join` | Join as guest |
| POST | `/api/rooms/:id/options` | Suggest an option |
| POST | `/api/rooms/:id/vote` | Submit or update a vote |
| POST | `/api/rooms/:id/draw` | Host-only random draw |
| POST | `/api/rooms/:id/approve-option` | Host approves a suggestion |
| POST | `/api/rooms/:id/close` | Host closes voting |
| GET | `/api/rooms/:id/results` | Read results when visible |
| DELETE | `/api/rooms/:id` | Host deletes a room |

The backend supports poll, multi-select, swipe, ranked, rating, smart preference matching, schedule, random, wheel, and this-or-that answer structures. Smart Match is rule-based and transparent: `Must have`, `Love it`, `It's okay`, and `Not for me` are weighted 100/75/45/0 and averaged across participants who rated each option.

### Data location

By default, the app creates `./data/db.json`. To keep data elsewhere:

```bash
DATA_DIR=/absolute/path/to/picktogether-data npm start
```

You can change the port with:

```bash
PORT=8080 npm start
```

## Multilingual architecture

Translation dictionaries live in `src/shared/constants/locales/`. To add a language:

1. Add a dictionary with the same keys as `en.json`.
2. Register it in `I18nProvider`, the `Language` type, and `INTERFACE_LANGUAGES`.
3. For room content languages, also update `CONTENT_LANGUAGES` and the allowlist in `server.js`.

The interface locale is kept in local storage; each room has its own `contentLanguage`. User-created text is not translated.

## Tests and checks

```bash
npm test
npm run lint
```

The API integration test creates a room, joins a guest, submits votes, closes the room, and reads the results.

## Important production notes

This repository is a runnable full-stack starter and local demo, not yet a hardened public production deployment.

Before opening it to large-scale public traffic:

- Replace JSON-file persistence with PostgreSQL (for example Supabase) and migrations. JSON storage is intended for local/single-process use and is not safe for multiple server instances.
- Add a persistent, shared rate limiter and abuse controls. The included per-process limiter is intentionally basic.
- Serve behind HTTPS and configure trusted proxy behavior correctly before using forwarded IP headers.
- Consider signed/rotating guest sessions, room ownership recovery, moderation tools, backups, retention policies, and observability.
- Add automated browser tests for all voting modes and language layouts.
- Add an image upload pipeline and moderation if user-uploaded images are enabled later. This starter intentionally keeps options text-first.
- Review privacy, accessibility, data retention, and local legal requirements before production use.

## Project structure

```text
pick-together/
  server.js          # Node.js HTTP server, JSON API, persistence; serves dist/
  index.html         # Vite entry
  src/app/           # Providers, routing, global styles
  src/features/      # home, create, room
  src/shared/        # Components, shadcn primitives, hooks, locales, utils
  tests/             # API end-to-end test
  AGENTS.md          # Rules for AI coding agents (.agents/ holds rules and skills)
  data/              # Created automatically at runtime
```

---

Built as a practical starting point for PickTogether. Contributions and extensions are welcome.
