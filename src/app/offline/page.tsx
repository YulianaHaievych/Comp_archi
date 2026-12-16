import type { Metadata } from 'next';
import Link from 'next/link';
import { ReloadButton } from '@/components/ReloadButton';

export const metadata: Metadata = { title: 'Ви офлайн', robots: { index: false } };

/** Fallback-сторінка: Service Worker віддає її, якщо немає мережі й немає кешу запитаної сторінки. */
export default function OfflinePage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="text-6xl">📡</div>
        <h1 className="mt-4 text-2xl font-bold">Немає з’єднання</h1>
        <p className="mt-2 text-slate-600">
          Цю сторінку ще не збережено для офлайн-перегляду. Перевірте підключення до Інтернету або перегляньте каталог,
          який доступний без мережі.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <ReloadButton />
          <Link href="/" className="rounded-xl border border-slate-200 px-4 py-2 font-medium hover:bg-slate-50">
            До каталогу
          </Link>
        </div>
      </div>
    </main>
  );
}
