import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('care-guide');
export default function Page() {
  return (
    <Frame id="care-guide">
      <Information />
    </Frame>
  );
}
