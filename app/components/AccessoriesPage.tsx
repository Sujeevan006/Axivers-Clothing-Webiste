'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/types/product';
import { subscribeToActiveProducts } from '@/services/productService';
import { ProductList } from './FeaturedCollection';
import { ColorFilterBoxes } from './ColorFilterBoxes';

export function isAccessoryProduct(product: Product): boolean {
  const category = (product.category || '').toLowerCase();
  const collectionSlug = (product.collectionSlug || '').toLowerCase();
  const categoryLabel = (product.categoryLabel || '').toLowerCase();
  const tags = (product.tags || []).map((t) => t.toLowerCase());
  return (
    category.includes('accessor') ||
    collectionSlug.includes('accessor') ||
    categoryLabel.includes('accessor') ||
    tags.some((t) => t.includes('accessor'))
  );
}

export function AccessoriesPage({ initialProducts = [] }: { initialProducts?: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts.filter(isAccessoryProduct));
  const [loading, setLoading] = useState<boolean>(!initialProducts.length);
  const [color, setColor] = useState<string>('all');
  const [sort, setSort] = useState<'default' | 'low' | 'high' | 'newest'>('default');

  useEffect(() => {
    return subscribeToActiveProducts((rows) => {
      setProducts(rows.filter(isAccessoryProduct));
      setLoading(false);
    });
  }, []);

  const colors = useMemo(
    () => Array.from(new Set(products.flatMap((p) => p.colors || []))),
    [products],
  );

  const list = useMemo(() => {
    const next = products.filter(
      (p) => colors.length < 2 || color === 'all' || p.colors?.includes(color),
    );
    if (sort === 'low') next.sort((a, b) => a.price - b.price);
    if (sort === 'high') next.sort((a, b) => b.price - a.price);
    if (sort === 'newest') next.sort((a, b) => Number(!!b.isNewArrival) - Number(!!a.isNewArrival));
    return next;
  }, [products, sort, color, colors.length]);

  return (
    <div className="catalog-page accessories-page">
      <div className="catalog-container">
        <header className="catalog-heading">
          <span className="eyebrow">Axivers Essentials</span>
          <h1>Accessories</h1>
          <p>Clean everyday finishes designed to pair with the core collection.</p>
        </header>

        {(list.length > 0 || colors.length > 1) && (
          <div className="catalog-toolbar">
            <span className="catalog-count">
              {list.length} {list.length === 1 ? 'item' : 'items'}
            </span>
            <ColorFilterBoxes
              label="Color:"
              allLabel="All"
              colors={colors}
              selected={color}
              onChange={setColor}
              ariaLabel="Filter accessories by color"
            />
            <label className="catalog-sort">
              <span>Sort</span>
              <select
                aria-label="Sort accessories"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
              >
                <option value="default">Featured</option>
                <option value="newest">Newest</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </label>
          </div>
        )}

        {loading ? (
          <p className="accessories-status" role="status">
            Loading accessories…
          </p>
        ) : list.length > 0 ? (
          <ProductList products={list} label="Accessories" variant="featured" />
        ) : (
          <section className="accessories-empty" aria-label="No accessories available">
            <span className="eyebrow">Coming Soon</span>
            <h2>Accessories are arriving soon</h2>
            <p>
              Our first curated drop of everyday accessories is in preparation. Explore our core apparel in
              the meantime.
            </p>
            <Link href="/shop" className="button-primary">
              Browse Collection
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
