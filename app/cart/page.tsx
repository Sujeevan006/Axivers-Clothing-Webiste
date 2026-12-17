import { Frame, metadata } from '@/lib/storefront/server';
import Screen from './Screen';

export const generateMetadata = () => metadata('cart');
export default function Page() {
  return (
    <Frame id="cart">
      <Screen />
    </Frame>
  );
}
