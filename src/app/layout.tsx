import type { Metadata, Viewport } from 'next';
import './globals.css';
import { CartProvider } from '@/components/CartProvider';
import { Header } from '@/components/Header';
import { NetworkStatus } from '@/components/NetworkStatus';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';

export const metadata: Metadata = {
  title: {
    default: 'TechHybrid Store — магазин гаджетів',
    template: '%s | TechHybrid Store',
  },
  description: 'Гібридний магазин гаджетів на Next.js: SSG/ISR, SSR, Server та Client Components.',
  applicationName: 'TechHybrid Store',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: { capable: true, title: 'TechHybrid', statusBarStyle: 'default' },
};

// theme_color для адресного рядка браузера / системної панелі
export const viewport: Viewport = {
  themeColor: '#0284C7',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="flex min-h-screen flex-col antialiased">
        {/* Client Component-провайдер обгортає Server Components через children */}
        <CartProvider>
          <Header />
          {children}
          <NetworkStatus />
          <ServiceWorkerRegister />
          <footer className="mt-auto bg-slate-900 pb-14 pt-10 text-slate-400">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm sm:flex-row sm:px-6">
              <p className="font-semibold text-white">⚡ TechHybrid Store</p>
              <p>Лабораторна робота №7 · PWA на Next.js · SSG / ISR / SSR</p>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
