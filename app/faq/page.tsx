import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('faq');
export default function Page() {
  return (
    <Frame id="faq">
      <Information />
    </Frame>
  );
}
