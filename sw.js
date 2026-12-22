// MedPost Service Worker: Cache external CDN libraries for instant page loads; always keep app files & API live
const CDN_CACHE = 'medpost-cdn-v1';
const CDN_HOSTS = [
  'cdn.tailwindcss.com',
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CDN_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  let url;
  try {
    url = new URL(event.request.url);
  } catch (_) {
    return;
  }
  if (CDN_HOSTS.some((h) => url.hostname.includes(h))) {
    event.respondWith(
      caches.open(CDN_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          const netFetch = fetch(event.request).then((resp) => {
            if (resp && resp.ok) cache.put(event.request, resp.clone()).catch(() => {});
            return resp;
          }).catch(() => cached);
          return cached || netFetch;
        })
      )
    );
    return;
  }
  event.respondWith(fetch(event.request));
});
