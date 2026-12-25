'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getProductByIdOrSlug } from '@/services/productService';
import type { Product } from '@/types/product';
import { Intro, useCopy, Media, Action, tokens } from './Content';
import type { Document } from '@/lib/storefront/public';
import type { Fields } from '@/lib/storefront/content';
import { formatCurrency } from '@/lib/utils/formatters';
export function story(doc: Document | undefined, failed: Set<string>, override?: Fields) {
  if (!doc) return null;
  const h = doc.sections.header?.fields,
    c = doc.sections.cover?.fields;
  const image = override ? override.image : c?.image;
  const src = image && !failed.has(image) ? image : undefined;
  const meta = [h?.category, h?.readTime, !override && h?.publishedAt].filter(Boolean).join(' · ');
  if (!src && !meta && !h?.title && !h?.excerpt) return null;
  return {
    title: h?.title,
    excerpt: h?.excerpt,
    meta,
    src,
    alt: override ? override.alt : c?.alt,
    href: '/journal/' + doc.id.slice(8),
    id: doc.id,
  };
}
export function StoryCard({
  data: a,
  button,
  featured = false,
}: {
  data: NonNullable<ReturnType<typeof story>>;
  button?: string;
  featured?: boolean;
}) {
  return (
    <article className={featured ? 'journal-featured' : 'discovery-card journal-card'}>
      {a.src && (
        <Link
          href={a.href}
          aria-label={a.title || a.alt || button || a.href}
          className="discovery-image block"
        >
          <Media
            src={a.src}
            alt={a.alt}
            fill
            quality={90}
            sizes={featured ? '(max-width:760px) 100vw, 55vw' : '(max-width:760px) 100vw, 33vw'}
            className="object-cover"
          />
        </Link>
      )}
      {(a.title || a.meta || a.excerpt || button) && (
        <div className="discovery-caption">
          {a.meta && <span className="article-meta">{a.meta}</span>}
          {a.title && (
            <h3>
              <Link href={a.href}>{a.title}</Link>
            </h3>
          )}
          {a.excerpt && <p>{a.excerpt}</p>}
          {button && (
            <Link className="journal-read-link" href={a.href}>
              {button} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
export function Journal() {
  const { docs, f, failed } = useCopy();
  const rows = Object.keys(docs)
    .filter((k) => k.startsWith('article-'))
    .map((k) => story(docs[k], failed))
    .filter((i) => !!i);
  const recent = rows.slice(f.featured ? 1 : 0);
  return (
    <div className="journal-page cms-page cms-stack">
      <Intro v={f.intro} className="journal-intro" />
      {f.featured && rows[0] && <StoryCard featured data={rows[0]} button={f.featured.button} />}
      {f.recent && recent.length > 0 && (
        <section className="journal-recent">
          {(f.recent.title || f.recent.countLabel) && (
            <div className="journal-recent-header">
              {f.recent.title && <h2>{f.recent.title}</h2>}
              {f.recent.countLabel && (
                <span className="journal-count">
                  {recent.length} {tokens(f.recent.countLabel, { count: recent.length })}
                </span>
              )}
            </div>
          )}
          <div className="discovery-grid">
            {recent.map((a) => (
              <StoryCard key={a.id} data={a} button={f.recent.button} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
export function Article() {
  const { f, items, failed } = useCopy(),
    { header: h, cover, body, related } = f;
  const [p, set] = useState<Product | null>(null);
  const slug = related?.productSlug;
  useEffect(() => {
    let current = true;
    set(null);
    if (slug)
      getProductByIdOrSlug(slug)
        .then((p) => {
          if (current) set(p);
        })
        .catch(() => {});
    return () => {
      current = false;
    };
  }, [slug]);
  const paragraphs = items('body').filter((i) => i.text);
  const meta = [h?.category, h?.readTime, h?.publishedAt].filter(Boolean).join(' · ');
  return (
    <article className="cms-page cms-stack">
      <Action v={f.back} />
      {meta && <span className="eyebrow text-center">{meta}</span>}
      {h?.title && <h1 className="text-center">{h.title}</h1>}
      {h?.excerpt && <p className="mx-auto max-w-3xl text-center text-muted">{h.excerpt}</p>}
      <Media
        src={cover?.image}
        alt={cover?.alt}
        width={1200}
        height={640}
        className="w-full rounded-xl object-cover max-h-[65vh]"
      />
      <div className="mx-auto w-full max-w-3xl space-y-6">
        {body?.lead && <p className="font-semibold text-lg">{body.lead}</p>}
        {paragraphs.map((i) => (
          <p key={i.id}>{i.text}</p>
        ))}
        {body?.quote && <blockquote className="border-l-2 pl-5 text-xl italic">{body.quote}</blockquote>}
      </div>
      {related && slug && p && (
        <section className="cms-panel">
          {related.title && <h2>{related.title}</h2>}
          <div className="flex gap-4 flex-wrap items-center">
            <Media src={p.images.find((src) => !failed.has(src))} alt={p.name} width={96} height={96} />
            <strong>{p.name}</strong>
            {formatCurrency(p.price, p.currency || 'LKR', true)}
            {related.button && (
              <Link className="button-primary" href={'/product/' + slug}>
                {related.button}
              </Link>
            )}
          </div>
        </section>
      )}
    </article>
  );
}
