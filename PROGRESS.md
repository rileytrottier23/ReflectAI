# Progress log

Newest first. Each Claude session that changes something adds one entry here; keep the newest 10. See `CLAUDE.md` § Session handover.

## 2026-11-29
- Changed: connector `search_entries` now returns short excerpts instead of whole entries, takes several comma-separated keywords and an optional date range, and reports the average happiness of the matches. Added Vitest (`npm test`, also in CI) with tests in `server/journal-search.test.ts`.
- Next: list ReflectAI in Claude's connector directory once this is merged.
- Open: not tested end to end against the live database; check one search in Claude after the deploy.

## 2026-11-25
- Changed: added this log and the Session handover rule in `CLAUDE.md`.
- Next: nothing queued.
- Open: none.
