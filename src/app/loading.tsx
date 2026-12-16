export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6" aria-busy="true" aria-live="polite">
      <div className="mt-6 h-56 animate-pulse rounded-3xl bg-slate-200" />
      <div className="mb-6 mt-10 h-8 w-40 animate-pulse rounded bg-slate-200" />
      <div className="mb-6 h-28 animate-pulse rounded-2xl bg-slate-200" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    </main>
  );
}
