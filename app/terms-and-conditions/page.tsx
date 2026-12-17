import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('terms-and-conditions');
export default function Page() {
  return (
    <Frame id="terms-and-conditions">
      <Information />
    </Frame>
  );
}
