'use client';

import { useMemo, useState } from 'react';
import type { Product } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { useOnlineStatus } from './NetworkStatus';

type Source = 'ssg' | 'network' | 'cache';

const SOURCE_LABEL: Record<Source, string> = {
  ssg: 'Дані з серверного рендерингу (SSG/ISR)',
  network: '🌐 Оновлено з мережі (/api/products)',
  cache: '💾 Дані з кешу Service Worker (офлайн)',
};

/**
 * Клієнтський компонент: отримує готові дані з Server Component (initialProducts),
 * додає пошук/фільтр та кнопку «Оновити з API», яка демонструє стратегію Network First
 * у Service Worker (відповідь із кешу має заголовок X-From-Cache).
 */
export function ProductGrid({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [source, setSource] = useState<Source>('ssg');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('Усі');
  const [query, setQuery] = useState('');
  const isOnline = useOnlineStatus();

  const categories = useMemo(() => ['Усі', ...new Set(products.map((p) => p.category))], [products]);

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === 'Усі' || p.category === category) && p.title.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [products, category, query],
  );

  async function refreshFromApi() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error(`HTTP помилка! Статус: ${res.status}`);
      const data: { products: Product[] } = await res.json();
      setProducts(data.products);
      setSource(res.headers.get('X-From-Cache') ? 'cache' : 'network');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Невідома помилка');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      {/* Панель інструментів */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Пошук за назвою…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm transition placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
            />
          </div>

          <button
            onClick={refreshFromApi}
            disabled={loading}
            className="ml-auto flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:opacity-60"
          >
            <span className={loading ? 'animate-spin' : ''}>↻</span>
            {loading ? 'Завантаження…' : 'Оновити з API'}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                c === category
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-slate-900">
          {visible.length} {visible.length === 1 ? 'товар' : 'товарів'}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
          {SOURCE_LABEL[source]}
          {!isOnline && ' · мережа недоступна'}
        </span>
        {error && <span className="text-xs text-red-600">Помилка: {error}</span>}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 py-16 text-center">
          <div className="text-5xl">🔎</div>
          <p className="mt-3 font-medium text-slate-700">Нічого не знайдено</p>
          <p className="text-sm text-slate-500">Спробуйте змінити запит або категорію</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
