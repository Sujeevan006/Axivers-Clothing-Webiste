'use client';

import type { Product } from '@/types/product';
import { ProductsPage } from './ProductsPage';
export type CollectionKey =
  | 'men'
  | 'women'
  | 'flagship-piping'
  | 'minimalist-essentials'
  | 'technical'
  | 'new-arrivals'
  | 'best-sellers';

export const filterByCollection = (product: Product, key: CollectionKey): boolean => {
  switch (key) {
    case 'men':
      return (
        product.gender === 'men' ||
        product.gender === 'unisex' ||
        product.category === 'men' ||
        Boolean(product.tags?.includes('men'))
      );
    case 'women':
      return (
        product.gender === 'women' ||
        product.gender === 'unisex' ||
        product.category === 'women' ||
        Boolean(product.tags?.includes('women'))
      );
    case 'flagship-piping':
      return (
        product.category === 'flagship' ||
        product.collectionSlug === 'flagship-piping' ||
        Boolean(product.tags?.includes('piping'))
      );
    case 'minimalist-essentials':
      return (
        product.category === 'minimalist' ||
        product.collectionSlug === 'minimalist-essentials' ||
        Boolean(product.tags?.includes('minimalist'))
      );
    case 'technical':
      return (
        product.category === 'technical' ||
        product.collectionSlug === 'technical' ||
        Boolean(product.tags?.includes('technical'))
      );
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
