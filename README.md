# Лабораторна робота №6: Next.js App Router, SSR / SSG / ISR, Server & Client Components

**Дисципліна:** Програмування клієнтських систем
**Тема:** Розробка гібридного веб-додатка на Next.js (App Router)
**Проєкт:** `tech-hybrid-store` — магазин гаджетів

## Структура проєкту

```text
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Кореневий layout (Server) + CartProvider + Header
│   │   ├── page.tsx                 # Головна: SSG + ISR (revalidate = 60), Server Component
│   │   ├── loading.tsx              # Skeleton-стан для головної (Suspense)
│   │   ├── error.tsx                # Error Boundary (Client Component)
│   │   ├── not-found.tsx            # 404
│   │   ├── globals.css              # Tailwind CSS
│   │   ├── products/[id]/
│   │   │   ├── page.tsx             # SSR (force-dynamic) + generateMetadata()
│   │   │   ├── loading.tsx          # Skeleton товару (React Suspense)
│   │   │   └── error.tsx            # Помилка завантаження товару
│   │   └── api/products/route.ts    # Route Handler: GET /api/products
│   ├── components/
│   │   ├── CartDrawer.tsx           # 'use client' — інтерактивний кошик
│   │   ├── CartProvider.tsx         # 'use client' — Context зі станом кошика
│   │   ├── AddToCartButton.tsx      # 'use client' — кнопка "До кошика"
│   │   ├── ProductGrid.tsx          # 'use client' — пошук і фільтр за категорією
│   │   ├── ProductCard.tsx          # картка товару
│   │   └── Header.tsx               # Server Component з клієнтським CartDrawer
│   └── lib/
│       ├── products.ts              # Джерело даних (імітація БД) + React cache()
│       ├── format.ts                # formatPrice()
│       └── types.ts                 # Product, CartItem
├── package.json / tsconfig.json / next.config.ts / eslint.config.mjs / postcss.config.mjs
└── README.md
```

## Запуск

Потрібен Node.js 18.18+ (рекомендовано 20+).

```bash
npm install
npm run dev          # режим розробки: http://localhost:3000
npm run build        # продакшн-збірка + звіт про маршрути
npm start            # запуск зібраного проєкту
```

## Що реалізовано

| Маршрут | Рендеринг | Опис |
|---|---|---|
| `/` | **SSG + ISR** (`revalidate = 60`) | Каталог. HTML генерується під час `npm run build` і оновлюється у фоні не частіше ніж раз на 60 с. |
| `/products/[id]` | **SSR / Dynamic** (`force-dynamic`) | Сторінка товару рендериться на сервері на кожен запит. `generateMetadata()` формує `<title>`, `description`, Open Graph. |
| `/api/products` | **Route Handler** | JSON API. Підтримує `?category=Аудіо` та `?q=смарт`. |
| `CartDrawer` | **Client Component** | `useState`/Context, анімація висування (`transition-transform`), події кліка, закриття по `Esc`. |

### Демонстрація

- `/products/3` — SSR-сторінка з метаданими (перегляньте `<title>` у «View source»); час рендерингу змінюється при кожному оновленні.
- `/products/999` — товар не знайдено → `notFound()` / `not-found.tsx`.
- `/products/crash` — навмисна помилка → `error.tsx` з кнопкою «Спробувати ще раз» (`reset()`).
- Перехід на `/products/N` — на ~0.4 с показується `loading.tsx` (skeleton).
- `/api/products?category=Аудіо` — відфільтрований JSON.

### Примітки щодо відхилень від методички

1. Методичка використовує вигаданий `https://api.example.com/products`. Щоб збірка працювала без Інтернету, дані віддає модуль `src/lib/products.ts`. У реальному проєкті замініть тіло `getProducts()` на:
   ```ts
   const res = await fetch('https://api.example.com/products', { next: { revalidate: 60 } });
   if (!res.ok) throw new Error('Failed to fetch products');
   return res.json();
   ```
2. Компоненти лежать у `src/components/` (відповідно до імпорту `@/components/ProductGrid` у методичці), а не в `src/app/components/`.
3. У Next.js 15 `params` у сторінках — це `Promise`, тому використовується `await params`.

## Завдання 3. Аналіз звіту `npm run build`

```text
Route (app)                                 Size  First Load JS  Revalidate  Expire
┌ ○ /                                    1.85 kB         107 kB          1m      1y
├ ○ /_not-found                            133 B         102 kB
├ ƒ /api/products                          133 B         102 kB
└ ƒ /products/[id]                       1.02 kB         106 kB
+ First Load JS shared by all             102 kB

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

- **`○ /`** — Static (SSG). Сторінка prerendered під час збірки; колонка **Revalidate = 1m** показує, що це ISR: за 60 с вона оновлюється у фоні. Віддається з кешу/CDN миттєво.
- **`○ /_not-found`** — службова статична сторінка 404.
- **`ƒ /api/products`** — Dynamic: Route Handler читає `request.nextUrl.searchParams`, тому виконується на кожен запит.
- **`ƒ /products/[id]`** — Dynamic (SSR): через `force-dynamic` HTML будується на сервері при кожному запиті.
- **First Load JS** головної (107 кБ) трохи більший, бо містить клієнтські компоненти (`ProductGrid`, `CartDrawer`); код серверних компонентів (`page.tsx`) у клієнтський бандл не потрапляє.

> Щоб `/products/[id]` став SSG/ISR, достатньо замінити `force-dynamic` на `export const revalidate = 60` і додати `generateStaticParams()` — тоді в звіті з'явиться `● (SSG)`.

## Контрольні запитання

### 1. Чим Server Components відрізняються від Client Components?
Server Components виконуються лише на сервері, не додають свій JS у бандл клієнта, можуть бути `async` і напряму звертатися до БД/API/секретів. Вони не можуть використовувати хуки стану (`useState`, `useEffect`) та обробники подій. Client Components (`'use client'`) гідратуються в браузері й дають інтерактивність, але збільшують розмір JS.

### 2. Різниця між SSG, ISR та SSR?
- **SSG** — HTML створюється один раз під час збірки.
- **ISR** — як SSG, але сторінка періодично (`revalidate`) або за запитом (`revalidatePath/Tag`) перегенеровується у фоні без повної перезбірки.
- **SSR** — HTML створюється на сервері при кожному запиті (актуальні дані, але повільніше).

### 3. Навіщо `generateMetadata()`?
Дозволяє формувати `title`, `description`, Open Graph тощо залежно від даних (наприклад, назви товару) на сервері — це важливо для SEO та прев'ю посилань у соцмережах. Запити в ній і на сторінці дедуплікуються (`cache()` / мемоізація `fetch`).

### 4. Що роблять `loading.tsx` і `error.tsx`?
`loading.tsx` автоматично обгортає сторінку в `<Suspense>` і показує fallback, поки сервер стрімить результат. `error.tsx` — це Error Boundary (обов'язково Client Component) для сегмента маршруту з `reset()` для повторної спроби.

### 5. Як серверний компонент передає дані клієнтському?
Через props (мають бути серіалізованими). У проєкті `HomePage` (Server) завантажує товари й передає їх у `ProductGrid` (Client) як `initialProducts`. Стан кошика, спільний для всього дерева, організовано через Context-провайдер (Client), який обгортає `children`.
