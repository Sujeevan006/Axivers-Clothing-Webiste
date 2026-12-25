import { Frame, metadata } from '@/lib/storefront/server';
import Screen from './Screen';
import './contact.css';

export const generateMetadata = () => metadata('contact');
export default function Page() {
  return (
    <Frame id="contact">
      <Screen />
    </Frame>
  );
}
