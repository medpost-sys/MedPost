// MedPost Lightweight Service Worker for Standalone Full-Screen PWA Install
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Always use network so live updates and Google Apps Script calls are never stale
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request));
});
