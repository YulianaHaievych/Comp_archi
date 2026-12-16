'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

function subscribe(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

/** Реактивний хук стану мережі на основі navigator.onLine та подій online/offline. */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true, // на сервері вважаємо, що онлайн
  );
}

/** Індикатор мережі: постійна смуга офлайн + короткий toast після відновлення зв'язку. */
export function NetworkStatus() {
  const isOnline = useOnlineStatus();
  const [showRestored, setShowRestored] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onOnline = () => {
      setShowRestored(true);
      timer = setTimeout(() => setShowRestored(false), 3500);
    };
    const onOffline = () => setShowRestored(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline && !showRestored) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-x-0 bottom-0 z-[60] px-4 py-2.5 text-center text-sm font-medium text-white shadow-lg ${
        isOnline ? 'bg-emerald-600' : 'bg-rose-600'
      }`}
    >
      {isOnline
        ? '✓ З’єднання відновлено'
        : '⚠ Ви офлайн — відображаються збережені дані, деякі функції недоступні'}
    </div>
  );
}
