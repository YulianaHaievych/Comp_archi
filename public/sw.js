/* eslint-disable no-restricted-globals */
/**
 * Service Worker — TechHybrid Store PWA (ЛР №7)
 *
 * Стратегії кешування:
 *  - App Shell (/, /offline, іконки, manifest)  → прекеш при install
 *  - /_next/static/*, /icons/*                  → Cache First (файли з хешем — незмінні)
 *  - Навігація (HTML-сторінки)                  → Network First → кеш → /offline
 *  - /api/*                                     → Network First (таймаут) → кеш
 *  - зображення / шрифти                        → Stale-While-Revalidate
 *
 * Щоб змінити версію кешу — збільшіть VERSION: старі кеші видаляться в activate.
 */
const VERSION = 'v1';
const STATIC_CACHE = `static-${VERSION}`; // Cache First
const PAGES_CACHE = `pages-${VERSION}`; // Network First (HTML)
const API_CACHE = `api-${VERSION}`; // Network First (JSON)
const ASSETS_CACHE = `assets-${VERSION}`; // Stale-While-Revalidate
const ALL_CACHES = [STATIC_CACHE, PAGES_CACHE, API_CACHE, ASSETS_CACHE];

const OFFLINE_URL = '/offline';
const PRECACHE_PAGES = ['/', OFFLINE_URL];
const PRECACHE_FILES = [
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
  '/icons/apple-touch-icon.png',
];

const NETWORK_TIMEOUT_MS = 4000;
const MAX_PAGES = 30;
const MAX_API = 30;
const MAX_ASSETS = 60;

/* ------------------------------ helpers ------------------------------ */

/** fetch із таймаутом (AbortController) — щоб на повільній мережі швидше віддати кеш. */
async function fetchWithTimeout(request, ms = NETWORK_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Обрізає кеш до max записів (видаляє найстаріші). */
async function trimCache(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > max) {
    await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
  }
}

/** Знаходить у HTML/RSC-тексті шляхи до /_next/static/… (JS, CSS, шрифти). */
function extractStaticAssets(text) {
  const found = text.match(/\/_next\/static\/[^"'\\\s)<>]+/g) || [];
  return [...new Set(found)];
}

/* ------------------------------ install ------------------------------ */
/**
 * Прекешування App Shell. Окрім сторінок, витягуємо з їхнього HTML посилання на
 * /_next/static/* і кладемо їх у кеш — інакше після першого візиту (коли SW ще не
 * контролював сторінку) JS/CSS були б недоступні офлайн.
 */
async function precache() {
  const pages = await caches.open(PAGES_CACHE);
  const statics = await caches.open(STATIC_CACHE);
  const assetUrls = new Set(PRECACHE_FILES);

  for (const url of PRECACHE_PAGES) {
    try {
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) continue;
      await pages.put(url, res.clone());
      extractStaticAssets(await res.text()).forEach((u) => assetUrls.add(u));
    } catch (err) {
      console.warn('[SW] Не вдалося прекешувати', url, err);
    }
  }

  await Promise.all(
    [...assetUrls].map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) await statics.put(url, res);
      } catch (err) {
        console.warn('[SW] Не вдалося прекешувати', url, err);
      }
    }),
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
  self.skipWaiting(); // нова версія SW активується одразу, не чекаючи закриття вкладок
});

/* ------------------------------ activate ----------------------------- */

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Очищення застарілих кешів попередніх версій
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => !ALL_CACHES.includes(key)).map((key) => caches.delete(key)));
      await self.clients.claim(); // одразу контролювати відкриті вкладки
    })(),
  );
});

/* ------------------------------ strategies --------------------------- */

/** Cache First: спершу кеш, при промаху — мережа з наступним збереженням. */
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(cacheName);
    cache.put(request, response.clone());
  }
  return response;
}

/** Stale-While-Revalidate: віддаємо кеш одразу, паралельно оновлюємо його з мережі. */
async function staleWhileRevalidate(request, cacheName, max) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone()).then(() => trimCache(cacheName, max));
      }
      return response;
    })
    .catch(() => undefined);
  return cached || (await network) || Response.error();
}

/** Network First для API: мережа (з таймаутом) → кеш з позначкою X-From-Cache. */
async function apiNetworkFirst(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const response = await fetchWithTimeout(request);
    if (response.ok) {
      cache.put(request, response.clone()).then(() => trimCache(API_CACHE, MAX_API));
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) {
      const headers = new Headers(cached.headers);
      headers.set('X-From-Cache', 'true');
      return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers });
    }
    return new Response(JSON.stringify({ error: 'offline', message: 'Немає мережі та збережених даних' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

/** Network First для навігації: мережа → кеш сторінки → /offline. */
async function navigationNetworkFirst(request) {
  const cache = await caches.open(PAGES_CACHE);
  try {
    const response = await fetchWithTimeout(request);
    if (response.ok) {
      cache.put(request, response.clone()).then(() => trimCache(PAGES_CACHE, MAX_PAGES));
    }
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    const offline = await cache.match(OFFLINE_URL, { ignoreVary: true });
    return offline || new Response('Ви офлайн', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

/* ------------------------------ fetch -------------------------------- */

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // зовнішні ресурси не чіпаємо

  // RSC-запити клієнтської навігації Next.js не кешуємо: при помилці Next сам
  // зробить повну навігацію, яку вже обробить наша стратегія для документів.
  if (request.headers.get('RSC') || url.searchParams.has('_rsc')) return;

  // 1. API → Network First
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(apiNetworkFirst(request));
    return;
  }

  // 2. Статика зі стабільними/хешованими URL → Cache First
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // 3. HTML-сторінки → Network First з fallback на /offline
  if (request.mode === 'navigate') {
    event.respondWith(navigationNetworkFirst(request));
    return;
  }

  // 4. Зображення, шрифти, оптимізовані картинки → Stale-While-Revalidate
  if (request.destination === 'image' || request.destination === 'font' || url.pathname.startsWith('/_next/image')) {
    event.respondWith(staleWhileRevalidate(request, ASSETS_CACHE, MAX_ASSETS));
  }
});

/* ------------------------------ messages ----------------------------- */

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
