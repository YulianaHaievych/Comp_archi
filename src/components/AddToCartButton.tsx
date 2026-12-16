'use client';

import { useState } from 'react';
import type { Product } from '@/lib/types';
import { useCart } from './CartProvider';

export function AddToCartButton({ product, size = 'sm' }: { product: Product; size?: 'sm' | 'lg' }) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = items.find((i) => i.product.id === product.id)?.quantity ?? 0;
  const soldOut = product.stock === 0;
  const maxed = !soldOut && inCart >= product.stock;
  const disabled = soldOut || maxed;

  function handleClick() {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  const sizing = size === 'lg' ? 'px-6 py-3 text-base' : 'px-3.5 py-2 text-sm';

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`${sizing} rounded-xl font-semibold text-white shadow-sm transition active:scale-95 ${
        added
          ? 'bg-emerald-600'
          : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 hover:shadow-md'
      } disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-300 disabled:shadow-none`}
    >
      {soldOut ? 'Немає' : maxed ? 'Максимум у кошику' : added ? '✓ Додано' : 'До кошика'}
    </button>
  );
}
