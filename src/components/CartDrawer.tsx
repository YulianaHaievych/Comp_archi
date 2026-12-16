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
        className="relative flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 active:scale-95"
        aria-label={`Відкрити кошик, товарів: ${totalCount}`}
      >
        <span aria-hidden>🛒</span>
        <span className="hidden sm:inline">Кошик</span>
        {totalCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-500 px-1.5 text-xs font-bold">
            {totalCount}
          </span>
        )}
      </button>

      {/* Оверлей з плавною появою */}
      <div
        onClick={close}
        className={`fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!isOpen}
      />

      {/* Панель, що висувається справа */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Ваш кошик"
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-xl font-bold">Ваш кошик</h2>
          <button
            onClick={close}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Закрити кошик"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
            <div className="text-6xl">🛍️</div>
            <p className="font-semibold text-slate-800">Кошик порожній</p>
            <p className="text-sm text-slate-500">Додайте товари з каталогу</p>
            <button
              onClick={close}
              className="mt-3 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50"
            >
              Продовжити покупки
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-3xl shadow-sm">
                    {product.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold leading-tight">{product.title}</p>
                    <p className="text-sm text-slate-500">{formatPrice(product.price)}</p>
                    <div className="mt-1.5 inline-flex items-center rounded-lg bg-white ring-1 ring-slate-200">
                      <button
                        onClick={() => changeQuantity(product.id, -1)}
                        className="h-7 w-7 rounded-l-lg transition hover:bg-slate-100"
                        aria-label="Зменшити кількість"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                      <button
                        onClick={() => changeQuantity(product.id, 1)}
                        className="h-7 w-7 rounded-r-lg transition hover:bg-slate-100"
                        aria-label="Збільшити кількість"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(product.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    aria-label={`Видалити ${product.title}`}
                  >
                    🗑
                  </button>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-5">
              <p className="mb-4 flex items-baseline justify-between">
                <span className="text-slate-600">Разом</span>
                <span className="text-2xl font-extrabold tracking-tight">{formatPrice(totalPrice)}</span>
              </p>
              <button className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 font-semibold text-white shadow-sm transition hover:shadow-md active:scale-[0.99]">
                Оформити замовлення
              </button>
              <button onClick={clear} className="mt-3 w-full text-sm text-slate-500 transition hover:text-red-600">
                Очистити кошик
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
