import { describe, expect, it } from "vitest";
import {
  averageHappiness,
  excerptAround,
  firstMatchIndex,
  matchesAnyTerm,
  parseSearchTerms,
} from "./journal-search";

describe("parseSearchTerms", () => {
  it("splits on commas, trims, lowercases and dedupes", () => {
    expect(parseSearchTerms(" Gym, workout ,,RUN, gym ")).toEqual(["gym", "workout", "run"]);
  });

  it("keeps a single phrase with spaces as one term", () => {
    expect(parseSearchTerms("morning walk")).toEqual(["morning walk"]);
  });
});

describe("matching", () => {
  const content = "Went for a long Run, then did a short workout.";

  it("matches any term, case-insensitively", () => {
    expect(matchesAnyTerm(content, ["gym", "workout"])).toBe(true);
    expect(matchesAnyTerm(content, ["gym", "swim"])).toBe(false);
  });

  it("finds the earliest match across terms", () => {
    expect(firstMatchIndex(content, ["workout", "run"])).toBe(content.indexOf("Run"));
  });
});

describe("excerptAround", () => {
  it("returns short entries whole", () => {
    expect(excerptAround("Short day.", ["day"])).toBe("Short day.");
  });

  it("cuts long entries around the match and marks the cuts", () => {
    const long = `${"a ".repeat(200)}MATCH here ${"b ".repeat(200)}`;
    const out = excerptAround(long, ["match"], 100);
    expect(out.startsWith("...")).toBe(true);
    expect(out.endsWith("...")).toBe(true);
    expect(out).toContain("MATCH");
    expect(out.length).toBeLessThanOrEqual(106);
  });

  it("does not run past the end when the match is near the end", () => {
    const long = `${"a ".repeat(200)}the end MATCH`;
    const out = excerptAround(long, ["match"], 100);
    expect(out.startsWith("...")).toBe(true);
    expect(out.endsWith("MATCH")).toBe(true);
  });

  it("falls back to the start when nothing matches", () => {
    const long = `Start of entry ${"x ".repeat(200)}`;
    expect(excerptAround(long, ["missing"], 50).startsWith("Start of entry")).toBe(true);
  });
});

describe("averageHappiness", () => {
  it("averages to one decimal place", () => {
    expect(averageHappiness([{ happinessScore: 7 }, { happinessScore: 8 }, { happinessScore: 8 }])).toBe(7.7);
  });

  it("returns null for no entries", () => {
    expect(averageHappiness([])).toBeNull();
  });
});
