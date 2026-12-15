import { Hero } from './components/Hero';
import { LogoMarquee } from './components/LogoMarquee';
import { FeaturedCollection } from './components/FeaturedCollection';
import { BrandStatement } from './components/BrandStatement';
import { EditorialDiscovery } from './components/EditorialDiscovery';
import {
  StoreBenefits,
  ShopCategories,
  WardrobeStories,
  BrandValues,
  BrandWordmarks,
} from './components/HomeSections';

import { getProducts } from '@/services/productService';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await getProducts();
  return (
    <div className="storefront-home">
      <Hero />
      <StoreBenefits />
      <ShopCategories />
      <FeaturedCollection initialProducts={products} variant="arrivals" />
      <LogoMarquee />
      <WardrobeStories />
      <FeaturedCollection initialProducts={products} variant="featured" />
      <BrandValues />
      <FeaturedCollection initialProducts={products} variant="compact" />
      <BrandStatement />
      <BrandWordmarks />
      <EditorialDiscovery />
    </div>
  );
}
