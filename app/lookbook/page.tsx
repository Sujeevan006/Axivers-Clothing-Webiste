import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('lookbook');
export default function Page() {
  return (
    <Frame id="lookbook">
      <Information />
    </Frame>
  );
}
