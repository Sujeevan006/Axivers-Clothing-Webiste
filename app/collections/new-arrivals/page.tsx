import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-new-arrivals');
export default function Page() {
  return (
    <Frame id="collection-new-arrivals">
      <CollectionPage collectionKey="new-arrivals" />
    </Frame>
  );
}
