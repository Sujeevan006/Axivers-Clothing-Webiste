import { Frame, metadata } from '@/lib/storefront/server';
import Screen from './Screen';

export const generateMetadata = () => metadata('checkout');
export default function Page() {
  return (
    <Frame id="checkout">
      <Screen />
    </Frame>
  );
}
