import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { AddToCartButton } from './AddToCartButton';

/**
 * Презентаційний компонент без власного стану і без директиви 'use client'.
 * Імпортується з клієнтського ProductGrid, тому потрапляє в клієнтський бандл разом з ним.
 */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex flex-col rounded-lg bg-white p-5 shadow transition hover:shadow-md">
      <Link href={`/products/${product.id}`} className="flex-1">
        <div className="mb-3 flex h-32 items-center justify-center rounded bg-gradient-to-br from-blue-50 to-indigo-100 text-6xl">
          {product.emoji}
        </div>
        <span className="text-xs uppercase tracking-wide text-gray-500">{product.category}</span>
        <h3 className="mt-1 font-semibold hover:text-blue-600">{product.title}</h3>
      </Link>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-lg font-bold">{formatPrice(product.price)}</span>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
