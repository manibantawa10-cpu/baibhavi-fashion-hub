import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '../../../lib/db';
import ProductPrice from '../../../components/storefront/ProductPrice';
import { indexingEnabled, siteUrl } from '../../../lib/site';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };
async function getProduct(params: Props['params']) {
  const { id } = await params;
  const number = Number(id);
  if (!/^\d+$/.test(id) || !Number.isInteger(number) || number < 1 || number > 2147483647) return null;
  return db.product.findFirst({ where: { id: number, active: true } });
}
const imageUrl = (image: string) => image.startsWith('/') || image.startsWith('https://') ? image : '/images/' + image + '.svg';
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct(params);
  if (!p) return { title: 'Product not found', robots: { index: false } };
  const title = `${p.name} — ${p.color} | Baibhavi Fashion Hub`;
  const description = (p.description || `Shop ${p.name} in ${p.color}. Affordable fashion, delivery across Nepal.`).slice(0, 160);
  const base = siteUrl();
  const url = base ? new URL(`/products/${p.id}`, base).href : undefined;
  return { title, description, alternates: url ? { canonical: url } : undefined, robots: { index: indexingEnabled(), follow: indexingEnabled() }, openGraph: { title, description, url, type: 'website', images: base ? [{ url: new URL(imageUrl(p.image), base).href }] : undefined } };
}
export default async function ProductPage({ params }: Props) {
  const p = await getProduct(params);
  if (!p) notFound();
  const variants = await db.variant.findMany({ where: { productId: p.id }, orderBy: { id: 'asc' } });
  return (
    <main className="public-product">
      <img src={imageUrl(p.image)} alt={`${p.name} in ${p.color}`} />
      <div>
        <a href="/">← Back to store</a>
        <p className="eyebrow">{p.brand || p.category}</p>
        <h1>{p.name}</h1>
        <p>Color: {p.color}</p>
        <p><ProductPrice price={p.price} originalPrice={p.originalPrice}/></p>
        <p>{p.description}</p>
        <p>Available sizes: {variants.filter(v => v.stock > 0).map(v => v.size).join(', ') || 'Currently sold out'}</p>
        <a className="primary" href={`/?product=${p.id}#shop`}>View gallery &amp; shop</a>
      </div>
    </main>
  );
}
