// Pure helpers for the connector's search_entries tool. Entry text is
// encrypted at rest, so matching happens in memory after decryption.

export const EXCERPT_LENGTH = 200;

// "gym, workout,run" -> ["gym", "workout", "run"]. Lowercased, blanks dropped,
// duplicates removed.
export function parseSearchTerms(query: string): string[] {
  const terms = query
    .split(",")
    .map((t) => t.trim().toLocaleLowerCase())
    .filter((t) => t.length > 0);
  return Array.from(new Set(terms));
}

// Index of the earliest match of any term, or -1 if none match.
export function firstMatchIndex(content: string, terms: string[]): number {
  const haystack = content.toLocaleLowerCase();
  let best = -1;
  for (const term of terms) {
    const i = haystack.indexOf(term);
    if (i !== -1 && (best === -1 || i < best)) best = i;
  }
  return best;
}

export function matchesAnyTerm(content: string, terms: string[]): boolean {
  return firstMatchIndex(content, terms) !== -1;
}

// About EXCERPT_LENGTH characters around the first match, with "..." where
// text was cut. Falls back to the start of the entry if nothing matches.
export function excerptAround(content: string, terms: string[], length = EXCERPT_LENGTH): string {
  const text = content.replace(/\s+/g, " ").trim();
  if (text.length <= length) return text;
  const match = Math.max(firstMatchIndex(text, terms), 0);
  let start = Math.max(0, match - Math.floor(length / 3));
  if (start + length > text.length) start = text.length - length;
  const end = start + length;
  return `${start > 0 ? "..." : ""}${text.slice(start, end).trim()}${end < text.length ? "..." : ""}`;
}

// Average happiness score, rounded to one decimal place; null for no entries.
export function averageHappiness(entries: { happinessScore: number }[]): number | null {
  if (entries.length === 0) return null;
  const total = entries.reduce((sum, e) => sum + e.happinessScore, 0);
  return Math.round((total / entries.length) * 10) / 10;
}
