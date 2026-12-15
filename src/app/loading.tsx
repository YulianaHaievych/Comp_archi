export default function Loading() {
  return (
    <main className="container mx-auto p-6" aria-busy="true">
      <div className="mb-6 h-9 w-72 animate-pulse rounded bg-gray-300" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-64 animate-pulse rounded-lg bg-gray-200" />
        ))}
      </div>
    </main>
  );
}
