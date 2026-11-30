# Progress log

Newest first. Each Claude session that changes something adds one entry here; keep the newest 10. See `CLAUDE.md` § Session handover.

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
