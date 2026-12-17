import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-minimalist-essentials');
export default function Page() {
  return (
    <Frame id="collection-minimalist-essentials">
      <CollectionPage collectionKey="minimalist-essentials" />
    </Frame>
  );
}
