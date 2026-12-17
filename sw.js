/* Offline copy of «Капитал Без Суеты». Pages come from the network first; hashed build files never change, so they come from the cache.
   The build writes the file list below (see vite.config.ts). */
const CACHE = 'kbs3-mxrrqtgk';
const CORE = ["./","manifest.webmanifest","icon.svg","icon-192.png","assets/index-Cbj101Bj.js","assets/en-BxWO3kJ6.js","assets/ru-g_1f7eyi.js","assets/scene-C-yNuuvu.js","assets/uz-DCiRMX2o.js","assets/cormorant-cyrillic-wght-italic-C6Ut3NuG.woff2","assets/cormorant-cyrillic-wght-normal-C1_dtFTU.woff2","assets/cormorant-latin-wght-italic-BMf3v8-7.woff2","assets/cormorant-latin-wght-normal-D7itQ8IL.woff2","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-BBKw27sY.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // reviews (Supabase) always go to the network
  const put = res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; };
  if (u.pathname.includes('/assets/')) { e.respondWith(caches.match(r).then(m => m || fetch(r).then(put))); return; }
  e.respondWith(fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
