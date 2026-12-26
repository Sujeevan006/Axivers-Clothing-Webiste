import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-regular-fit');
export default function Page() {
  return (
    <Frame id="collection-regular-fit">
      <CollectionPage collectionKey="regular-fit" />
    </Frame>
  );
}
