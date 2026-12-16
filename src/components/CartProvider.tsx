'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '@/lib/types';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalCount: number;
  totalPrice: number;
  open: () => void;
  close: () => void;
  addItem: (product: Product) => void;
  changeQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const value = useMemo<CartContextValue>(() => {
    return {
      items,
      isOpen,
      totalCount: items.reduce((s, i) => s + i.quantity, 0),
      totalPrice: items.reduce((s, i) => s + i.quantity * i.product.price, 0),
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      addItem: (product) =>
        setItems((prev) => {
          const existing = prev.find((i) => i.product.id === product.id);
          if (existing) {
            return prev.map((i) =>
              i.product.id === product.id ? { ...i, quantity: Math.min(i.quantity + 1, product.stock) } : i,
            );
          }
          const { id, title, price, emoji } = product;
          return [...prev, { product: { id, title, price, emoji }, quantity: 1 }];
        }),
      changeQuantity: (id, delta) =>
        setItems((prev) =>
          prev
            .map((i) => (i.product.id === id ? { ...i, quantity: i.quantity + delta } : i))
            .filter((i) => i.quantity > 0),
        ),
      removeItem: (id) => setItems((prev) => prev.filter((i) => i.product.id !== id)),
      clear: () => setItems([]),
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart має використовуватися всередині <CartProvider>');
  return ctx;
}
