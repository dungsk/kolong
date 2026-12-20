// Same pattern as the sibling apps (kolong-*/sw.js) rather than ?v= on links: ?v= would not reach the module
// imports (core.js, link.js...) and every change would need many hand edits; here one CACHE bump is enough.
// Network first for our own files (revalidated, so a phone never keeps an old css/js), the cached copy when offline.
// Only our own old caches are deleted: the sibling apps share this origin's cache storage.
// No precache list: the meadow loads many sprites and parts, what was opened once is what works offline.
const CACHE = 'kolong-meadow-v33';

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html']))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kolong-meadow-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' })
    .then(r => { const copy = r.clone(); if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
