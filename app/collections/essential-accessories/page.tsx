import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-essential-accessories');
export default function Page() {
  return (
    <Frame id="collection-essential-accessories">
      <CollectionPage collectionKey="essential-accessories" />
    </Frame>
  );
}
