import { MetadataRoute } from 'next';
import { getProducts } from '@/services/productService';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.axivers.com';

  const staticRoutes = [
    '',
    '/shop',
    '/accessories',
    '/collections/regular-fit',
    '/collections/oversized-tee',
    '/collections/raglan-tee',
    '/collections/signature-arm-cut',
    '/collections/essential-accessories',
    '/collections/new-arrivals',
    '/collections/best-sellers',
    '/collections/technical',
    '/fabric-technology',
    '/our-story',
    '/size-guide',
    '/shipping',
    '/returns',
    '/care-guide',
    '/faq',
    '/track-order',
    '/contact',
    '/cart',
    '/privacy-policy',
    '/terms-and-conditions',
    '/refund-policy',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: route === '' || route === '/shop' ? ('daily' as const) : ('monthly' as const),
    priority: route === '' ? 1.0 : route === '/shop' ? 0.9 : 0.7,
  }));

  const activeProducts = await getProducts();
  const productRoutes = activeProducts.map((product) => ({
    url: `${baseUrl}/product/${product.slug}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'weekly' as const,
    priority: 0.95,
  }));

  return [...staticRoutes, ...productRoutes];
}
