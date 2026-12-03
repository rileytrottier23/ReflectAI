// Pending authorization codes for the Claude connector's OAuth flow. Codes
// live in memory for 5 minutes. Without limits, someone signed in could
// script the Allow step and fill memory until the server crashes, so expired
// codes are cleared on every new code and both the total and the number per
// user are capped.

export const AUTH_CODE_TTL_MS = 5 * 60 * 1000;
export const MAX_AUTH_CODES = 1000;
export const MAX_AUTH_CODES_PER_USER = 10;

export type AuthCode = {
  userId: string;
  expiresAt: number;
  codeChallenge: string;
  redirectUri: string;
  resource?: string;
};

// An S256 challenge is a base64url SHA-256 hash: exactly 43 characters.
export function isValidCodeChallenge(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
}

export type StoreResult = "stored" | "user_limit" | "full";

/**
 * Removes expired codes, then stores the new one unless the user already has
 * MAX_AUTH_CODES_PER_USER pending codes or the map holds MAX_AUTH_CODES.
 */
export function storeAuthCode(
  codes: Map<string, AuthCode>,
  code: string,
  entry: AuthCode,
  now: number = Date.now(),
): StoreResult {
  let userCount = 0;
  for (const [key, value] of Array.from(codes)) {
    if (now > value.expiresAt) {
      codes.delete(key);
    } else if (value.userId === entry.userId) {
      userCount++;
    }
  }
  if (userCount >= MAX_AUTH_CODES_PER_USER) return "user_limit";
  if (codes.size >= MAX_AUTH_CODES) return "full";
  codes.set(code, entry);
  return "stored";
}
