# Progress

Current state only, 30 lines max. Rewrite it when a task finishes; git history keeps the past. See `CLAUDE.md` § Session handover.

## Current State
- Last change on main: daily usage totals in the server log ([#75](https://github.com/rileytrottier23/ReflectAI/pull/75)). Build, tests and CodeQL run on every PR.

## Done recently
- Journal entry box uses the browser's own spell check; the custom overlay drew underlines in the wrong place and flagged correct words like "than" (`claude/native-spellcheck`, draft PR).
- `[usage]` line also logs verified accounts and accounts with at least 1 and 3 entries (`claude/relay-usage-log-totals`, draft PR waiting for review).
- One `[usage]` log line a day with sign-up and weekly-active totals for the Sunday goal check (#75, `server/usage-stats.ts`).
- Rate limits use the visitor's real IP behind Cloudflare (#74, `server/client-ip.ts`).
- Server source maps, so Sentry stack traces show real file names (#72).
- Connector sign-in codes capped; failed-email logs drop the address (#70).
- Server-only Sentry error monitoring, no journal text sent (#69).
- Installable web app with an offline page (#67).

## Next Steps
1. After deploy: check the `[usage]` line appears in the ReflectAI service log, and that sign-in rate limits behave.
2. Confirm Sentry receives a live event: set `SENTRY_DSN` on Railway if missing, then trigger a test error. None has arrived so far.
3. List ReflectAI in Claude's connector directory.
4. In-app account deletion (needed before any app store listing).

## Not tested yet
- Usage query checked against a local copy of the schema, not the live database.
- Real-IP rate limits not tested against live Cloudflare traffic; the Cloudflare IP list is hardcoded (refresh from cloudflare.com/ips if it changes).
- The installable app on a real iPhone or Android phone; menus and dialogs in their open state after Tailwind 4.
- The connector form test needs Postgres, so it runs only in CI.

## Files that matter now
`server/usage-stats.ts`, `server/client-ip.ts`, `server/sentry.ts`, `server/oauth-codes.ts`, `client/public/sw.js`.
