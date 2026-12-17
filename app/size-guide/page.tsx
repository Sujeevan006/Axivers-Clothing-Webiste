import { Frame, metadata } from '@/lib/storefront/server';
import { Information } from '@/app/components/Information';

export const generateMetadata = () => metadata('size-guide');
export default function Page() {
  return (
    <Frame id="size-guide">
      <Information />
    </Frame>
  );
}
