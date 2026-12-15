import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/components/AddToCartButton';
import { formatPrice } from '@/lib/format';
import { getProductById } from '@/lib/products';

// SSR: сторінка рендериться на сервері на КОЖЕН запит (Dynamic)
export const dynamic = 'force-dynamic';

// У Next.js 15 params — це Promise
type Props = { params: Promise<{ id: string }> };

// Динамічні SEO-метадані: <title>, description, Open Graph
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id); // дедуплікується з викликом на сторінці (React cache)

  if (!product) {
    return { title: 'Товар не знайдено', robots: { index: false } };
  }

  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: `${product.title} — ${formatPrice(product.price)}`,
      description: product.description,
      type: 'website',
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) notFound();

  const rendered = new Date().toLocaleTimeString('uk-UA');

  return (
    <main className="container mx-auto p-6">
      <Link href="/" className="text-blue-600 hover:underline">
        ← До каталогу
      </Link>

      <div className="mt-4 grid gap-8 rounded-lg bg-white p-6 shadow md:grid-cols-2">
        <div className="flex h-64 items-center justify-center rounded bg-gradient-to-br from-blue-50 to-indigo-100 text-9xl">
          {product.emoji}
        </div>

        <div>
          <span className="text-xs uppercase tracking-wide text-gray-500">{product.category}</span>
          <h1 className="mt-1 text-3xl font-bold">{product.title}</h1>
          <p className="mt-3 text-gray-700">{product.description}</p>

          <dl className="mt-4 space-y-1 text-sm">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <dt className="w-32 text-gray-500">{k}:</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-sm">
            {product.stock > 0 ? (
              <span className="text-green-600">В наявності: {product.stock} шт.</span>
            ) : (
              <span className="text-red-600">Немає в наявності</span>
            )}
          </p>

          <div className="mt-6 flex items-center gap-6">
            <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
            <AddToCartButton product={product} />
          </div>

          <p className="mt-6 text-xs text-gray-400">SSR: сторінку відрендерено на сервері о {rendered}</p>
        </div>
      </div>
    </main>
  );
}
