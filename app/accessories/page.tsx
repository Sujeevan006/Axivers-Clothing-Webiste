import type { Metadata } from 'next';
import { Frame } from '@/lib/storefront/server';
import { AccessoriesPage } from '@/app/components/AccessoriesPage';
import { getProducts, serializeProduct } from '@/services/productService';

export const metadata: Metadata = {
  title: 'Accessories — Axivers',
  description: 'Clean everyday finishes designed to pair with the Axivers core collection.',
};

async function AccessoriesCatalog() {
  const products = await getProducts({ activeOnly: true }).catch(() => []);
  return (
    <AccessoriesPage initialProducts={JSON.parse(JSON.stringify(products.map(serializeProduct)))} />
  );
}

export default function Page() {
  return (
    <Frame id="shop">
      <AccessoriesCatalog />
    </Frame>
  );
}
