// Автоматично обгортає page.tsx у <Suspense fallback={<Loading />}>
export default function ProductLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6" aria-busy="true" aria-live="polite">
      <div className="mb-5 h-5 w-64 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="min-h-72 animate-pulse rounded-3xl bg-slate-200 lg:col-span-2 lg:min-h-96" />
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 lg:col-span-3">
          <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-slate-300" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
          <div className="grid gap-2 pt-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
          <div className="h-24 animate-pulse rounded-2xl bg-slate-300" />
        </div>
      </div>
    </main>
  );
}
