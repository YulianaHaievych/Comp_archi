import Link from 'next/link';
import { CartDrawer } from './CartDrawer';
import { InstallButton } from './InstallButton';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-sky-600 text-lg shadow-md shadow-sky-600/20">
            ⚡
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            TechHybrid<span className="text-sky-600">Store</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:block"
          >
            Каталог
          </Link>
          <Link
            href="/api/products"
            prefetch={false}
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:block"
          >
            API
          </Link>
          <InstallButton />
          <CartDrawer />
        </nav>
      </div>
    </header>
  );
}
