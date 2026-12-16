# Лабораторна робота №7: Progressive Web App та офлайн-режим

**Дисципліна:** Програмування клієнтських систем
**Тема:** Трансформація SPA у PWA, Service Worker, стратегії кешування, Install Prompt
**Основа:** додаток `tech-hybrid-store` із ЛР №6 (Next.js 15, App Router, React 19)

## Структура змін відносно ЛР №6

```text
├── public/
│   ├── manifest.webmanifest        # Web App Manifest (Етап 2)
│   ├── sw.js                       # Service Worker: install / activate / fetch (Етапи 3–4)
│   └── icons/
│       ├── icon-192.png            # purpose: any
│       ├── icon-512.png            # purpose: any
│       ├── icon-512-maskable.png   # purpose: maskable (safe zone)
│       └── apple-touch-icon.png    # iOS
├── src/
│   ├── app/
│   │   ├── layout.tsx              # <link rel="manifest">, theme-color (viewport), apple-icon, SW + NetworkStatus
│   │   ├── favicon.ico
│   │   └── offline/page.tsx        # Fallback-сторінка «Ви офлайн»
│   └── components/
│       ├── ServiceWorkerRegister.tsx  # Реєстрація SW після load
│       ├── NetworkStatus.tsx          # Індикатор online/offline + хук useOnlineStatus (Етап 5)
│       ├── InstallButton.tsx          # Кастомна кнопка beforeinstallprompt (Етап 5)
│       ├── ReloadButton.tsx
│       ├── ProductGrid.tsx            # + кнопка «Оновити з API» (демо Network First)
│       └── Header.tsx                 # + InstallButton
└── next.config.ts                  # Заголовки для /sw.js та manifest
```
Решта (каталог, SSR-сторінки товарів, кошик, `/api/products`) — без змін із ЛР №6.

## Запуск

```bash
npm install
npm run build && npm start      # http://localhost:3000
```

> ⚠️ Service Worker реєструється **лише в production-режимі** (`npm run build && npm start`).
> У `npm run dev` він вимкнений, щоб кеш не ламав Hot Reload. PWA працює на `localhost` та по HTTPS.

## Що реалізовано

### 1. Web App Manifest (20 б.)
`public/manifest.webmanifest`: `name`, `short_name`, `description`, `start_url`, `scope`, `id`, `lang`, `display: standalone`, `background_color: #0F172A`, `theme_color: #0284C7`, іконки 192/512 + окрема maskable-іконка, `shortcuts`. Підключений через `metadata.manifest` у `layout.tsx`; `theme-color` — через `viewport.themeColor`.

### 2. Service Worker (30 б.)
- **register** — `ServiceWorkerRegister.tsx` викликає `navigator.serviceWorker.register('/sw.js')` після події `load`.
- **install** — прекешування App Shell: сторінки `/` та `/offline`, іконки, manifest. Додатково з HTML сторінок витягуються посилання на `/_next/static/*` (JS/CSS) і теж кешуються, інакше після першого візиту додаток не запустився б офлайн. Далі `skipWaiting()`.
- **activate** — видалення всіх кешів, назв яких немає в поточній версії (`static-v1`, `pages-v1`, `api-v1`, `assets-v1`), і `clients.claim()`.
- **fetch** — маршрутизація за типом запиту (таблиця нижче).

### 3. Стратегії кешування та офлайн-режим (25 б.)

| Запит | Стратегія | Кеш | Fallback |
|---|---|---|---|
| `/_next/static/*`, `/icons/*`, manifest | **Cache First** | `static-v1` | мережа |
| Навігація (HTML сторінок) | **Network First** (таймаут 4 с) | `pages-v1` | кеш сторінки → `/offline` |
| `/api/*` | **Network First** (таймаут 4 с) | `api-v1` | кеш (з заголовком `X-From-Cache`) → JSON 503 |
| Зображення, шрифти, `/_next/image` | **Stale-While-Revalidate** | `assets-v1` | кеш / мережа |
| RSC-запити клієнтської навігації Next.js | не кешуються | — | Next робить повну навігацію → стратегія для HTML |
| `POST` та cross-origin | не перехоплюються | — | — |

Кеші `pages`, `api`, `assets` обмежені за кількістю записів (`trimCache`).

### 4. PWA UX (15 б.)
- **`NetworkStatus`** — хук `useOnlineStatus()` на `useSyncExternalStore` (`navigator.onLine` + події `online`/`offline`). Червона смуга внизу в офлайні й зелений toast на 3.5 с після відновлення.
- **`InstallButton`** — перехоплює `beforeinstallprompt` (`preventDefault`), зберігає подію, по кліку викликає `prompt()` й обробляє `userChoice`; ховається після `appinstalled` або якщо додаток уже запущений у `standalone`.
- **`ProductGrid`** — кнопка «Оновити з API» і підпис джерела даних: *SSG/ISR → мережа → кеш Service Worker*.

### Відхилення від методички
1. Методичка розрахована на Vite-SPA (`/src/main.tsx`, `/src/App.css` у `STATIC_ASSETS`). У Next.js таких файлів у браузері немає (збірка видає хешовані `/_next/static/*`), тому список прекешу сформовано з App Shell Next.js (див. `install`).
2. У методичці в `fetch` використано єдину стратегію Network First для всього. Тут вона гібридна (Cache First / Network First / SWR), як вимагає пункт 3 завдань.
3. Запис іконки `"purpose": "any maskable"` розділено на два (`any` і `maskable`): так рекомендує web.dev, інакше іконка може обрізатися або виглядати дрібною.

