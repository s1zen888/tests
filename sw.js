/* Offline copy of «Капитал Без Суеты». Pages come from the network first; hashed build files never change, so they come from the cache.
   The build writes the file list below (see vite.config.ts). */
const CACHE = 'kbs3-mxt1k56h';
const CORE = ["./","manifest.webmanifest","icon.svg","icon-192.png","assets/index-BuHu6jHV.js","assets/audio-BKZQ01Gz.js","assets/blueprint-u7c_a_fp.js","assets/en-BxWO3kJ6.js","assets/mint-B5CfgLR1.js","assets/ru-On0PQ3Jj.js","assets/scene-C-6NgqPb.js","assets/uz-DCiRMX2o.js","assets/blueprint-dLN-fr9S.css","assets/calc2-DVnrOBwM.css","assets/cormorant-cyrillic-wght-italic-C6Ut3NuG.woff2","assets/cormorant-cyrillic-wght-normal-C1_dtFTU.woff2","assets/cormorant-latin-wght-italic-BMf3v8-7.woff2","assets/cormorant-latin-wght-normal-D7itQ8IL.woff2","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-BoH7aH1g.css","assets/learn-BTxy6Y1M.css","assets/mint-CcYQjXzB.css","assets/people-BEqc0rib.css","assets/reviews-Cjx-EZP4.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
/* Cache Storage is shared by every site on the origin (all GitHub Pages projects of one account), so only this app's
   caches are ever removed: older 'kbs3-<build>' ones and the previous site's 'kbs-v<n>'. The newest previous build is
   kept, so a tab opened before a deploy can still load its own hashed chunks (language packs, 3D scene). */
const stamp = x => parseInt(x.slice(5), 36) || 0;
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => {
  const old = k.filter(x => x.startsWith('kbs3-') && x !== CACHE).sort((a, b) => stamp(b) - stamp(a));
  const drop = [...old.slice(1), ...k.filter(x => /^kbs-v\d+$/.test(x))];
  return Promise.all(drop.map(x => caches.delete(x)));
}).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // reviews (Supabase) always go to the network
  const put = res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; };
  // this build's cache first, then the kept previous one (old hashed chunks for tabs opened before a deploy)
  const hit = (q, o) => caches.open(CACHE).then(c => c.match(q, o)).then(m => m || caches.match(q, o));
  if (u.pathname.includes('/assets/')) { e.respondWith(hit(r).then(m => m || fetch(r).then(put))); return; }
  e.respondWith(fetch(r).then(put).catch(() => hit(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? hit('./') : Response.error()))));
});
