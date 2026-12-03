import { describe, expect, it } from "vitest";
import {
  AUTH_CODE_TTL_MS,
  MAX_AUTH_CODES,
  MAX_AUTH_CODES_PER_USER,
  isValidCodeChallenge,
  storeAuthCode,
  type AuthCode,
} from "./oauth-codes";

const now = 1_000_000;
const entry = (userId: string, expiresAt = now + AUTH_CODE_TTL_MS): AuthCode => ({
  userId,
  expiresAt,
  codeChallenge: "c".repeat(43),
  redirectUri: "https://claude.ai/api/mcp/auth_callback",
});

describe("storeAuthCode", () => {
  it("stores a code", () => {
    const codes = new Map<string, AuthCode>();
    expect(storeAuthCode(codes, "a", entry("1"), now)).toBe("stored");
    expect(codes.has("a")).toBe(true);
  });

  it("clears expired codes before storing", () => {
    const codes = new Map<string, AuthCode>([["old", entry("1", now - 1)]]);
    storeAuthCode(codes, "new", entry("2"), now);
    expect(codes.has("old")).toBe(false);
    expect(codes.has("new")).toBe(true);
  });

  it("caps pending codes per user", () => {
    const codes = new Map<string, AuthCode>();
    for (let i = 0; i < MAX_AUTH_CODES_PER_USER; i++) {
      expect(storeAuthCode(codes, `u1-${i}`, entry("1"), now)).toBe("stored");
    }
    expect(storeAuthCode(codes, "u1-extra", entry("1"), now)).toBe("user_limit");
    expect(codes.has("u1-extra")).toBe(false);
    // Another user is unaffected.
    expect(storeAuthCode(codes, "u2", entry("2"), now)).toBe("stored");
  });

  it("lets a user add codes again once old ones expire", () => {
    const codes = new Map<string, AuthCode>();
    for (let i = 0; i < MAX_AUTH_CODES_PER_USER; i++) storeAuthCode(codes, `u1-${i}`, entry("1"), now);
    expect(storeAuthCode(codes, "later", entry("1", now + 2 * AUTH_CODE_TTL_MS), now + AUTH_CODE_TTL_MS + 1)).toBe("stored");
  });

  it("caps the total number of pending codes", () => {
    const codes = new Map<string, AuthCode>();
    for (let i = 0; i < MAX_AUTH_CODES; i++) codes.set(`c${i}`, entry(`user${i}`));
    expect(storeAuthCode(codes, "one-more", entry("new-user"), now)).toBe("full");
    expect(codes.size).toBe(MAX_AUTH_CODES);
  });
});

describe("isValidCodeChallenge", () => {
  it("accepts a 43-character base64url value", () => {
    expect(isValidCodeChallenge("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")).toBe(true);
  });

  it("rejects wrong lengths, other characters and non-strings", () => {
    expect(isValidCodeChallenge("a".repeat(42))).toBe(false);
    expect(isValidCodeChallenge("a".repeat(44))).toBe(false);
    expect(isValidCodeChallenge("a".repeat(42) + "=")).toBe(false);
    expect(isValidCodeChallenge(["a".repeat(43)])).toBe(false);
    expect(isValidCodeChallenge(undefined)).toBe(false);
  });
});
