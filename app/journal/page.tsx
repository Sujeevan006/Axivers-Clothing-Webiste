import { Frame, metadata } from '@/lib/storefront/server';
import { Journal } from '@/app/components/Journal';

export const generateMetadata = () => metadata('journal');
export default function Page() {
  return (
    <Frame id="journal">
      <Journal />
    </Frame>
  );
}
