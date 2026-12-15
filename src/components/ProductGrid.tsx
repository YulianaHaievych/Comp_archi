'use client';

import { useMemo, useState } from 'react';
import type { Product } from '@/lib/types';
import { ProductCard } from './ProductCard';

/**
 * Клієнтський компонент: отримує готові дані з Server Component (initialProducts)
 * і додає інтерактивність — пошук та фільтр за категорією без перезавантаження сторінки.
 */
export function ProductGrid({ initialProducts }: { initialProducts: Product[] }) {
  const [category, setCategory] = useState('Усі');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => ['Усі', ...new Set(initialProducts.map((p) => p.category))], [initialProducts]);

  const visible = useMemo(
    () =>
      initialProducts.filter(
        (p) =>
          (category === 'Усі' || p.category === category) && p.title.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [initialProducts, category, query],
  );

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Пошук за назвою…"
          className="w-full rounded border border-gray-300 bg-white px-3 py-2 sm:w-64"
        />
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1 text-sm transition ${
                c === category ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-gray-500">Нічого не знайдено.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
