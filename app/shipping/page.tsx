import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('shipping');
export default function Page() {
  return (
    <Frame id="shipping">
      <Information />
    </Frame>
  );
}
