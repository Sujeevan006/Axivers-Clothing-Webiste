import { Frame, metadata } from '@/lib/storefront/server';
import Screen from './Screen';

export const generateMetadata = () => metadata('track-order');
export default function Page() {
  return (
    <Frame id="track-order">
      <Screen />
    </Frame>
  );
}
