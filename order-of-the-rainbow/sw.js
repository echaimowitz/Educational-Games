// Keeps a copy of The Order of the Rainbow on the device so it opens without internet.
// Uses the newest version when online, and the saved copy when not.
// It only looks after this folder and never touches saved progress.
const CACHE = 'order-of-the-rainbow';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add('./index.html')).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./index.html', copy))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match('./index.html'))));
});
