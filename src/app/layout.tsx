import type { Metadata } from 'next';
import { indexingEnabled, siteUrl } from '../lib/site';
import './globals.css';
import WhatsAppChat from '../components/storefront/WhatsAppChat';

export const metadata: Metadata = {
  metadataBase: siteUrl() || undefined,
  title: 'Baibhavi Fashion Hub | Everyday Style',
  description: 'Affordable women’s fashion across Nepal.',
  robots: { index: indexingEnabled(), follow: indexingEnabled() },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<WhatsAppChat /></body></html>;
}
