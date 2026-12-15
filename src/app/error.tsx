'use client'; // error.tsx має бути Client Component

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container mx-auto p-6">
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <h2 className="mb-2 text-xl font-bold text-red-700">Щось пішло не так 😕</h2>
        <p className="mb-4 text-red-600">{error.message}</p>
        <button onClick={reset} className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">
          Спробувати ще раз
        </button>
      </div>
    </main>
  );
}
