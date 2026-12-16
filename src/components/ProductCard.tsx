import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { categoryStyle, stockState } from '@/lib/ui';
import { AddToCartButton } from './AddToCartButton';

/**
 * Презентаційний компонент без власного стану і без директиви 'use client'.
 * Імпортується з клієнтського ProductGrid, тому потрапляє в клієнтський бандл разом з ним.
 */
export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const style = categoryStyle(product.category);
  const stock = stockState(product.stock);

  return (
    <article
      className="animate-fade-up group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <Link href={`/products/${product.id}`} className="flex flex-1 flex-col">
        <div className={`relative flex h-44 items-center justify-center bg-gradient-to-br ${style.gradient}`}>
          <span className="text-7xl drop-shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
            {product.emoji}
          </span>
          <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${stock.className}`}>
            {stock.label}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <span className={`w-fit rounded-md px-2 py-0.5 text-xs font-medium ${style.chip}`}>{product.category}</span>
          <h3 className="mt-2 font-semibold leading-snug text-slate-900 transition group-hover:text-sky-700">
            {product.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">{product.description}</p>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
        <span className="text-lg font-bold tracking-tight text-slate-900">{formatPrice(product.price)}</span>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
