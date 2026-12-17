import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { HistoryProvider } from './components/Content';
export const dynamic = 'force-dynamic';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.axivers.com';

export const viewport: Viewport = {
  themeColor: '#dedede',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  authors: [{ name: 'Axivers Clothing (Pvt) Ltd' }],
  creator: 'Axivers Clothing (Pvt) Ltd',
  icons: {
    icon: '/favicon.ico',
    apple: '/favicon.svg',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* This is the shared App Router root layout for every storefront page. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100..900;1,100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-canvas text-ink flex flex-col transition-colors duration-300 antialiased selection:bg-surface selection:text-ink">
        <AuthProvider>
          <CartProvider>
            <HistoryProvider>{children}</HistoryProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
