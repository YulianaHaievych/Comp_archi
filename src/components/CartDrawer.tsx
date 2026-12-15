'use client'; // Обов'язкова директива клієнтського компонента

import { useEffect } from 'react';
import { formatPrice } from '@/lib/format';
import { useCart } from './CartProvider';

/** Інтерактивний кошик: стан (Context + useState), анімація висування та події кліка. */
export function CartDrawer() {
  const { items, isOpen, totalCount, totalPrice, open, close, changeQuantity, removeItem, clear } = useCart();

  // Закриття по Escape + блокування прокрутки сторінки, поки кошик відкритий
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, close]);

  return (
    <>
      <button
        onClick={open}
        className="rounded bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
        aria-label="Відкрити кошик"
      >
        🛒 Кошик ({totalCount})
      </button>

      {/* Оверлей з плавною появою */}
      <div
        onClick={close}
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!isOpen}
      />

      {/* Панель, що висувається справа */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Ваш кошик"
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-white p-6 shadow-xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Ваш кошик</h2>
          <button onClick={close} className="text-red-500 hover:underline">
            Закрити
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-gray-500">Кошик порожній. Додайте товари з каталогу.</p>
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3 border-b pb-3">
                  <span className="text-3xl">{product.emoji}</span>
                  <div className="flex-1">
                    <p className="font-medium leading-tight">{product.title}</p>
                    <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <button
                        onClick={() => changeQuantity(product.id, -1)}
                        className="h-6 w-6 rounded border hover:bg-gray-100"
                        aria-label="Зменшити кількість"
                      >
                        −
                      </button>
                      <span className="w-6 text-center">{quantity}</span>
                      <button
                        onClick={() => changeQuantity(product.id, 1)}
                        className="h-6 w-6 rounded border hover:bg-gray-100"
                        aria-label="Збільшити кількість"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(product.id)}
                    className="text-sm text-red-500 hover:underline"
                    aria-label={`Видалити ${product.title}`}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t pt-4">
              <p className="mb-3 flex justify-between text-lg font-bold">
                <span>Разом:</span>
                <span>{formatPrice(totalPrice)}</span>
              </p>
              <button className="w-full rounded bg-green-600 py-2 text-white hover:bg-green-700">
                Оформити замовлення
              </button>
              <button onClick={clear} className="mt-2 w-full text-sm text-gray-500 hover:underline">
                Очистити кошик
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
