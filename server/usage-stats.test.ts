import { describe, expect, it } from "vitest";
import { formatUsageLine, logUsageCounts, parseUsageRow } from "./usage-stats";

const goodRow = {
  signups_total: "12", signups_7d: "3", wau_7d: "5",
  verified_total: "9", entries1_total: "7", entries3_total: "4",
};

describe("parseUsageRow", () => {
  it("reads Postgres bigint counts returned as strings", () => {
    expect(parseUsageRow(goodRow)).toEqual({
      signupsTotal: 12,
      signupsLast7Days: 3,
      weeklyActiveUsers: 5,
      verifiedTotal: 9,
      accountsWith1Entry: 7,
      accountsWith3Entries: 4,
    });
  });

  it("rejects anything that is not a whole count", () => {
    expect(parseUsageRow(undefined)).toBeNull();
    expect(parseUsageRow({ ...goodRow, wau_7d: undefined })).toBeNull();
    expect(parseUsageRow({ ...goodRow, signups_total: "a@b.com" })).toBeNull();
    expect(parseUsageRow({ ...goodRow, signups_total: "-1" })).toBeNull();
    expect(parseUsageRow({ ...goodRow, signups_total: "1.5" })).toBeNull();
  });

  it.each(Object.keys(goodRow))("rejects a missing or non-numeric %s", (field) => {
    expect(parseUsageRow({ ...goodRow, [field]: undefined })).toBeNull();
    expect(parseUsageRow({ ...goodRow, [field]: "a@b.com" })).toBeNull();
  });
});

describe("logUsageCounts", () => {
  it("logs one line of numbers only", async () => {
    const lines: string[] = [];
    await logUsageCounts(async () => goodRow, (l) => lines.push(l));
    expect(lines).toEqual(["[usage] signups_total=12 signups_7d=3 wau_7d=5 verified_total=9 entries1_total=7 entries3_total=4"]);
    expect(lines[0]).toMatch(/^\[usage\] signups_total=\d+ signups_7d=\d+ wau_7d=\d+ verified_total=\d+ entries1_total=\d+ entries3_total=\d+$/);
  });

  it("never logs the query result when it is not counts", async () => {
    const lines: string[] = [];
    await logUsageCounts(async () => ({ ...goodRow, signups_total: "someone@example.com" }), (l) => lines.push(l));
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
    expect(formatUsageLine({
      signupsTotal: 0, signupsLast7Days: 0, weeklyActiveUsers: 0,
      verifiedTotal: 0, accountsWith1Entry: 0, accountsWith3Entries: 0,
    }))
      .toBe("[usage] signups_total=0 signups_7d=0 wau_7d=0 verified_total=0 entries1_total=0 entries3_total=0");
  });
});
