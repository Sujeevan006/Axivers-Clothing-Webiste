'use client';

import type { Product } from '@/types/product';
import { ProductsPage } from './ProductsPage';
import { isAccessoryProduct } from './AccessoriesPage';
export type CollectionKey =
  | 'regular-fit'
  | 'oversized-tee'
  | 'raglan-tee'
  | 'signature-arm-cut'
  | 'essential-accessories'
  | 'technical'
  | 'new-arrivals'
  | 'best-sellers';

const matches = (product: Product, terms: string[]) => {
  const haystack = [
    product.category,
    product.categoryLabel,
    product.collectionSlug,
    product.name,
    ...(product.tags || []),
  ]
    .filter(Boolean)
    .map((s) => String(s).toLowerCase());
  return terms.some((term) => haystack.some((v) => v.includes(term)));
};

export const filterByCollection = (product: Product, key: CollectionKey): boolean => {
  switch (key) {
    case 'regular-fit':
      return (
        matches(product, ['regular-fit', 'regular fit', 'regular', 'men']) ||
        product.gender === 'men' ||
        product.gender === 'unisex'
      );
    case 'oversized-tee':
      return (
        matches(product, ['oversized-tee', 'oversized tee', 'oversized', 'women']) ||
        product.gender === 'women'
      );
    case 'raglan-tee':
      return matches(product, ['raglan-tee', 'raglan tee', 'raglan', 'flagship', 'piping']);
    case 'signature-arm-cut':
      return matches(product, [
        'signature-arm-cut',
        'signature arm cut',
        'arm-cut',
        'arm cut',
        'minimalist',
      ]);
    case 'essential-accessories':
      return isAccessoryProduct(product);
    case 'technical':
      return matches(product, ['technical']);
    case 'new-arrivals':
      return Boolean(product.isNewArrival || product.featured);
    case 'best-sellers':
      return Boolean(product.isBestSeller || product.featured);
    default:
      return true;
  }
};

export function CollectionPage({ collectionKey }: { collectionKey: CollectionKey }) {
  return <ProductsPage collectionKey={collectionKey} filter={filterByCollection} />;
}
