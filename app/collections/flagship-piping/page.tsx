import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-flagship-piping');
export default function Page() {
  return (
    <Frame id="collection-flagship-piping">
      <CollectionPage collectionKey="flagship-piping" />
    </Frame>
  );
}
