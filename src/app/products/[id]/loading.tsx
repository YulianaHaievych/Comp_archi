// Автоматично обгортає page.tsx у <Suspense fallback={<Loading />}>
export default function ProductLoading() {
  return (
    <main className="container mx-auto p-6" aria-busy="true" aria-live="polite">
      <div className="h-5 w-32 animate-pulse rounded bg-gray-300" />
      <div className="mt-4 grid gap-8 rounded-lg bg-white p-6 shadow md:grid-cols-2">
        <div className="h-64 animate-pulse rounded bg-gray-200" />
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-gray-300" />
          <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-gray-200" />
          <div className="h-10 w-48 animate-pulse rounded bg-gray-300" />
        </div>
      </div>
    </main>
  );
}
