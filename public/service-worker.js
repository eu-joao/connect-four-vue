const CACHE_NAME = 'lig4-v1'
const APP_BASE = new URL('./', self.registration.scope)
const APP_SHELL = [
  new URL('./', APP_BASE).toString(),
  new URL('manifest.webmanifest', APP_BASE).toString(),
  new URL('icons/app-icon.svg', APP_BASE).toString(),
  new URL('icons/app-icon-180.png', APP_BASE).toString(),
  new URL('icons/app-icon-192.png', APP_BASE).toString(),
  new URL('icons/app-icon-512.png', APP_BASE).toString(),
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(APP_SHELL)
        const appPage = await cache.match(new URL('./', APP_BASE))
        if (appPage === undefined) throw new Error('Não foi possível armazenar a página inicial.')

        const appHtml = await appPage.text()
        const assetUrls = [...appHtml.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
          .map(([, path]) => new URL(path, APP_BASE))
          .filter((url) => url.origin === self.location.origin)
          .map((url) => url.toString())

        await cache.addAll(assetUrls)
      })
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const requestUrl = new URL(request.url)

  if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          return response
        })
        .catch(async () => {
          const cachedPage = await caches.match(request)
          return cachedPage ?? (await caches.match(new URL('./', APP_BASE)))
        }),
    )
    return
  }

  event.respondWith(
    caches.match(request).then(async (cachedResponse) => {
      if (cachedResponse) return cachedResponse

      const response = await fetch(request)
      if (response.ok) {
        const copy = response.clone()
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
      }
      return response
    }),
  )
})
