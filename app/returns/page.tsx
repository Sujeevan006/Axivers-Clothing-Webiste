import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('returns');
export default function Page() {
  return (
    <Frame id="returns">
      <Information />
    </Frame>
  );
}
