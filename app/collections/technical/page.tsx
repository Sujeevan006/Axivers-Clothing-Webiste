import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-technical');
export default function Page() {
  return (
    <Frame id="collection-technical">
      <CollectionPage collectionKey="technical" />
    </Frame>
  );
}
