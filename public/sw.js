/* Manga Store Finder — service worker for GitHub Pages project URL */
const CACHE_NAME = 'manga-store-finder-v4';

function scopeUrl(path = '') {
  return new URL(path, self.registration.scope).href;
}

const SHELL_ASSETS = [
  scopeUrl('./'),
  scopeUrl('./index.html'),
  scopeUrl('./manifest.json'),
  scopeUrl('./logo.png'),
  scopeUrl('./icon-192.png'),
  scopeUrl('./icon-512.png'),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          SHELL_ASSETS.map((asset) =>
            cache.add(asset).catch(() => {
              /* ignore individual shell asset failures so install still succeeds */
            }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

function isApiRequest(url) {
  return (
    url.hostname.includes('nominatim.openstreetmap.org') ||
    url.hostname.includes('overpass-api.de') ||
    url.hostname.includes('overpass.kumi.systems') ||
    url.hostname.includes('maps.mail.ru') ||
    url.hostname.includes('overpass') ||
    url.pathname.includes('/api/')
  );
}

function isNavigationRequest(request) {
  return request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
}

function isAppRequest(url) {
  return url.href.startsWith(self.registration.scope);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (isApiRequest(url)) {
    event.respondWith(fetch(request));
    return;
  }

  // Ignore requests outside the project Pages path (prevents root 404 loops).
  if (url.origin === self.location.origin && !isAppRequest(url)) {
    return;
  }

  if (isNavigationRequest(request)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && isAppRequest(url)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then(
              (cached) =>
                cached || caches.match(scopeUrl('./index.html')) || caches.match(scopeUrl('./')),
            ),
        ),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && isAppRequest(url)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    }),
  );
});