## Інструкція з тестування (Chrome DevTools)

Запустіть `npm run build && npm start`, відкрийте `http://localhost:3000` в Chrome (бажано в режимі Інкогніто).

**Application → Manifest** — перевірте назву, іконки, `theme_color`, відсутність помилок у розділі *Installability*.

**Application → Service Workers** — статус `activated and is running`, scope `/`.

**Application → Cache Storage** — кеші `static-v1`, `pages-v1` (`/`, `/offline`), після відвідування товарів — додаткові сторінки; після кліку «Оновити з API» — `api-v1`.

**Офлайн-тест**
1. Відкрийте головну, 1–2 сторінки товарів та натисніть «Оновити з API».
2. DevTools → **Network → Throttling: Offline** (або Application → Service Workers → *Offline*).
3. Оновіть сторінку (`F5`) — каталог відкривається з кешу, внизу з'являється червона смуга.
4. Натисніть «↻ Оновити з API» — дані беруться з кешу, підпис: «💾 Дані з кешу Service Worker».
5. Перейдіть на раніше відвідану сторінку товару — відкривається з кешу; на невідвідану (наприклад, `/products/5`) — `/offline`.
6. Вимкніть Offline — з'являється зелений toast «З'єднання відновлено».

**Install** — в адресному рядку з'являється іконка встановлення, а в хедері — кнопка «⬇ Встановити додаток». Після встановлення додаток відкривається в окремому вікні (`standalone`).

**Lighthouse** — DevTools → Lighthouse → *Analyze page load*. Для PWA-перевірок дивіться також Application → Manifest → *Installability*. Збережіть скріншот або HTML-звіт і додайте до здачі.

**Оновлення версії SW** — змініть `VERSION` у `public/sw.js` на `v2` і перезберіть проєкт: в `activate` старі кеші (`*-v1`) буде видалено.

## Контрольні питання

### 1. Відмінність між фазами install та activate?
**install** виконується один раз для нової версії SW: тут прекешується App Shell (`event.waitUntil(cache.addAll(...))`). Поки install не завершиться успішно, SW не стає активним. Після install нова версія переходить у стан *waiting* (доки старий SW контролює вкладки), якщо не викликано `skipWaiting()`.
**activate** запускається, коли SW готовий керувати клієнтами: тут чистять застарілі кеші попередніх версій і викликають `clients.claim()`. Тобто install — «підготувати ресурси», activate — «прибрати старе й перебрати керування».

### 2. Як працює Stale-While-Revalidate і для яких ресурсів підходить?
SW одразу віддає закешовану копію (швидка відповідь), а паралельно робить запит у мережу й оновлює кеш — наступного разу користувач отримає свіжішу версію. Найкраще підходить для ресурсів, де швидкість важливіша за абсолютну актуальність: зображення, аватари, шрифти, CSS/JS без хешу в імені, некритичні JSON-довідники, стрічки новин. Не підходить для даних, що мають бути точними (оплата, залишки) — там використовують Network First.

### 3. Які атрибути manifest обов'язкові для інсталяції?
Для Chrome: `name` або `short_name`; `icons` щонайменше з розмірами 192×192 і 512×512 (PNG); `start_url`; `display` зі значенням `standalone`, `fullscreen` або `minimal-ui`. Додатково сторінка має віддаватися по HTTPS (або з `localhost`). Бажані: `scope`, `id`, `theme_color`, `background_color`, maskable-іконка.

### 4. Чому SW працює у фоновому потоці без доступу до DOM?
SW — різновид Web Worker: окремий потік з власним глобальним контекстом (`ServiceWorkerGlobalScope`), який живе незалежно від вкладок і може бути запущений або зупинений браузером, навіть коли жодної сторінки не відкрито. DOM належить конкретній вкладці й не є потокобезпечним, тому `window`/`document` недоступні — це гарантує, що SW не блокує головний потік і не залежить від стану сторінки. Взаємодія зі сторінкою — через `postMessage`, `Clients API` та події (`fetch`, `push`, `sync`). SW повністю асинхронний: синхронні API (`localStorage`, синхронний XHR) недоступні, використовуються `Cache API`, `IndexedDB`, `fetch`.

### 5. Як реалізувати власну кнопку встановлення через beforeinstallprompt?
1. Підписатися на `window.addEventListener('beforeinstallprompt', e => {...})`.
2. Викликати `e.preventDefault()`, щоб браузер не показував стандартний банер, і зберегти `e` у змінній/стані.
3. Показати власну кнопку «Встановити».
4. По кліку викликати `deferredPrompt.prompt()`, дочекатися `await deferredPrompt.userChoice` (`accepted` / `dismissed`) і обнулити збережену подію (її можна використати лише раз).
5. Слухати `appinstalled`, щоб сховати кнопку.

Реалізація — у `src/components/InstallButton.tsx`. Подія підтримується в Chromium-браузерах; у Safari/iOS встановлення виконується вручну через «Додати на початковий екран».
