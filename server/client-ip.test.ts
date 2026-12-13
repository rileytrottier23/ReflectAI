import { describe, expect, it } from "vitest";
import { CLIENT_IP_HEADER, getClientIp, setClientIpHeader } from "./client-ip";

const CLOUDFLARE_EDGE = "172.70.1.2"; // inside 172.64.0.0/13
const CLOUDFLARE_EDGE_V6 = "2a06:98c0:3600::103";
const VISITOR = "203.0.113.7";
const NOT_CLOUDFLARE = "198.51.100.20";

describe("getClientIp", () => {
  it("uses CF-Connecting-IP when the request came through Cloudflare", () => {
    expect(getClientIp({ "x-real-ip": CLOUDFLARE_EDGE, "cf-connecting-ip": VISITOR })).toBe(VISITOR);
    expect(getClientIp({ "x-real-ip": CLOUDFLARE_EDGE_V6, "cf-connecting-ip": "2001:db8::1" })).toBe("2001:db8::1");
  });

  it("ignores a spoofed CF-Connecting-IP on a direct request", () => {
    expect(getClientIp({ "x-real-ip": NOT_CLOUDFLARE, "cf-connecting-ip": VISITOR })).toBe(NOT_CLOUDFLARE);
  });

  it("ignores a CF-Connecting-IP that isn't an IP address", () => {
    expect(getClientIp({ "x-real-ip": CLOUDFLARE_EDGE, "cf-connecting-ip": "not-an-ip" })).toBe(CLOUDFLARE_EDGE);
  });

  it("falls back to X-Real-IP when CF-Connecting-IP is missing", () => {
    expect(getClientIp({ "x-real-ip": NOT_CLOUDFLARE })).toBe(NOT_CLOUDFLARE);
    expect(getClientIp({ "x-real-ip": CLOUDFLARE_EDGE })).toBe(CLOUDFLARE_EDGE);
  });

  it("returns undefined when both headers are missing", () => {
    expect(getClientIp({})).toBeUndefined();
    expect(getClientIp({ "cf-connecting-ip": VISITOR })).toBeUndefined();
  });
});

describe("setClientIpHeader", () => {
  it("overwrites a client-supplied value", () => {
    const req = { headers: { "x-real-ip": NOT_CLOUDFLARE, [CLIENT_IP_HEADER]: VISITOR } };
    setClientIpHeader(req);
    expect(req.headers[CLIENT_IP_HEADER]).toBe(NOT_CLOUDFLARE);
  });

  it("removes a client-supplied value when no IP can be resolved", () => {
    const req = { headers: { [CLIENT_IP_HEADER]: VISITOR } as Record<string, string> };
    setClientIpHeader(req);
    expect(req.headers[CLIENT_IP_HEADER]).toBeUndefined();
  });
});
