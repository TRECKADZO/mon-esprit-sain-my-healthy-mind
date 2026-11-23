const CACHE_NAME = 'mes-cache-v3';
// Never pre-cache the HTML shell: a stale shell points at build files that no
// longer exist after an update, which leaves the app on a blank screen.
const STATIC_ASSETS = [
  '/icon-192.png',
  '/icon-512.png',
];

// Install: pre-cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS.map(url => new Request(url, { cache: 'reload' })))
        .catch(() => {
          // Ignore individual failures
        });
    })
  );
  // Pas de prise de contrôle automatique : la nouvelle version attend que
  // l'utilisateur clique « Mettre à jour » (sinon la page se rechargeait toute
  // seule en pleine consultation et réaffichait l'ancienne version).
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: Network first, fallback to cache
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET') return;
  if (!request.url.startsWith(self.location.origin)) return;
  // Skip API calls — always network
  if (request.url.includes('/api/') || request.url.includes('base44')) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Only cache successful HTML/JS/CSS/image responses
        if (response.ok && (
          request.destination === 'script' ||
          request.destination === 'style' ||
          request.destination === 'image' ||
          request.destination === 'font'
        )) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => {
        // Offline fallback: serve from cache
        return caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.destination === 'document') {
            return new Response(
              '<!doctype html><meta charset="utf-8"><title>Hors ligne</title>' +
              '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;' +
              'font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;text-align:center;padding:24px">' +
              '<div><p style="font-size:16px;margin:0 0 12px">Vous êtes hors ligne.</p>' +
              '<button onclick="location.reload()" style="padding:10px 18px;border:1px solid #cbd5e1;' +
              'border-radius:10px;background:#fff;font-size:14px">Réessayer</button></div></div>',
              { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
            );
          }
          return new Response('Offline', { status: 503 });
        });
      })
  );
});

// Background Sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => client.postMessage({ type: 'SYNC_REQUEST' }));
      })
    );
  }
});

// Push notifications
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'MonEspritSain';
  const options = {
    body: data.body || '',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: data.tag || 'default',
    data: { url: data.url || '/' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url || '/')
  );
});
