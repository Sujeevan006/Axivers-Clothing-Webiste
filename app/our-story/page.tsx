import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('our-story');
export default function Page() {
  return (
    <Frame id="our-story">
      <Information />
    </Frame>
  );
}
