import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('refund-policy');
export default function Page() {
  return (
    <Frame id="refund-policy">
      <Information />
    </Frame>
  );
}
