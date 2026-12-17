import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('fabric-technology');
export default function Page() {
  return (
    <Frame id="fabric-technology">
      <Information />
    </Frame>
  );
}
