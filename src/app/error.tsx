'use client'; // error.tsx має бути Client Component

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-lg">
        <div className="text-6xl">😕</div>
        <h2 className="mt-4 text-2xl font-bold text-slate-900">Щось пішло не так</h2>
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error.message}</p>
        <button
          onClick={reset}
          className="mt-6 rounded-xl bg-red-600 px-5 py-2.5 font-semibold text-white transition hover:bg-red-700"
        >
          Спробувати ще раз
        </button>
      </div>
    </main>
  );
}
