const CACHE = "kemet-cinema-v20261225c22";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261225c22",
  "./js/cinema-catalog.js?v=20261225c22",
  "./js/cinema-accounts.js?v=20261225c22",
  "./js/cinema-voice-studio.js?v=20261225c22",
  "./js/cinema-zip.js?v=20261225c22",
  "./js/cinema-audio.js?v=20261225c22",
  "./js/cinema-season.js?v=20261225c22",
  "./js/cinema-timeline.js?v=20261225c22",
  "./js/cinema-photo-studio.js?v=20261225c22",
  "./js/cinema-engine.js?v=20261225c22",
  "./js/cinema-v5-ui.js?v=20261225c22",
  "./js/app.js?v=20261225c22",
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
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.pathname.includes("/api/") || url.pathname.includes("/downloads/") || url.origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) =>
      fetch(e.request)
        .then((res) => { if (res && res.ok) c.put(e.request, res.clone()); return res; })
        .catch(() => c.match(e.request).then((hit) => hit || c.match("./index.html")))
    )
  );
});
