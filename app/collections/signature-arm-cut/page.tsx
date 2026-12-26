import { Frame, metadata } from '@/lib/storefront/server';
import { CollectionPage } from '@/app/components/CollectionPage';

export const generateMetadata = () => metadata('collection-signature-arm-cut');
export default function Page() {
  return (
    <Frame id="collection-signature-arm-cut">
      <CollectionPage collectionKey="signature-arm-cut" />
    </Frame>
  );
}
