import { Frame, metadata } from '@/lib/storefront/server';
import Screen from './Screen';

export const generateMetadata = () => metadata('contact');
export default function Page() {
  return (
    <Frame id="contact">
      <Screen />
    </Frame>
  );
}
