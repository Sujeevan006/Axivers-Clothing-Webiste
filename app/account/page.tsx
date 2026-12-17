import { Frame, metadata } from '@/lib/storefront/server';
import Screen from './Screen';

export const generateMetadata = () => metadata('account');
export default function Page() {
  return (
    <Frame id="account">
      <Screen />
    </Frame>
  );
}
