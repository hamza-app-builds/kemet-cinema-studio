const CACHE = "kemet-cinema-v20261225c25";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261225c23",
  "./js/cinema-catalog.js?v=20261225c23",
  "./js/cinema-accounts.js?v=20261225c23",
  "./js/cinema-voice-studio.js?v=20261225c23",
  "./js/cinema-zip.js?v=20261225c23",
  "./js/cinema-audio.js?v=20261225c23",
  "./js/cinema-season.js?v=20261225c23",
  "./js/cinema-timeline.js?v=20261225c23",
  "./js/cinema-photo-studio.js?v=20261225c23",
  "./js/cinema-engine.js?v=20261225c23",
  "./js/cinema-v5-ui.js?v=20261225c23",
  "./js/app.js?v=20261225c23",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./assets/cast/mansour.jpg",
  "./assets/cast/ghoneim.jpg",
  "./assets/cast/nafisa.jpg",
  "./assets/cast/shika.jpg",
  "./assets/cast/officer.jpg",
  "./assets/cast/layla.jpg",
  "./assets/locations/dawwar_sunset.jpg",
  "./assets/locations/lantern_courtyard.jpg",
  "./assets/locations/nile_sunset.jpg",
  "./assets/locations/cairo_night.jpg",
  "./assets/locations/wooden_door_night.jpg"
];

self.addEventListener("install", (e) => {
  // Precache independently: one missing optional asset must not abort the whole install.
  e.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(ASSETS.map(async (asset) => {
        const response = await fetch(asset, { cache: "reload" });
        if (!response.ok) throw new Error(`Precache failed: ${asset} (${response.status})`);
        await cache.put(asset, response);
      })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      // Never delete caches owned by other apps on the same origin.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("kemet-cinema-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isCacheableAsset(request, url) {
  if (request.mode === "navigate") return true;
  // Cache only versioned/static app resources. Never cache arbitrary same-origin
  // GETs (which may contain private account or user-specific data).
  if (!/\\.(?:css|js|mjs|json|webmanifest|svg|png|jpe?g|webp|gif|woff2?)$/i.test(url.pathname)) return false;
  return true;
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.includes("/api/") || url.pathname.includes("/downloads/")) return;
  if (!isCacheableAsset(e.request, url)) return;

  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      try {
        const response = await fetch(e.request);
        const cacheControl = response.headers.get("Cache-Control") || "";
        if (response.ok && !/\\b(?:private|no-store)\\b/i.test(cacheControl)) {
          await cache.put(e.request, response.clone());
        }
        return response;
      } catch (_) {
        const hit = await cache.match(e.request);
        if (hit) return hit;
        if (e.request.mode === "navigate") {
          const shell = await cache.match("./index.html");
          if (shell) return shell;
        }
        return new Response("Offline: this resource is not cached.", {
          status: 504,
          statusText: "Gateway Timeout",
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })
  );
});
