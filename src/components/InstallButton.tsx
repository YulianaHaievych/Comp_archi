'use client';

import { useEffect, useState } from 'react';

/** Нестандартна подія Chromium; у lib.dom.d.ts її типу немає. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/**
 * Кастомна кнопка встановлення PWA (Етап 5):
 *  1. ловимо beforeinstallprompt і блокуємо стандартний міні-інфобар (preventDefault);
 *  2. зберігаємо подію в стані;
 *  3. по кліку викликаємо prompt() і чекаємо userChoice;
 *  4. після appinstalled ховаємо кнопку.
 */
export function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    console.log(`Вибір користувача: ${outcome}`);
    setDeferred(null); // подію можна використати лише один раз
  }

  if (installed || !deferred) return null;

  return (
    <button
      onClick={handleInstall}
      className="flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100"
    >
      <span aria-hidden>⬇</span>
      <span className="hidden sm:inline">Встановити додаток</span>
      <span className="sm:hidden">Встановити</span>
    </button>
  );
}
