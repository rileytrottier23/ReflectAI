# ReflectAI — Spec

> Living spec. Update it before changing what the app does. Items marked *(draft)* are Claude's best reading of the current app and need Riley's confirmation.

## What it is
A journaling app. You write one entry a day and rate how happy you felt (1–10). Each month and year, Claude writes a report on patterns in your entries, citing specific entries rather than giving generic advice.

Live at https://reflectai.net. Hosted on Railway.

## Who it's for
- Riley, as a daily journal.
- A small number of people who want honest, specific feedback on their own journaling.

## Core features (v1)
| Feature | Notes |
|---|---|
| Calendar journal | One entry per user per day (enforced in the DB) |
| Happiness score | 1–10 on every entry |
| Monthly + yearly reports | Claude finds patterns, cites entries, suggests next steps; reports are saved |
| Accounts | Email/password with verification, optional Google sign-in (Better Auth) |
| Installable web app | Can be added to a phone or desktop home screen (manifest + service worker). The service worker caches only build files and icons, never API responses or journal data; offline it shows a static page |
| Claude connection (MCP) | Any signed-in user with a verified email can connect Claude to their own journal via OAuth; each token reads only that user's entries. Read-only unless `MCP_ALLOW_WRITES` is on. Search returns short excerpts (several keywords, optional date range, average mood of the matches); full text only through `get_entry` |

## Must stay true
- Every read and write is scoped to the signed-in user at the storage layer.
- The one exception is the daily usage count (`server/usage-stats.ts`): it reads totals only (sign-ups including unverified accounts, sign-ups in 7 days, users who saved an entry in 7 days, verified accounts, accounts with at least 1 and at least 3 entries) and logs one `[usage]` line of numbers, never user IDs, emails or text, because the database has no public connection and the weekly goal check reads the Railway log.
- Journal entries and saved reports are encrypted at rest.
- Journal text sent to the model is treated as untrusted input (delimiters, ignore embedded instructions, structured JSON output).
- Report generation stays rate-limited to control AI spend.
- Database stays private (no public connection); backups run inside Railway.
- Server errors may be sent to Sentry, but error reports never include journal text, request bodies or user details (`server/sentry.ts`).
- Rate limits key on the visitor's IP: CF-Connecting-IP only when X-Real-IP is a Cloudflare address, because the Railway origin can be reached without Cloudflare (`server/client-ip.ts`).

- Signed-in users can send feedback (1 to 10 rating, optional comment up to 1000 characters); it is emailed to the address in `FEEDBACK_EMAIL`, not stored, and limited to 5 an hour per user (`server/feedback.ts`).

## Not building (v1) *(draft)*
- Native mobile apps or app store listings (the web app is installable instead)
- Social or sharing features
- Multiple entries per day
- Therapy or crisis support; reports are reflection, not clinical advice
- Paid plans or billing

## Open questions
- Should `replit.md` be retired now that this spec and CLAUDE.md exist?
