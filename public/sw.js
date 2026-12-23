/**
 * FRAMVIX Studio Service Worker
 * -----------------------------
 * PRIVACY & SECURITY INVARIANT:
 * - Caches ONLY public application shell & static brand/public assets.
 * - NEVER caches `/portal/*`, `/admin/*`, Supabase API calls, auth endpoints,
 *   private buckets, or signed media URLs (`token=` / `storage/v1/object/sign`).
 */

const CACHE_VERSION = 'framvix-public-v2';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/brand/framvix-logo-horizontal.png',
  '/brand/framvix-mark-dark.jpg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

function isSensitiveOrPrivateRequest(url) {
  const path = url.pathname;
  // Never cache private portals, admin routes, API endpoints, or signed storage URLs
  if (
    path.startsWith('/portal') ||
    path.startsWith('/admin') ||
    path.includes('/auth/v1/') ||
    path.includes('/rest/v1/') ||
    path.includes('/storage/v1/') ||
    path.includes('/functions/v1/') ||
    url.search.includes('token=') ||
    url.hostname.includes('supabase.co')
  ) {
    return true;
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Strictly network-only (no-store) for private/authenticated/API/signed URLs
  if (isSensitiveOrPrivateRequest(url)) {
    if (request.mode === 'navigate') {
      event.respondWith(
        fetch(request, { cache: 'no-store' }).catch(() => caches.match('/offline.html'))
      );
    } else {
      event.respondWith(fetch(request, { cache: 'no-store' }));
    }
    return;
  }

  // Only handle same-origin public navigation and public static assets
  if (url.origin !== self.location.origin) return;

  // Vite production bundles are fingerprinted under /assets/. Always ask the
  // current Pages deployment for these files before using a cached fallback.
  // This prevents a previous PWA shell from mixing old CSS/JS with new HTML.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/offline.html')))
    );
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((res) => res || caches.match('/offline.html')))
    );
    return;
  }

  // Stale-while-revalidate for public static assets (icons, fonts, public media)
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
