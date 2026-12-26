import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-oversized-tee');
export default function Page() {
  return (
    <Frame id="collection-oversized-tee">
      <CollectionPage collectionKey="oversized-tee" />
    </Frame>
  );
}
