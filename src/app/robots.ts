import type { MetadataRoute } from 'next';
import { indexingEnabled, siteUrl } from '../lib/site';
export const dynamic = 'force-dynamic';
export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled()) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/admin', '/account', '/api/customer', '/api/orders', '/api/payment'] }, sitemap: new URL('/sitemap.xml', siteUrl()!).href };
}
