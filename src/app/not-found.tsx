import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <p className="bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-7xl font-extrabold text-transparent">
          404
        </p>
        <p className="mt-3 text-slate-600">Сторінку або товар не знайдено.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-2.5 font-semibold text-white transition hover:bg-slate-700"
        >
          ← До каталогу
        </Link>
      </div>
    </main>
  );
}
