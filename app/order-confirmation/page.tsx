import { Frame, metadata } from '@/lib/storefront/server';
import Screen from './Screen';

export const generateMetadata = () => metadata('order-confirmation');
export default function Page() {
  return (
    <Frame id="order-confirmation">
      <Screen />
    </Frame>
  );
}
