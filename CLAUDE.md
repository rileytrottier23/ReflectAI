# CLAUDE.md — ReflectAI

Read `SPEC.md` first. It says what this app is, what must stay true, and what we're not building.

Read `DESIGN.md` before any UI change. It explains the tokens in `client/src/index.css` (Tailwind 4: there is no `tailwind.config.ts`), and lists known gaps not to copy. When you change a style, update `DESIGN.md` in the same commit and run `npx @google/design.md lint DESIGN.md`.

## How to work with Riley
- Plan before coding. For anything bigger than a small fix, write a short plan and wait for a yes.
- If a change isn't in `SPEC.md`, say so and ask whether to update the spec first.
- Push back. If an idea is weak, risky or out of scope, say why. Don't just agree.
- Explain changes in plain language. Riley is a PM, not a full-time engineer.
- Show a task list for multi-step work.

## Working habits
- **Docs vs code:** when a doc (this file, `SPEC.md`, README) and the code disagree, follow the code, and list every mismatch you found in your final reply so the doc can be fixed.
- **Prove it works:** run the checks before saying something works, and paste the output. At the end of a task, say what you didn't test.
- **Never weaken tests:** don't weaken or delete an existing assertion or test to make a change pass. Fix the code, or stop and ask.
- **Read, then edit:** run the checks once before changing anything, so you know what was already failing. Then list the files you need, read them in one pass, make all the edits, and run the checks again.
- **No stray files:** don't create new markdown files without asking. Each fact lives in one file; update that file instead of starting another.
- **Say your assumptions:** before coding, state what you are assuming. If the request could mean two things, name both and ask instead of picking one quietly.
- **Surgical changes:** touch only the lines the task needs. Don't reformat or refactor nearby code. Mention unrelated dead code instead of deleting it, but remove anything your own change left unused.

## Session handover
- At the start of a session, read `PROGRESS.md` to see where the last session stopped.
- At the end of a session that changed something, add one dated entry at the top of `PROGRESS.md`: what changed (with PR links), what's next, and anything left broken or untested. Keep the newest 10 entries and delete older ones; git history keeps the rest.
- This repo is public: no secrets, user data or personal details in `PROGRESS.md`.

## Commands
| Task | Command |
|---|---|
| Install | `npm install` |
| Dev server (port 5000) | `npm run dev` |
| Typecheck | `npm run check` |
| Tests | `npm test` |
| Build | `npm run build` |
| Push DB schema | `npm run db:push` |

## Layout
- `client/` React app (Vite, Wouter, TanStack Query, shadcn/ui)
- `server/` Express API: `routes.ts`, `storage.ts` (all DB access), `auth.ts` (Better Auth), `ai-service.ts` (Claude reports), `mcp.ts` + `oauth.ts` (Claude connection), `field-crypto.ts` (encryption)
- `shared/` Drizzle schema and shared types

## Rules
- **Tests:** Vitest, with tests next to the code as `*.test.ts` (`npm test`). When adding or changing logic, write tests for it. A feature isn't done until its tests pass and `npm run check` is clean.
- **User scoping:** every query in `storage.ts` filters by the signed-in user's ID. Never add a query that doesn't.
- **Encryption:** entries and reports are encrypted with `JOURNAL_ENCRYPTION_KEY`. Never log decrypted text or change how the key is used without asking.
- **Prompts:** keep journal text wrapped in delimiter tags and parse model output as JSON.
- **Secrets:** never commit `.env` or keys. This repo is public.
- **Schema changes:** say what `db:push` will change and ask before running it against a real database.
- `replit.md` is older notes and is partly out of date. Where it conflicts with the code, trust the code.

## Deploy
Railway deploys from `main`. CI runs on every push and PR.
