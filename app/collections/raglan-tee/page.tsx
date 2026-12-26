import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-raglan-tee');
export default function Page() {
  return (
    <Frame id="collection-raglan-tee">
      <CollectionPage collectionKey="raglan-tee" />
    </Frame>
  );
}
