import { BlockList, isIP } from "node:net";
import type { IncomingHttpHeaders } from "node:http";

// reflectai.net is proxied by Cloudflare, so Railway's X-Real-IP holds the
// Cloudflare edge address, not the visitor's. Cloudflare puts the visitor in
// CF-Connecting-IP, but anyone who reaches Railway directly (the
// *.up.railway.app domain, or Railway's edge with a forged Host) can send that
// header too. So it is only trusted when X-Real-IP is a Cloudflare address.
// shortcut: ranges copied from cloudflare.com/ips on 2026-12-13; refresh if Cloudflare adds one.
const CLOUDFLARE_RANGES = [
  "173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22",
  "141.101.64.0/18", "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20",
  "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13",
  "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
  "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32",
  "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32",
];

const cloudflare = new BlockList();
for (const cidr of CLOUDFLARE_RANGES) {
  const [network, bits] = cidr.split("/");
  cloudflare.addSubnet(network, Number(bits), isIP(network) === 6 ? "ipv6" : "ipv4");
}

function isCloudflareIp(ip: string): boolean {
  const version = isIP(ip);
  return version !== 0 && cloudflare.check(ip, version === 6 ? "ipv6" : "ipv4");
}

function headerValue(value: string | string[] | undefined): string | undefined {
  return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
}

/** Header the server fills with the resolved visitor IP; Better Auth reads it. */
export const CLIENT_IP_HEADER = "x-reflectai-client-ip";

/** The visitor's IP, or undefined when Railway sent no X-Real-IP. */
export function getClientIp(headers: IncomingHttpHeaders): string | undefined {
  const peer = headerValue(headers["x-real-ip"]);
  if (!peer) return undefined;
  const visitor = headerValue(headers["cf-connecting-ip"]);
  if (visitor && isIP(visitor) && isCloudflareIp(peer)) return visitor;
  return peer;
}

/** Overwrites CLIENT_IP_HEADER so a value sent by the visitor never survives. */
export function setClientIpHeader(req: { headers: IncomingHttpHeaders }): void {
  const ip = getClientIp(req.headers);
  if (ip) req.headers[CLIENT_IP_HEADER] = ip;
  else delete req.headers[CLIENT_IP_HEADER];
}
