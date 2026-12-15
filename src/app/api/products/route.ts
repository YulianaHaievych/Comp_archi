import { NextResponse, type NextRequest } from 'next/server';
import { getProducts } from '@/lib/products';

/**
 * GET /api/products               — усі товари
 * GET /api/products?category=Аудіо — фільтр за категорією
 * GET /api/products?q=смарт        — пошук за назвою
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get('category');
  const q = searchParams.get('q')?.toLowerCase();

  let products = await getProducts();
  if (category) products = products.filter((p) => p.category === category);
  if (q) products = products.filter((p) => p.title.toLowerCase().includes(q));

  return NextResponse.json(
    { count: products.length, products },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } },
  );
}
