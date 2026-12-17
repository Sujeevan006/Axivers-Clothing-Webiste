import { Frame, metadata } from '@/lib/storefront/server';
import { ProductsPage } from '@/app/components/ProductsPage';
import { getProducts, serializeProduct } from '@/services/productService';
async function Catalog() {
  const products = await getProducts({ activeOnly: true }).catch(() => []);
  return <ProductsPage initialProducts={JSON.parse(JSON.stringify(products.map(serializeProduct)))} />;
}
export const generateMetadata = () => metadata('products');
export default function Page() {
  return (
    <Frame id="products">
      <Catalog />
    </Frame>
  );
}
