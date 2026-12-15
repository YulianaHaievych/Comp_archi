import { cache } from 'react';
import type { Product } from './types';

/**
 * Джерело даних магазину. Імітує зовнішню БД / API з невеликою затримкою.
 * Використовується і Server Components, і Route Handler (/api/products),
 * тому під час збірки (SSG) не потрібен запущений HTTP-сервер.
 */
const PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Смартфон Nova X12',
    price: 18999,
    category: 'Смартфони',
    description: 'Флагманський смартфон з AMOLED-дисплеєм 120 Гц та камерою 108 Мп.',
    emoji: '📱',
    stock: 14,
    specs: { Екран: '6.7" AMOLED', 'Пам\'ять': '256 ГБ', Батарея: '5000 мА·год' },
  },
  {
    id: '2',
    title: 'Ноутбук AeroBook 14',
    price: 42999,
    category: 'Ноутбуки',
    description: 'Легкий ультрабук для роботи та навчання з автономністю до 18 годин.',
    emoji: '💻',
    stock: 6,
    specs: { Екран: '14" IPS', 'Пам\'ять': '16 ГБ / 512 ГБ SSD', Вага: '1.2 кг' },
  },
  {
    id: '3',
    title: 'Бездротові навушники SoundPods',
    price: 3499,
    category: 'Аудіо',
    description: 'TWS-навушники з активним шумопоглинанням та кейсом бездротової зарядки.',
    emoji: '🎧',
    stock: 40,
    specs: { Автономність: '8 год (+24 з кейсом)', Захист: 'IPX4', Bluetooth: '5.3' },
  },
  {
    id: '4',
    title: 'Смарт-годинник PulseWatch',
    price: 5799,
    category: 'Носимі гаджети',
    description: 'Годинник із GPS, моніторингом пульсу, сну та кисню в крові.',
    emoji: '⌚',
    stock: 22,
    specs: { Екран: '1.4" AMOLED', Захист: '5 ATM', Автономність: '10 днів' },
  },
  {
    id: '5',
    title: 'Планшет TabPro 11',
    price: 15499,
    category: 'Планшети',
    description: 'Планшет з дисплеєм 120 Гц і підтримкою стилуса для творчості та нотаток.',
    emoji: '📲',
    stock: 9,
    specs: { Екран: '11" LCD 120 Гц', 'Пам\'ять': '8 ГБ / 128 ГБ', Стилус: 'У комплекті' },
  },
  {
    id: '6',
    title: 'Портативна колонка BoomBox Mini',
    price: 1899,
    category: 'Аудіо',
    description: 'Компактна водостійка колонка з басом, що працює до 15 годин.',
    emoji: '🔊',
    stock: 31,
    specs: { Потужність: '20 Вт', Захист: 'IP67', Автономність: '15 год' },
  },
  {
    id: '7',
    title: 'Ігрова миша HyperClick',
    price: 1299,
    category: 'Аксесуари',
    description: 'Провідна миша із сенсором 26 000 DPI та RGB-підсвічуванням.',
    emoji: '🖱️',
    stock: 0,
    specs: { Сенсор: '26 000 DPI', Кнопки: '8', Вага: '68 г' },
  },
  {
    id: '8',
    title: 'Механічна клавіатура KeyForge',
    price: 2999,
    category: 'Аксесуари',
    description: 'Compact 75% клавіатура з hot-swap перемикачами та Bluetooth.',
    emoji: '⌨️',
    stock: 17,
    specs: { Розкладка: '75%', Перемикачі: 'Hot-swap', Підключення: 'BT / USB-C' },
  },
];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Список товарів. cache() дедуплікує виклики в межах одного запиту. */
export const getProducts = cache(async (): Promise<Product[]> => {
  await delay(150);
  return PRODUCTS;
});

/** Один товар або null. Дедуплікується між generateMetadata та сторінкою. */
export const getProductById = cache(async (id: string): Promise<Product | null> => {
  await delay(400); // імітація повільного запиту до БД — щоб було видно loading.tsx
  // Демонстрація error.tsx: відкрийте /products/crash
  if (id === 'crash') throw new Error('Імітація збою бази даних (демо для error.tsx)');
  return PRODUCTS.find((p) => p.id === id) ?? null;
});
