import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-men');
export default function Page() {
  return (
    <Frame id="collection-men">
      <CollectionPage collectionKey="men" />
    </Frame>
  );
}
