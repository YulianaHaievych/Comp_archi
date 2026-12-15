// src/app/page.tsx (Server Component за замовчуванням)
import { ProductGrid } from '@/components/ProductGrid';
import { getProducts } from '@/lib/products';

/**
 * ISR: сторінка генерується на етапі збірки (SSG), а потім
 * переген­ерується у фоні не частіше ніж раз на 60 секунд.
 */
export const revalidate = 60;

export default async function HomePage() {
  const products = await getProducts(); // async/await прямо в тілі серверного компонента
  const generatedAt = new Date().toLocaleString('uk-UA');

  return (
    <main className="container mx-auto p-6">
      <h1 className="mb-2 text-3xl font-bold">Каталог гаджетів (SSG / ISR)</h1>
      <p className="mb-6 text-sm text-gray-500">
        Сторінку згенеровано: <time suppressHydrationWarning>{generatedAt}</time> · ревалідація кожні 60 с
      </p>
      {/* Передача даних у клієнтський дочірній компонент */}
      <ProductGrid initialProducts={products} />
    </main>
  );
}
