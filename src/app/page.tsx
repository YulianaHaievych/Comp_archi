// src/app/page.tsx (Server Component за замовчуванням)
import { ProductGrid } from '@/components/ProductGrid';
import { getProducts } from '@/lib/products';

/**
 * ISR: сторінка генерується на етапі збірки (SSG), а потім
 * перегенеровується у фоні не частіше ніж раз на 60 секунд.
 */
export const revalidate = 60;

export default async function HomePage() {
  const products = await getProducts(); // async/await прямо в тілі серверного компонента
  const generatedAt = new Date().toLocaleString('uk-UA');
  const categoriesCount = new Set(products.map((p) => p.category)).size;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6">
      {/* Hero */}
      <section className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-sky-700 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />

        <span className="relative inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-sky-200 ring-1 ring-white/20">
          SSG · ISR · PWA
        </span>
        <h1 className="relative mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Каталог гаджетів, що працює навіть <span className="text-sky-300">без Інтернету</span>
        </h1>
        <p className="relative mt-4 max-w-xl text-slate-300">
          Гібридний магазин на Next.js: швидкі статичні сторінки, серверний рендеринг карток товарів і офлайн-режим
          завдяки Service Worker.
        </p>

        <dl className="relative mt-8 flex flex-wrap gap-3 text-sm">
          {[
            [String(products.length), 'товарів'],
            [String(categoriesCount), 'категорій'],
            ['60 с', 'ревалідація ISR'],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl bg-white/10 px-4 py-2.5 ring-1 ring-white/15 backdrop-blur">
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="text-xl font-bold">{value}</span> <span className="text-slate-300">{label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-2xl font-bold tracking-tight">Каталог</h2>
        <p className="text-xs text-slate-500">
          Згенеровано: <time suppressHydrationWarning>{generatedAt}</time>
        </p>
      </div>

      {/* Передача даних у клієнтський дочірній компонент */}
      <ProductGrid initialProducts={products} />
    </main>
  );
}
