// Opens instantly from the saved copy, then refreshes it in the background.
// A change you upload shows up the second time the app is opened.
const CACHE = 'family-v7';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'audio/Keith.m4a', 'audio/Leah.m4a', 'audio/William.m4a', 'audio/Wyatt.m4a',
  ...['Keith', 'Leah', 'William', 'Wyatt'].flatMap(n => [`photos/${n}.webp`, `photos/${n}-white.webp`])];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  if (new URL(request.url).origin !== location.origin) return;
  const fresh = fetch(request, { cache: 'no-cache' }).then(async res => {
    if (res.status === 200) await (await caches.open(CACHE)).put(request, res.clone());
    return res;
  });
  e.respondWith(caches.match(request, { ignoreSearch: true }).then(hit => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});
