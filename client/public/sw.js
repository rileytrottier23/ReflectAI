// ReflectAI service worker. It exists so the app can be installed to a home
// screen and shows a friendly page when offline. It never stores journal data:
// API, auth and Claude-connection responses always go straight to the network
// and are never written to the cache.
const CACHE = "reflectai-static-v1";
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/icons/icon-192.png"];

// Decides how a request is handled. Kept as a plain function so it can be
// tested (server/service-worker.test.ts).
//   "network"         - not touched by the service worker at all
//   "page"            - network, falling back to the offline page
//   "cache-first"     - static build files and icons
function strategyFor(method, url, origin, mode) {
  if (method !== "GET") return "network";
  const u = new URL(url);
  if (u.origin !== origin) return "network";
  const p = u.pathname;
  if (
    p.startsWith("/api/") ||
    p === "/api" ||
    p.startsWith("/mcp") ||
    p.startsWith("/oauth") ||
    p.startsWith("/.well-known/")
  ) {
    return "network";
  }
  if (mode === "navigate") return "page";
  // Vite puts content-hashed files under /assets/, so a cached copy never goes stale.
  if (p.startsWith("/assets/") || p.startsWith("/icons/")) return "cache-first";
  return "network";
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const strategy = strategyFor(req.method, req.url, self.location.origin, req.mode);

  if (strategy === "page") {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  if (strategy === "cache-first") {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((cache) => cache.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
  // "network": don't call respondWith, so the browser handles it normally.
});
