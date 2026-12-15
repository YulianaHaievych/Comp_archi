import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container mx-auto p-6 text-center">
      <h1 className="mb-2 text-5xl font-bold">404</h1>
      <p className="mb-4 text-gray-600">Сторінку або товар не знайдено.</p>
      <Link href="/" className="text-blue-600 hover:underline">
        ← До каталогу
      </Link>
    </main>
  );
}
