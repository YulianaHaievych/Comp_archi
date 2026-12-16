/** Візуальне оформлення категорій: градієнт фону картки та колір бейджа. */
const STYLES: Record<string, { gradient: string; chip: string }> = {
  Смартфони: { gradient: 'from-sky-100 via-sky-50 to-indigo-100', chip: 'bg-sky-100 text-sky-700' },
  Ноутбуки: { gradient: 'from-indigo-100 via-violet-50 to-slate-100', chip: 'bg-indigo-100 text-indigo-700' },
  Аудіо: { gradient: 'from-rose-100 via-pink-50 to-orange-100', chip: 'bg-rose-100 text-rose-700' },
  'Носимі гаджети': { gradient: 'from-emerald-100 via-teal-50 to-cyan-100', chip: 'bg-emerald-100 text-emerald-700' },
  Планшети: { gradient: 'from-amber-100 via-yellow-50 to-orange-100', chip: 'bg-amber-100 text-amber-700' },
  Аксесуари: { gradient: 'from-fuchsia-100 via-purple-50 to-indigo-100', chip: 'bg-fuchsia-100 text-fuchsia-700' },
};

const FALLBACK = { gradient: 'from-slate-100 to-slate-200', chip: 'bg-slate-100 text-slate-700' };

export function categoryStyle(category: string) {
  return STYLES[category] ?? FALLBACK;
}

export type StockState = { label: string; className: string };

export function stockState(stock: number): StockState {
  if (stock === 0) return { label: 'Немає в наявності', className: 'bg-slate-200 text-slate-600' };
  if (stock <= 10) return { label: `Залишилось ${stock} шт.`, className: 'bg-amber-100 text-amber-800' };
  return { label: 'В наявності', className: 'bg-emerald-100 text-emerald-700' };
}
