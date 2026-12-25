import 'server-only';
import { cache, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { pages } from './content';
import { requestPage } from './public';
import { Storefront } from '@/app/components/Storefront';
import { tokens } from './tokens';
export const load = cache((id: string) => requestPage(id, process.env.AXIVERS_ADMIN_ORIGIN));
const articles = Object.keys(pages).filter((id) => id.startsWith('article-'));
export async function Frame({ id, children }: { id: string; children: ReactNode }) {
  const ids = [
    id,
    'global',
    'shopping',
    'search',
    'drawer',
    ...(['home', 'journal'].includes(id) ? articles : []),
  ];
  const results = await Promise.all(ids.map(load));
  return (
    <Storefront id={id} results={results}>
      {children}
    </Storefront>
  );
}
export async function metadata(
  id: string,
  product?: { name: string; tagline?: string; description: string; images: string[] },
): Promise<Metadata> {
  const [{ page: global }, { page }] = await Promise.all([load('global'), load(id)]);
  const site = global.sections.metadata?.fields;
  let override = page.sections.metadata?.fields;
  if (!override && product)
    override = {
      title: product.name + ' — Axivers',
      description: product.description,
      image: product.images?.[0] || '/images/flagship-tee-black.jpg',
      alt: product.name,
    };
  if (!override && id.startsWith('article-')) {
    const header = page.sections.header?.fields,
      cover = page.sections.cover?.fields;
    override = {
      title: header?.title || '',
      description: header?.excerpt || '',
      image: cover?.image || '',
      alt: cover?.alt || '',
    };
  }
  const values = product
    ? { name: product.name, description: product.description, tagline: product.tagline || '' }
    : {};
  // A page override replaces the entire set, including explicitly cleared fields.
  const source = override ?? site;
  const title = tokens(source?.title, values);
  const description = tokens(source?.description, values);
  const images = source?.image ? [{ url: source.image, alt: tokens(source.alt, values) }] : [];
  return {
    title: title || null,
    description: description || null,
    openGraph: { title, description, images, siteName: 'Axivers', locale: 'en_US', type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
