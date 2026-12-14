# Progress log

Newest first. Each Claude session that changes something adds one entry here; keep the newest 10. See `CLAUDE.md` § Session handover.

## 2026-12-14 (Daily usage count log line)
- Changed: the server logs one `[usage] signups_total=N signups_7d=N wau_7d=N` line a minute after each start and then daily (`server/usage-stats.ts`, tests in `server/usage-stats.test.ts`). Sign-ups count every account by distinct email across `auth_user` and `users`, verified or not. Totals only; failures log a fixed message, never the error. SPEC "Must stay true" notes it as the one cross-user read.
- Next: after deploy, the Sunday goal check reads the newest `[usage]` line from the ReflectAI service log (7-day log retention, so the daily line is always there).
- Open: query checked against a local Postgres copy of the schema, not the live database.

## 2026-12-13 (Real visitor IP for rate limits)
- Changed: sign-in and page rate limits now use the visitor's IP from CF-Connecting-IP instead of the Cloudflare edge address in X-Real-IP, so visitors behind the same Cloudflare edge no longer share a bucket. CF-Connecting-IP is trusted only when X-Real-IP is in Cloudflare's published ranges; otherwise X-Real-IP is used. Logic and tests in `server/client-ip.ts`.
- Next: the Cloudflare range list is hardcoded; refresh it from cloudflare.com/ips if Cloudflare adds a range.
- Open: not tested against live Railway/Cloudflare traffic; confirm after deploy that sign-in rate limits behave (Better Auth logs a warning if it can't find an IP).

## 2026-12-03 (Security scan fixes)
- Changed: Claude connector sign-in codes are now capped (10 pending per user, 1,000 total) and expired ones are cleared each time a new one is made, so scripted Allow clicks can't fill memory; the PKCE challenge must be a 43-character S256 value. Logic and tests in `server/oauth-codes.ts`. Failed-email log lines no longer include the recipient's address. Dependabot waits 7 days after a release before opening version-update PRs (security updates not delayed).
- Next: nothing queued from this change.
- Open: the connector form test needs Postgres, so it ran only in CI, not locally.

## 2026-12-02 (Sentry error monitoring)
- Changed: server errors (5xx, uncaught exceptions) are sent to Sentry when `SENTRY_DSN` is set; without it nothing changes. `server/sentry.ts` turns off all data collection and rebuilds each event from an allowlist (error type, stack frame locations, request method and path), dropping error messages because they can quote user input. Tests in `server/sentry.test.ts`. SPEC "Must stay true" updated.
- Next: set `SENTRY_DSN` on Railway after merge and trigger a test error to confirm one arrives. Browser monitoring was deliberately left out.
- Open: no live event sent yet; auto-instrumentation of Express may not attach because `initSentry()` runs after imports (capture goes through the error handler, so errors are still reported).

## 2026-11-30 (Installable web app)
- Changed: ReflectAI can be installed to a phone or desktop home screen (PR link in the PR description; branch `feat/installable-web-app`). Added `manifest.webmanifest`, sprout app icons, iOS home-screen tags, a service worker (`client/public/sw.js`) and an offline page. The service worker caches only hashed build files and icons; `/api`, `/mcp`, `/oauth` and `/.well-known` always go to the network. Tests in `server/service-worker.test.ts`.
- Next: in-app account deletion (needed before any app store listing). Daily reminder notifications would need web push and a new server piece; not started.
- Open: not tested on a real iPhone or Android phone. Checked in headless Chromium only (no installability errors, offline page shows).

## 2026-11-29 (Tailwind 4)
- Changed: moved to Tailwind CSS 4 in [#61](https://github.com/rileytrottier23/ReflectAI/pull/61). Theme tokens now live in the `@theme` block of `client/src/index.css` (no `tailwind.config.ts`); the Vite plugin replaces the PostCSS one. A few spacing fixes keep pages matching v3 (before/after screenshots of 10 pages at desktop and mobile width: identical except tiny shade shifts in v4's default red and blue).
- Next: 20 unused shadcn components in `components/ui/` still use v3 class names; update them if one is ever used.
- Open: menus, dialogs and toasts weren't screenshot-tested in their open state; glance at the reports Month/Year dropdown after the deploy.

## 2026-11-29
- Changed: connector `search_entries` now returns short excerpts instead of whole entries, takes several comma-separated keywords and an optional date range, and reports the average happiness of the matches. Added Vitest (`npm test`, also in CI) with tests in `server/journal-search.test.ts`.
- Next: list ReflectAI in Claude's connector directory once this is merged.
- Open: not tested end to end against the live database; check one search in Claude after the deploy.

## 2026-11-25
- Changed: added this log and the Session handover rule in `CLAUDE.md`.
- Next: nothing queued.
- Open: none.
