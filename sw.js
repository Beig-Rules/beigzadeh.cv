// Beigzadeh.cv offline cache — cache-first for same-origin GETs, network refresh in background.
const CACHE = "beigzadeh-cv-v16";
const CORE = ["/", "/resume.txt", "/share.jpg", "/logo.png", "/Ahmadreza-Beigzadeh-Resume.pdf", "/fonts.css", "/fonts/Vazirmatn-arabic.woff2", "/fonts/SpaceGrotesk-latin.woff2"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((res) => { const copy=res.clone(); caches.open(CACHE).then((c)=>c.put("/",copy)); return res; }).catch(() => caches.match("/")));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
