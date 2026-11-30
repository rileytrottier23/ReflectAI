import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";

// The service worker lives in client/public (served as-is, not bundled), so
// load it into a sandbox and call its routing function directly.
const swSource = fs.readFileSync(
  path.resolve(import.meta.dirname, "../client/public/sw.js"),
  "utf8",
);
const sandbox: Record<string, unknown> = {
  URL,
  self: { addEventListener: () => {}, location: { origin: "https://reflectai.net" } },
};
vm.runInNewContext(swSource, sandbox);
const strategyFor = sandbox.strategyFor as (
  method: string,
  url: string,
  origin: string,
  mode: string,
) => string;

const origin = "https://reflectai.net";
const get = (p: string, mode = "cors") => strategyFor("GET", origin + p, origin, mode);

describe("service worker routing", () => {
  it("never caches journal, report, user or auth API calls", () => {
    for (const p of [
      "/api/journal/entries",
      "/api/journal/entries/2026-11-30",
      "/api/counselor/reports/monthly",
      "/api/user",
      "/api/auth/get-session",
    ]) {
      expect(get(p)).toBe("network");
    }
  });

  it("leaves the Claude connection and OAuth routes alone, even as page loads", () => {
    for (const p of ["/mcp", "/oauth/authorize?client_id=x", "/oauth/token", "/.well-known/oauth-authorization-server"]) {
      expect(get(p)).toBe("network");
      expect(get(p, "navigate")).toBe("network");
    }
  });

  it("ignores anything that isn't a GET", () => {
    expect(strategyFor("POST", origin + "/assets/index-abc.js", origin, "cors")).toBe("network");
    expect(strategyFor("DELETE", origin + "/api/journal/entries/2026-11-30", origin, "cors")).toBe("network");
  });

  it("ignores other sites such as Google Fonts", () => {
    expect(strategyFor("GET", "https://fonts.googleapis.com/css2?family=Inter", origin, "no-cors")).toBe("network");
  });

  it("serves app pages from the network with an offline fallback", () => {
    expect(get("/", "navigate")).toBe("page");
    expect(get("/journal", "navigate")).toBe("page");
  });

  it("caches only hashed build files and icons", () => {
    expect(get("/assets/index-abc123.js")).toBe("cache-first");
    expect(get("/icons/icon-192.png")).toBe("cache-first");
    expect(get("/manifest.webmanifest")).toBe("network");
    expect(get("/sw.js")).toBe("network");
  });
});

describe("web app manifest", () => {
  const publicDir = path.resolve(import.meta.dirname, "../client/public");
  const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, "manifest.webmanifest"), "utf8"));

  it("has what browsers need to offer install", () => {
    expect(manifest.name).toBe("ReflectAI");
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
  });

  it("points only at icon files that exist", () => {
    for (const icon of manifest.icons) {
      expect(fs.existsSync(path.join(publicDir, icon.src))).toBe(true);
    }
  });
});
