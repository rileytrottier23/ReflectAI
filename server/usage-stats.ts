// Daily usage counts for Riley's sign-up and weekly-user goal.
//
// This is the one read that is not scoped to a signed-in user, so it stays
// outside storage.ts and returns totals only: no user IDs, emails or journal
// text ever leave the query. The result goes to the server log as one
// "[usage]" line, because the database has no public connection and the
// Railway log is the read-only place a weekly check can see it.

import { sql } from "drizzle-orm";

export const USAGE_LOG_INTERVAL_MS = 24 * 60 * 60 * 1000;
export const USAGE_FIRST_LOG_DELAY_MS = 60 * 1000;

// Sign-ups count every account, verified or not: each distinct email in
// Better Auth's auth_user (every sign-up) or the app's users table (older
// accounts from before Better Auth). An account is new this week if its
// email was first seen in the last 7 days. Weekly active users saved or
// edited at least one entry in 7 days. Verified accounts are the distinct
// emails Better Auth has marked verified; accounts from before Better Auth
// that never signed in again have no verified flag, so they aren't counted.
// entries1/entries3 are accounts with at least 1 or 3 saved entries.
export const usageCountsQuery = sql`
  WITH accounts AS (
    SELECT lower(email) AS email, min(created_at) AS first_seen
    FROM (
      SELECT email, created_at FROM auth_user
      UNION ALL
      SELECT email, created_at FROM users
    ) AS all_accounts
    GROUP BY lower(email)
  ),
  entry_counts AS (
    SELECT count(*) AS entries FROM journal_entries GROUP BY user_id
  )
  SELECT
    (SELECT count(*) FROM accounts) AS signups_total,
    (SELECT count(*) FROM accounts
       WHERE first_seen >= now() - interval '7 days') AS signups_7d,
    (SELECT count(DISTINCT user_id) FROM journal_entries
       WHERE coalesce(updated_at, created_at) >= now() - interval '7 days') AS wau_7d,
    (SELECT count(DISTINCT lower(email)) FROM auth_user
       WHERE email_verified) AS verified_total,
    (SELECT count(*) FROM entry_counts) AS entries1_total,
    (SELECT count(*) FROM entry_counts WHERE entries >= 3) AS entries3_total
`;

export type UsageCounts = {
  signupsTotal: number;
  signupsLast7Days: number;
  weeklyActiveUsers: number;
  verifiedTotal: number;
  accountsWith1Entry: number;
  accountsWith3Entries: number;
};

// Postgres returns count(*) as a string (bigint). Anything that isn't a
// whole number of zero or more becomes null, so a bad row can never put
// text into the log line.
function toCount(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? n : null;
}

export function parseUsageRow(row: Record<string, unknown> | undefined): UsageCounts | null {
  if (!row) return null;
  const signupsTotal = toCount(row.signups_total);
  const signupsLast7Days = toCount(row.signups_7d);
  const weeklyActiveUsers = toCount(row.wau_7d);
  const verifiedTotal = toCount(row.verified_total);
  const accountsWith1Entry = toCount(row.entries1_total);
  const accountsWith3Entries = toCount(row.entries3_total);
  if (
    signupsTotal === null || signupsLast7Days === null || weeklyActiveUsers === null ||
    verifiedTotal === null || accountsWith1Entry === null || accountsWith3Entries === null
  ) {
    return null;
  }
  return {
    signupsTotal, signupsLast7Days, weeklyActiveUsers,
    verifiedTotal, accountsWith1Entry, accountsWith3Entries,
  };
}

// The weekly check reads this line from the log, so add new fields at the end.
export function formatUsageLine(counts: UsageCounts): string {
  return `[usage] signups_total=${counts.signupsTotal} signups_7d=${counts.signupsLast7Days} wau_7d=${counts.weeklyActiveUsers} verified_total=${counts.verifiedTotal} entries1_total=${counts.accountsWith1Entry} entries3_total=${counts.accountsWith3Entries}`;
}

// Runs the query and logs one line. Failures log a short fixed message, never
// the error itself, and never stop the server.
export async function logUsageCounts(
  runQuery: () => Promise<Record<string, unknown> | undefined>,
  write: (line: string) => void = console.log,
): Promise<void> {
  try {
    const counts = parseUsageRow(await runQuery());
    write(counts ? formatUsageLine(counts) : "[usage] counts unavailable: unexpected result");
  } catch {
    write("[usage] counts unavailable: query failed");
  }
}

// First line a minute after start (so every deploy logs one), then daily.
// Timers are unref'd so they never keep the process alive on shutdown.
export function scheduleUsageLog(runQuery: () => Promise<Record<string, unknown> | undefined>): void {
  const run = () => void logUsageCounts(runQuery);
  setTimeout(run, USAGE_FIRST_LOG_DELAY_MS).unref();
  setInterval(run, USAGE_LOG_INTERVAL_MS).unref();
}
