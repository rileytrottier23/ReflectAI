import { describe, expect, it } from "vitest";
import { formatUsageLine, logUsageCounts, parseUsageRow } from "./usage-stats";

describe("parseUsageRow", () => {
  it("reads Postgres bigint counts returned as strings", () => {
    expect(parseUsageRow({ signups_total: "12", signups_7d: "3", wau_7d: "5" })).toEqual({
      signupsTotal: 12,
      signupsLast7Days: 3,
      weeklyActiveUsers: 5,
    });
  });

  it("rejects anything that is not a whole count", () => {
    expect(parseUsageRow(undefined)).toBeNull();
    expect(parseUsageRow({ signups_total: "12", signups_7d: "3" })).toBeNull();
    expect(parseUsageRow({ signups_total: "a@b.com", signups_7d: "3", wau_7d: "5" })).toBeNull();
    expect(parseUsageRow({ signups_total: "-1", signups_7d: "3", wau_7d: "5" })).toBeNull();
    expect(parseUsageRow({ signups_total: "1.5", signups_7d: "3", wau_7d: "5" })).toBeNull();
  });
});

describe("logUsageCounts", () => {
  it("logs one line of numbers only", async () => {
    const lines: string[] = [];
    await logUsageCounts(async () => ({ signups_total: "12", signups_7d: "3", wau_7d: "5" }), (l) => lines.push(l));
    expect(lines).toEqual(["[usage] signups_total=12 signups_7d=3 wau_7d=5"]);
    expect(lines[0]).toMatch(/^\[usage\] signups_total=\d+ signups_7d=\d+ wau_7d=\d+$/);
  });

  it("never logs the query result when it is not counts", async () => {
    const lines: string[] = [];
    await logUsageCounts(async () => ({ signups_total: "someone@example.com", signups_7d: "1", wau_7d: "1" }), (l) => lines.push(l));
    expect(lines).toEqual(["[usage] counts unavailable: unexpected result"]);
  });

  it("never logs the error text when the query fails", async () => {
    const lines: string[] = [];
    await logUsageCounts(async () => {
      throw new Error("secret detail someone@example.com");
    }, (l) => lines.push(l));
    expect(lines).toEqual(["[usage] counts unavailable: query failed"]);
  });
});

describe("formatUsageLine", () => {
  it("matches the format the weekly check reads", () => {
    expect(formatUsageLine({ signupsTotal: 0, signupsLast7Days: 0, weeklyActiveUsers: 0 }))
      .toBe("[usage] signups_total=0 signups_7d=0 wau_7d=0");
  });
});
