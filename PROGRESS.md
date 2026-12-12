# Progress

Current state only, 30 lines max. Rewrite it when a task finishes; git history keeps the past. See `CLAUDE.md` § Session handover.

## Current State
- Last commit on main: `f5e4b44` (dependency updates, [#71](https://github.com/rileytrottier23/ReflectAI/pull/71)). Build, tests and CodeQL passed on that PR.
- Open: draft [#72](https://github.com/rileytrottier23/ReflectAI/pull/72) adds server source maps so Sentry stack traces show real file names.

## Done recently
- Connector sign-in codes capped; failed-email logs drop the address ([#70](https://github.com/rileytrottier23/ReflectAI/pull/70)).
- Server-only Sentry error monitoring, no journal text sent ([#69](https://github.com/rileytrottier23/ReflectAI/pull/69)).
- Installable web app with an offline page ([#67](https://github.com/rileytrottier23/ReflectAI/pull/67)).
- Connector search returns excerpts, several keywords and a date range ([#64](https://github.com/rileytrottier23/ReflectAI/pull/64)).
- Tailwind CSS 4 ([#61](https://github.com/rileytrottier23/ReflectAI/pull/61)).

## Next Steps
1. Confirm Sentry receives a live event: set `SENTRY_DSN` on Railway if missing, then trigger a test error. None has arrived so far.
2. List ReflectAI in Claude's connector directory.
3. In-app account deletion (needed before any app store listing).

## Not tested yet
- The installable app on a real iPhone or Android phone.
- The connector form test needs Postgres, so it runs only in CI.
- Menus, dialogs and toasts in their open state after Tailwind 4.
- 20 unused shadcn components in `components/ui/` still use Tailwind 3 class names.

## Files that matter now
`server/sentry.ts`, `server/oauth-codes.ts`, `client/public/sw.js`, `client/src/index.css` (theme tokens).
