const CACHE_PREFIX = "edenfood-site";
const SHELL_CACHE = "edenfood-site-shell-20261227-v3";
const SHELL_URLS = [
  "/",
  "/index.html",
  "/styles.css?v=raffle-closed-20261110",
  "/storefront.css?v=shift-photo-20261118",
  "/menu-search.css?v=street-199-search-20261005",
  "/eden-refresh.css?v=20261227-v3",
  "/holiday-raffle.css?v=20261202-v1",
  "/reviews.css?v=20261213-v2",
  "/menu-data.js?v=20261210-v1",
  "/extra-menu-data.js?v=sushi-trifle-20261127-v1",
  "/street-menu-data.js?v=menu-prices-20261031-v1",
  "/seasonal-menu-data.js?v=20261212-v3",
  "/menu-search.js?v=street-199-search-20261005",
  "/public-catalog.js?v=20261227-v3",
  "/reviews.js?v=20261213-v2",
  "/app.js?v=20261227-v3",
  "/assets/logo-eden.webp",
  "/assets/items/nori-100-gray.png",
  "/assets/snacks/fries.webp",
  "/assets/snacks/cheese-sticks.webp",
  "/assets/snacks/nuggets.webp",
  "/assets/snacks/potato-balls.webp",
  "/assets/sets/mognu.png",
  "/assets/rolls/tuna-tataki.png",
  "/assets/rolls/double-shrimp.png",
  "/assets/rolls/philadelphia-tataki-mango.png",
  "/assets/soups/tom-yam.jpg",
  "/assets/extras/sushi-trifle.jpg",
  "/assets/holiday/eden-fir.webp",
  "/assets/holiday/eden-snowman.webp",
  "/assets/holiday/eden-hat.webp",
  "/assets/holiday/new-year-raffle-2027.jpg?v=20261203-v1",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== SHELL_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirstPage(request) {
  const cache = await caches.open(SHELL_CACHE);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response.ok) {
      try {
        await cache.put("/index.html", response.clone());
      } catch {
        /* A full storage quota must not prevent the live page from opening. */
      }
    }
    if (response.status >= 500) {
      return (await cache.match("/index.html")) || response;
    }
    return response;
  } catch {
    return (
      (await cache.match("/index.html")) ||
      new Response(
        "<!doctype html><html lang='ru'><meta charset='utf-8'><meta name='viewport' content='width=device-width'><title>EDEN</title><body style='margin:0;padding:32px;background:#111;color:#fff;font:18px system-ui'><h1>EDEN</h1><p>Сайт временно недоступен. Проверьте интернет и обновите страницу.</p></body></html>",
        { headers: { "Content-Type": "text/html; charset=utf-8" } },
      )
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function cacheFirstAsset(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) {
    try {
      await cache.put(request, response.clone());
    } catch {
      /* Serve the live response even if the device has no cache space left. */
    }
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirstAsset(request, SHELL_CACHE));
  }
});
