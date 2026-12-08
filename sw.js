const BUILD_ID = "20c582b707a7c82b"
const STATIC_FILES = ["assets/index-CAbDszXY.js","assets/index-D4sw_Mpo.css","index.html","manifest.webmanifest","icons/portal.svg","icons/portal-192.png","icons/portal-512.png"]
const cachePrefix = `portal-static:${self.registration.scope}:`
const cacheName = `${cachePrefix}${BUILD_ID}`
const home = new URL('index.html', self.registration.scope).href
const root = new URL('./', self.registration.scope).href
const staticUrls = new Set(STATIC_FILES.map(path => new URL(path, self.registration.scope).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...staticUrls].map(url => new Request(url, { cache: 'reload', redirect: 'error' })))
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('authorization') || request.headers.has('apikey')) return
  if (request.mode === 'navigate') {
    const url = new URL(request.url)
    url.search = ''
    url.hash = ''
    if (url.href !== root && url.href !== home) return
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(home, { ignoreVary: true })) ?? fetch(request)))
  } else if (staticUrls.has(request.url) && ['script', 'style', 'image', 'manifest', 'font'].includes(request.destination)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request, { ignoreVary: true })) ?? fetch(request)))
  }
})