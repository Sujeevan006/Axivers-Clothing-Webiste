import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-best-sellers');
export default function Page() {
  return (
    <Frame id="collection-best-sellers">
      <CollectionPage collectionKey="best-sellers" />
    </Frame>
  );
}
