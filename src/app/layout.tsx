import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/CartProvider';
import { Header } from '@/components/Header';

export const metadata: Metadata = {
  title: {
    default: 'TechHybrid Store — магазин гаджетів',
    template: '%s | TechHybrid Store',
  },
  description: 'Гібридний магазин гаджетів на Next.js: SSG/ISR, SSR, Server та Client Components.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-screen antialiased">
        {/* Client Component-провайдер обгортає Server Components через children */}
        <CartProvider>
          <Header />
          {children}
          <footer className="container mx-auto p-6 text-center text-sm text-gray-500">
            Лабораторна робота №6 · Next.js App Router
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
