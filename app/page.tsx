import { Frame, metadata } from '@/lib/storefront/server';
import { Home } from '@/app/components/Home';
import { getProducts, serializeProduct } from '@/services/productService';
async function Catalog() {
  const products = await getProducts({ activeOnly: true }).catch(() => []);
  return <Home initialProducts={JSON.parse(JSON.stringify(products.map(serializeProduct)))} />;
}
export const generateMetadata = () => metadata('home');
export default function Page() {
  return (
    <Frame id="home">
      <Catalog />
    </Frame>
  );
}
