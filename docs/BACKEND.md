# Backend plan: free-tier stack for Atelier Français

The app currently runs entirely in the browser (data in `localStorage`, demo roles, fake email sending).
This document describes how to connect the real services. All server calls are meant to go through
[`src/api.ts`](../src/api.ts), so the UI does not need to change much.

## Recommended stack

| Need | Service | Why |
|---|---|---|
| Domain | Any registrar (Cloudflare Registrar sells at cost) | Needed for the site **and** for sending email from your own address |
| Hosting + server functions | **Cloudflare Pages** + Pages Functions | Free tier allows commercial use; the Vite app deploys as-is; functions hold secrets |
| Database | **Supabase** (Postgres) | Free tier, SQL, row-level security, official Clerk integration |
| Admin login | **Clerk** | Hosted sign-in, 2-factor, roles via metadata; no password handling in our code |
| Email | **Resend** | Simple API; free tier is enough for schedule emails to a small cohort |

Check each provider's current free-tier limits before committing. They change. Two things to know:

- **Resend can only send to arbitrary people from a domain you have verified** (DNS records). Until you own a domain you can only send test emails to your own address.
- Supabase free projects pause after a period of inactivity. Fine for development; for a live school, plan for a paid tier or a keep-alive job.

Vercel is a good alternative to Cloudflare Pages, but its free "Hobby" plan is for non-commercial use.

## Architecture

```
Browser (React app)
   │  Clerk sign-in (admin / teachers / learners)
   │  fetch("/api/...") with the Clerk session token
   ▼
Cloudflare Pages Functions  ── verify Clerk token + role ──►  Supabase Postgres
   │
   └── Resend API  (API key lives ONLY here, as a secret)
```

Rules that keep it safe:

1. **The server enforces permissions, not the UI.** Hiding the Admin menu is cosmetic. Every admin
   endpoint must verify the Clerk token and check `role === "admin"`.
2. **Secrets never go in the React code.** Anything prefixed `VITE_` is public in the browser bundle.
   The Resend API key, the Clerk secret key and the Supabase service key are server-side only.
3. **Email is sent from the server**, never from the browser.

## Admin accounts with Clerk (login is already built into the app)

The app already contains the Clerk integration (`src/auth.tsx`). It switches on automatically when a
publishable key is present; without one it stays in demo mode.

1. Create a free application at clerk.com. Enable **email** sign-in.
2. In the Clerk dashboard open *API keys* and copy the **Publishable key** (it starts with `pk_`).
   Put it in `.env.local` as `VITE_CLERK_PUBLISHABLE_KEY=...` and restart `npm run dev`.
   (The publishable key is safe to expose; the *secret* key is not and is not needed by the front end.)
3. Open the app at `/sign-in` and **sign up yourself** with the admin email. Nobody else needs your
   password, and it should never be written into code, chat or a repo. Turn on 2-factor authentication
   for the admin account in Clerk.
4. In the Clerk dashboard, open that user and set **Public metadata** to `{ "role": "admin" }`.
   Teachers get `{ "role": "teacher" }`. Everyone else is a learner. Public metadata cannot be edited
   from the browser, only from the dashboard or a server.
5. Sign out and back in. The Admin entry appears in the sidebar for that account only.
6. Decide who may sign up: in Clerk *User & authentication* you can restrict sign-ups (for example
   invitation-only) if learners should not register themselves.
7. Add your real domain under Clerk's *Domains* before going live, and switch to the production keys.

How it behaves in the app:

- With a key: every `/app` page requires sign-in; the demo role switch disappears; the role comes from
  the Clerk metadata; the Clerk sign-in screen follows the site language (Arabic, English or French).
- Without a key: demo mode, with the role switch, so you can keep designing without an account.

**Important:** this protects what the interface shows. Real protection comes when server functions
verify the Clerk session token and read the same role before reading or changing any data.

## Database sketch (Supabase)

| Table | Main columns |
|---|---|
| `profiles` | `id` (Clerk user id), `name`, `email`, `role`, `level`, `cohort`, `status`, `lang` (`ar`/`en`/`fr`) |
| `sessions` | `id`, `title` (jsonb `{en,ar,fr}`), `teacher`, `start`, `duration_min`, `type`, `seats` |
| `bookings` | `session_id`, `user_id` |
| `assignments` | `id`, `title` (jsonb), `instructions` (jsonb), `module`, `due` |
| `submissions` | `assignment_id`, `user_id`, `text`, `grade`, `feedback`, `submitted_at` |
| `content_items` | `id`, `skill`, `level`, `data` (jsonb, same shape as `src/data.ts`) |
| `progress` | `user_id`, `skill`, `item_id` |

Multilingual fields are stored as `{ "en": "...", "ar": "...", "fr": "..." }`, exactly as the app
already uses them. Learners get read access to content and their own rows; only admins and teachers
write content, sessions and assignments (enforced with row-level security **and** in the functions).

## Schedule emails with Resend

1. Verify your domain in Resend and add the DNS records it shows.
2. Store `RESEND_API_KEY` as a secret on the hosting platform.
3. Create `POST /api/send-email` that: verifies the admin token, loads the session and the active
   learners from the database, builds the email in **each learner's own language** (`profiles.lang`),
   and sends via Resend. For Arabic, set `dir="rtl"` on the HTML body.
4. Point `sendEmail()` in `src/api.ts` at that endpoint (it currently returns a fake success).
5. For automatic reminders (for example 24 hours before a session), add a scheduled job
   (Cloudflare Cron Trigger or Supabase `pg_cron`) that calls the same sending code.

## Suggested order of work

1. Buy the domain; deploy the current app to Cloudflare Pages on it.
2. ~~Add Clerk; replace the demo role switch; protect `/app/admin`.~~ Done in the app. Still needed: your Clerk key and the admin metadata (see above).
3. Add Supabase tables; swap `localStorage` reads and writes for API calls, starting with
   sessions and assignments.
4. Add Resend; verify the domain; wire up `sendEmail()` and the reminder job.
5. Move content (readings, listening, writing, speaking) to `content_items`.
6. Add file storage only if you later need real audio files (Supabase Storage).

## Environment variables

See [`.env.example`](../.env.example). Variables starting with `VITE_` are public. The rest are secrets
that belong only in the hosting platform's secret settings.
