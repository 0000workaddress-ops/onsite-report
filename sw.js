const CACHE = 'onsite-report-v228';
const HOME = new URL('./index.html', self.location.href).href;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.add(new Request(HOME, { cache: 'reload' }))
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith('onsite-report-') && key !== CACHE
        ).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE).then(cache =>
              cache.put(HOME, copy)
            )
          );
        }
        return response;
      }).catch(() =>
        caches.match(HOME).then(response =>
          response || Response.error()
        )
      )
    );
  }
});

self.addEventListener('message', event => {
  if(event.data?.type === 'ONSITE_SKIP_WAITING') event.waitUntil(self.skipWaiting());
});
