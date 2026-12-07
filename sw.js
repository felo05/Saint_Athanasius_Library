const CACHE_NAME = 'library-cache-v10';
// On a slow connection, show the saved copy after this long (and update it in the background)
const NETWORK_TIMEOUT_MS = 4000;
const CORE_ASSETS = [
    './',
    './index.html',
    './data.csv',
    './manifest.json',
    './icons/icon.svg',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/apple-touch-icon.png',
    './vendor/papaparse.min.js'
];

// Links carry the search in the address (?q=...); every one is the same page
const PAGE_KEY = new URL('./index.html', self.location).href;

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(CORE_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    // Network-first for the page itself and the book data, so visitors get
    // the latest version whenever they're online, but still work offline
    // and don't wait long on a weak connection.
    const isPage = request.mode === 'navigate';
    if (isPage || new URL(request.url).pathname.endsWith('data.csv')) {
        event.respondWith(networkFirst(request, isPage ? PAGE_KEY : request));
        return;
    }

    // Cache-first for everything else (page shell, fonts, PapaParse script).
    event.respondWith(
        caches.match(request).then((cached) => {
            if (cached) return cached;
            return fetch(request)
                .then((response) => {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
                    return response;
                })
                .catch(() => cached);
        })
    );
});

function networkFirst(request, cacheKey) {
    const network = fetch(request).then((response) => {
        if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, clone));
        }
        return response;
    });
    const cached = () => caches.match(cacheKey);
    const slow = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS)).then(cached);
    return Promise.race([network, slow])
        // Timed out with nothing saved yet: keep waiting for the network
        .then((response) => response || network)
        // Offline: use the saved copy if there is one
        .catch(() => cached().then((response) => response || network));
}
