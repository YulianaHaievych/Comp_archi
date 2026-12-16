'use client';

import { useEffect } from 'react';

/**
 * Реєстрація Service Worker (Етап 3).
 * У режимі розробки SW вимкнено: кешування заважало б HMR. Перевіряйте PWA через
 * `npm run build && npm start`.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;

    const register = () =>
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => console.log('Service Worker зареєстровано успішно:', reg.scope))
        .catch((err) => console.error('Помилка реєстрації Service Worker:', err));

    // Реєструємо після повного завантаження, щоб не конкурувати з рендером сторінки
    if (document.readyState === 'complete') register();
    else {
      window.addEventListener('load', register, { once: true });
      return () => window.removeEventListener('load', register);
    }
  }, []);

  return null;
}
