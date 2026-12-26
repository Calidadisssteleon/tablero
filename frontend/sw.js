const CACHE_NAME = 'tablero-calidad-v16';
const CORE_ASSETS = [
  './',
  './index.html',
  './temario-original.js',
  './manifest.webmanifest',
  './assets/logo-especialidad.png',
  './assets/logo-especialidad-hd.png',
  './assets/logo-issste-icon.png',
  './assets/hoja-membretada-issste-2026.png',
  './assets/pwa-icon-192.png',
  './assets/pwa-icon-512.png',
  './assets/pwa-icon-maskable-512.png',
  './assets/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Nunca interceptar llamadas al backend de Google Apps Script ni dominios externos de API
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      const networkFetch = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification.data || {};
  const avisoId = data.avisoId || '';
  const targetHash = avisoId ? '#avisos/' + avisoId : '#avisos';
  const targetUrl = new URL('./' + targetHash, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          client.postMessage({ type: 'OPEN_AVISO', avisoId });
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    payload = { title: 'Tablero Calidad · ISSSTE León', body: event.data ? event.data.text() : 'Tienes una nueva notificación.' };
  }
  const d = (payload && payload.data) || {};
  const n = (payload && payload.notification) || {};
  const title = d.title || n.title || payload.title || 'Tablero Calidad · ISSSTE León';
  const body = d.body || n.body || payload.body || 'Hay un nuevo aviso en el tablero.';
  const avisoId = d.avisoId || payload.avisoId || '';
  const rawBadge = d.badge !== undefined ? d.badge : payload.badge;
  const badgeNum = rawBadge !== undefined && rawBadge !== '' ? Number(rawBadge) : NaN;

  const options = {
    body,
    icon: './assets/pwa-icon-192.png',
    badge: './assets/pwa-icon-192.png',
    tag: avisoId ? ('aviso-' + avisoId) : 'tablero-aviso',
    renotify: true,
    data: { avisoId }
  };

  event.waitUntil((async () => {
    if (!Number.isNaN(badgeNum) && self.navigator && 'setAppBadge' in self.navigator) {
      try {
        if (badgeNum > 0) await self.navigator.setAppBadge(badgeNum);
        else if ('clearAppBadge' in self.navigator) await self.navigator.clearAppBadge();
      } catch (_) {}
    }
    await self.registration.showNotification(title, options);
  })());
});
