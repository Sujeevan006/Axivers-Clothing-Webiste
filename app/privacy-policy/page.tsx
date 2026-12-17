import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('privacy-policy');
export default function Page() {
  return (
    <Frame id="privacy-policy">
      <Information />
    </Frame>
  );
}
