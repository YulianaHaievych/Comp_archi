'use client';

export function ReloadButton() {
  return (
    <button
      onClick={() => window.location.reload()}
      className="rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2 font-semibold text-white transition hover:shadow-md"
    >
      Спробувати знову
    </button>
  );
}
