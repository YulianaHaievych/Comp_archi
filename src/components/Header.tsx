import Link from 'next/link';
import { CartDrawer } from './CartDrawer';

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white shadow">
      <div className="container mx-auto flex items-center justify-between p-4">
        <Link href="/" className="text-xl font-bold text-blue-700">
          ⚡ TechHybrid Store
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/" className="hover:text-blue-600">
            Каталог
          </Link>
          <Link href="/api/products" className="hover:text-blue-600" prefetch={false}>
            API
          </Link>
          <CartDrawer />
        </nav>
      </div>
    </header>
  );
}
