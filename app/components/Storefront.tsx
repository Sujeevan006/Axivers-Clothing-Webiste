'use client';
import { useEffect, useState, type ReactNode } from 'react';
import type { Result } from '@/lib/storefront/public';
import { Content, usePrevious, useCopy, type Docs } from './Content';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { useCart } from '../context/CartContext';
export function Storefront({
  id,
  results,
  children,
}: {
  id: string;
  results: Result[];
  children: ReactNode;
}) {
  const previous = usePrevious();
  const docs: Docs = {};
  for (const { page, fallback } of results) docs[page.id] = fallback ? (previous[page.id] ?? page) : page;
  useEffect(() => {
    for (const { page, fallback } of results) if (!fallback) previous[page.id] = page;
  }, [previous, results]);
  const [failed, setFailed] = useState(new Set<string>());
  const reject = (src: string) => setFailed((old) => new Set(old).add(src));
  const skip = docs.global.sections.metadata?.fields.skipLink;
  return (
    <Content.Provider value={{ id, docs, failed, reject }}>
      {skip && (
        <a className="skip-link" href="#main-content">
          {skip}
        </a>
      )}
      <Header />
      <main id="main-content" data-content-source={results.some((r) => r.fallback) ? 'fallback' : 'admin'}>
        {children}
      </main>
      <Footer />
      <Bag />
    </Content.Provider>
  );
}
function Bag() {
  const { f } = useCopy('drawer');
  const { isCartOpen, setIsCartOpen } = useCart();
  const available = !!(f.header && f.items);
  useEffect(() => {
    if (!available && isCartOpen) setIsCartOpen(false);
  }, [available, isCartOpen, setIsCartOpen]);
  return available ? <CartDrawer /> : null;
}
