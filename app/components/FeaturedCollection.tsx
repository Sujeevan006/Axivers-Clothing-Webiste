'use client';
import { useState, useEffect } from 'react';
import type { Product } from '@/types/product';
import { subscribeToActiveProducts } from '@/services/productService';
import { QuickAddModal } from './QuickAddModal';
import { ProductCard, cardData } from './ProductCard';
import { ProductSlider } from './ProductSlider';
import { Heading, heading, useCopy } from './Content';
export function FeaturedCollection({
  variant = 'arrivals',
  initialProducts = [],
}: {
  variant?: 'arrivals' | 'featured' | 'compact';
  initialProducts?: Product[];
}) {
  const { f } = useCopy('home'),
    v = f[variant];
  const [products, set] = useState(initialProducts);
  useEffect(() => subscribeToActiveProducts(set), []);
  const visible =
    variant === 'arrivals'
      ? [...products].sort((a, b) => Number(!!b.isNewArrival) - Number(!!a.isNewArrival))
      : variant === 'featured'
        ? products.filter((p) => p.featured)
        : products;
  const { f: shopping, failed } = useCopy('shopping');
  if (
    !v ||
    (!heading(v) &&
      !(visible.length ? visible.some((p) => cardData(p, shopping, failed).visible) : v.empty))
  )
    return null;
  return (
    <section className={'featured-section site-shell collection-' + variant} id={'collection-' + variant}>
      <div className={variant !== 'compact' ? 'collection-content' : undefined}>
        <Heading v={v} />
        <ProductList products={visible} label={v.title} variant={variant} />
        {!visible.length && v.empty && <p className="collection-empty">{v.empty}</p>}
      </div>
    </section>
  );
}
export function ProductList({
  products,
  label,
  variant,
}: {
  products: Product[];
  label?: string;
  variant?: string;
}) {
  const { f, failed } = useCopy('shopping');
  const [selected, set] = useState<Product | null>(null);
  const compact = variant === 'compact';
  const visible = products.filter((p) => {
    const d = cardData(p, f, failed);
    return compact ? d.images.length || d.title || f.price || (f.card && p.categoryLabel) : d.visible;
  });
  const current = visible.find((p) => p.id === selected?.id);
  useEffect(() => {
    if (!current || !f.quickAdd) set(null);
  }, [current, f.quickAdd]);
  if (!visible.length) return null;
  const cards = (compact ? visible.slice(0, 8) : visible).map((p) => (
    <ProductCard key={p.id} product={p} compact={compact} onQuickAdd={set} />
  ));
  return (
    <>
      {compact || variant === 'featured' ? (
        <div className={compact ? 'compact-products' : 'featured-grid'}>{cards}</div>
      ) : (
        <ProductSlider label={label || 'Products'} autoPlay={variant === 'arrivals'} suspended={!!current}>
          {cards}
        </ProductSlider>
      )}
      {current && f.quickAdd && <QuickAddModal product={current} onClose={() => set(null)} />}
    </>
  );
}
