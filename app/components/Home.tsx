'use client';
import type { Product } from '@/types/product';
import { Hero } from './Hero';
import {
  StoreBenefits,
  ShopCategories,
  WardrobeStories,
  BrandValues,
  BrandWordmarks,
} from './HomeSections';
import { LogoMarquee } from './LogoMarquee';
import { FeaturedCollection } from './FeaturedCollection';
import { BrandStatement } from './BrandStatement';
import { EditorialDiscovery } from './EditorialDiscovery';
import { useCopy } from './Content';
export function Home({ initialProducts }: { initialProducts: Product[] }) {
  const { f } = useCopy();
  if (!Object.keys(f).some((k) => k !== 'metadata')) return null;
  return (
    <div className="storefront-home">
      <Hero />
      <StoreBenefits />
      <ShopCategories />
      {f.arrivals && <FeaturedCollection initialProducts={initialProducts} variant="arrivals" />}
      <LogoMarquee />
      <WardrobeStories />
      {f.featured && <FeaturedCollection initialProducts={initialProducts} variant="featured" />}
      <BrandValues />
      {f.compact && <FeaturedCollection initialProducts={initialProducts} variant="compact" />}
      <BrandStatement />
      <BrandWordmarks />
      <EditorialDiscovery />
    </div>
  );
}
