// SimLink offline cache: the page (and any sounds/) are kept on this device,
// so SimLink still opens with no internet once it has been opened here before.
const CACHE = 'simlink-v1';
const PRECACHE = ['./', 'sounds/red.mp3', 'sounds/yellow.mp3', 'sounds/cyan.mp3', 'sounds/pulse.mp3',
                  'sounds/red.wav', 'sounds/yellow.wav', 'sounds/cyan.wav', 'sounds/pulse.wav'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PRECACHE.map(u => c.add(u).catch(() => {})))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // leave Supabase etc. alone
  // Online: always fetch fresh (so updates arrive) and refresh the saved copy. Offline: use the saved copy.
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
