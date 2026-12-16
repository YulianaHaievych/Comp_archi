import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/components/AddToCartButton';
import { formatPrice } from '@/lib/format';
import { getProductById } from '@/lib/products';
import { categoryStyle, stockState } from '@/lib/ui';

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

  const style = categoryStyle(product.category);
  const stock = stockState(product.stock);
  const rendered = new Date().toLocaleTimeString('uk-UA');

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6">
      {/* Хлібні крихти */}
      <nav aria-label="Навігація" className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-sky-700">
          Каталог
        </Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span className="font-medium text-slate-900">{product.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Візуал */}
        <div
          className={`relative flex min-h-72 items-center justify-center rounded-3xl bg-gradient-to-br ${style.gradient} shadow-sm ring-1 ring-slate-200 lg:col-span-2 lg:min-h-96`}
        >
          <span className="text-[9rem] drop-shadow-lg sm:text-[11rem]">{product.emoji}</span>
          <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${stock.className}`}>
            {stock.label}
          </span>
        </div>

        {/* Інформація */}
        <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
          <span className={`w-fit rounded-md px-2.5 py-1 text-xs font-medium ${style.chip}`}>{product.category}</span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{product.title}</h1>
          <p className="mt-3 text-lg leading-relaxed text-slate-600">{product.description}</p>

          <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-slate-400">Характеристики</h2>
          <dl className="grid gap-2 sm:grid-cols-2">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-100">
                <dt className="text-xs text-slate-500">{k}</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Ціна</p>
              <p className="text-3xl font-extrabold tracking-tight">{formatPrice(product.price)}</p>
            </div>
            <AddToCartButton product={product} size="lg" />
          </div>

          <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            SSR: сторінку відрендерено на сервері о {rendered}
          </p>
        </div>
      </div>
    </main>
  );
}
