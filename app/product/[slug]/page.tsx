import { Frame, metadata } from '@/lib/storefront/server';

import { notFound } from 'next/navigation';
import { PDP } from '../../components/PDP';
import { getProductByIdOrSlug, serializeProduct } from '@/services/productService';
import { cache } from 'react';

export const dynamic = 'force-dynamic';
const findProduct = cache(getProductByIdOrSlug);

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props) {
  return metadata('product', (await findProduct((await params).slug)) ?? undefined);
}
export default async function ProductSlugPage({ params }: Props) {
  const { slug } = await params;
  const rawProduct = await findProduct(slug);

  if (!rawProduct) {
    notFound();
  }

  const product = JSON.parse(JSON.stringify(serializeProduct(rawProduct)));

  return (
    <Frame id="product">
      {/* Product Structured Data (Schema.org) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: product.name,
            image: product.images,
            description: product.description,
            brand: {
              '@type': 'Brand',
              name: 'Axivers',
            },
            offers: {
              '@type': 'Offer',
              priceCurrency: product.currency || 'LKR',
              price: (product.price / 100).toFixed(2),
              itemCondition: 'https://schema.org/NewCondition',
              availability:
                product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
            },
          }).replace(/</g, '\\u003c'),
        }}
      />
      <PDP product={product} />
    </Frame>
  );
}
