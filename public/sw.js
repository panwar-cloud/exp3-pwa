const STATIC_CACHE = 'exp3-static-v1'
const RUNTIME_CACHE = 'exp3-runtime-v1'
const API_CACHE = 'exp3-api-v1'

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
]
const API_HOST = 'jsonplaceholder.typicode.com'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  const keep = [STATIC_CACHE, RUNTIME_CACHE, API_CACHE]
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !keep.includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') {
    return
  }

  const url = new URL(request.url)

  // Runtime caching for API responses: network-first with cache fallback.
  if (url.hostname === API_HOST) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          const copy = networkResponse.clone()
          caches.open(API_CACHE).then((cache) => cache.put(request, copy))
          return networkResponse
        })
        .catch(() => caches.match(request)),
    )
    return
  }

  // Navigation fallback so key page is still usable when offline.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/offline.html')))
    return
  }

  // Static/runtime assets: cache-first with network update.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached
      }
      return fetch(request).then((networkResponse) => {
        const copy = networkResponse.clone()
        caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy))
        return networkResponse
      })
    }),
  )
})
