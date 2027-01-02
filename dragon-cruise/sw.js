// Keeps a copy of Dragon Cruise on the device so it opens without internet.
// Uses the newest version when online, and the saved copy when not.
// It only looks after this folder and never touches saved progress.
const CACHE = 'dragon-cruise';
const FILES = ['./index.html', './style.css', './js/puzzles.js', './js/world.js', './js/art.js', './js/sound.js', './js/game.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), page = e.request.mode === 'navigate';
  const key = page ? './index.html' : FILES.find(f => new URL(f, self.registration.scope).pathname === url.pathname);
  if (e.request.method !== 'GET' || !key) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(key))));
});
