'use client';

import { useState } from 'react';
import type { Product } from '@/lib/types';
import { useCart } from './CartProvider';

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = items.find((i) => i.product.id === product.id)?.quantity ?? 0;
  const disabled = product.stock === 0 || inCart >= product.stock;

  function handleClick() {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className="rounded bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
    >
      {product.stock === 0 ? 'Немає в наявності' : added ? '✓ Додано' : 'До кошика'}
    </button>
  );
}
