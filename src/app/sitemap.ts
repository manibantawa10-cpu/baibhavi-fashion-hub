import type { MetadataRoute } from 'next';
import { db } from '../lib/db';
import { siteUrl } from '../lib/site';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  if (!base) return [];
  const products = await db.product.findMany({ where: { active: true }, select: { id: true } });
  return ['/', '/info/about', '/info/faq', '/info/delivery', '/info/privacy', ...products.map(p => `/products/${p.id}`)].map(path => ({ url: new URL(path, base).href }));
}
