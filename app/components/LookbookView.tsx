'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Fields } from '@/lib/storefront/content';
import type { Product } from '@/types/product';
import { subscribeToActiveProducts } from '@/services/productService';
import { formatCurrency } from '@/lib/utils/formatters';
import { Media, Action, heading, useCopy } from './Content';
import { QuickAddModal } from './QuickAddModal';
import { StoreIcon } from './StoreIcon';

type LookItem = Fields & { id: string };

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function productSlugFromHref(href?: string): string | null {
  if (!href) return null;
  const match = href.match(/^\/product\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function LookbookView({
  intro,
  looks,
  action,
}: {
  intro?: Fields;
  looks: LookItem[];
  action?: Fields;
}) {
  const { f: shopping } = useCopy('shopping');
  const [activeIndex, setActiveIndex] = useState(0);
  const [highlighted, setHighlighted] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [quickAdd, setQuickAdd] = useState<Product | null>(null);

  useEffect(() => {
    return subscribeToActiveProducts(setProducts);
  }, []);

  const safeIndex = looks.length ? activeIndex % looks.length : 0;
  const active = looks[safeIndex];

  const matchedProduct = useMemo(() => {
    if (!active) return null;
    const slug = productSlugFromHref(active.href);
    if (!slug) return null;
    return products.find((p) => p.slug === slug || p.id === slug) || null;
  }, [active, products]);

  const companionProducts = useMemo(() => {
    if (!products.length) return [];
    return products.filter((p) => p.id !== matchedProduct?.id).slice(0, 2);
  }, [products, matchedProduct]);

  const selectLook = (idx: number, scrollTop = false) => {
    if (!looks.length) return;
    setActiveIndex((idx + looks.length) % looks.length);
    setHighlighted(false);
    if (scrollTop) {
      document.getElementById('lookbook-stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const canQuickAdd = !!(shopping?.quickAdd && (shopping.quickAdd.details || shopping.purchase?.button));

  if (!heading(intro) && !looks.length && !(heading(action) || action?.button)) {
    return null;
  }

  return (
    <div className="lb-page">
      {(heading(intro) || looks.length > 0) && (
        <header className="lb-header">
          <div className="lb-header-copy">
            {intro?.eyebrow && <span className="lb-eyebrow">{intro.eyebrow}</span>}
            {intro?.title && <h1 className="lb-title">{intro.title}</h1>}
            {intro?.description && <p className="lb-desc">{intro.description}</p>}
          </div>
          {looks.length > 0 && (
            <div className="lb-header-meta" aria-live="polite">
              <span className="lb-counter-current">{pad(safeIndex + 1)}</span>
              <span className="lb-counter-sep">/</span>
              <span className="lb-counter-total">{pad(looks.length)}</span>
            </div>
          )}
        </header>
      )}

      {active && (
        <>
          <section
            id="lookbook-stage"
            className="lb-stage"
            aria-label="Interactive lookbook"
            tabIndex={looks.length > 1 ? 0 : undefined}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                selectLook(safeIndex + 1);
              }
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                selectLook(safeIndex - 1);
              }
            }}
          >
            <div className="lb-media-panel">
              {active.image ? (
                <div key={active.id} className="lb-media-frame">
                  <Media
                    src={active.image}
                    alt={active.alt || active.title || ''}
                    fill
                    priority
                    quality={90}
                    sizes="(max-width: 960px) 100vw, 60vw"
                    className="object-cover object-top"
                  />
                </div>
              ) : (
                <div className="lb-media-placeholder" aria-hidden="true" />
              )}

              <div className="lb-media-scrim" aria-hidden="true" />

              <div className="lb-media-top">
                <span className="lb-media-index">
                  Look {pad(safeIndex + 1)} / {pad(looks.length)}
                </span>
              </div>

              {(active.subtitle || active.title) && (
                <button
                  type="button"
                  className={'lb-hotspot' + (highlighted ? ' is-active' : '')}
                  onClick={() => setHighlighted((prev) => !prev)}
                  aria-label={'Inspect ' + (active.title || active.subtitle)}
                >
                  <span className="lb-hotspot-dot" aria-hidden="true" />
                  <span className="lb-hotspot-label">{active.subtitle || active.title}</span>
                </button>
              )}

              {looks.length > 1 && (
                <div className="lb-media-controls">
                  <div className="lb-dots" role="tablist" aria-label="Select look">
                    {looks.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === safeIndex}
                        aria-label={`View look ${idx + 1}${item.title ? ': ' + item.title : ''}`}
                        className={'lb-dot' + (idx === safeIndex ? ' is-active' : '')}
                        onClick={() => selectLook(idx)}
                      />
                    ))}
                  </div>
                  <div className="lb-arrows">
                    <button
                      type="button"
                      className="lb-arrow"
                      aria-label="Previous look"
                      onClick={() => selectLook(safeIndex - 1)}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="m14 6-6 6 6 6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="lb-arrow"
                      aria-label="Next look"
                      onClick={() => selectLook(safeIndex + 1)}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="m10 6 6 6-6 6" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <aside className="lb-drawer" aria-label="In this look">
              <div className="lb-drawer-head">
                <span className="lb-drawer-kicker">In this look</span>
                <span className="lb-drawer-count">
                  {pad(safeIndex + 1)} of {pad(looks.length)}
                </span>
              </div>

              <div key={active.id} className="lb-drawer-body">
                <div className="lb-drawer-title-group">
                  {active.title && <h2 className="lb-drawer-title">{active.title}</h2>}
                  {active.specs && <p className="lb-drawer-specs">{active.specs}</p>}
                </div>

                {(active.image || matchedProduct) && (
                  <div className={'lb-piece-card' + (highlighted ? ' is-highlighted' : '')}>
                    <div className="lb-piece-thumb">
                      {(matchedProduct?.images?.[0] || active.image) && (
                        <Media
                          src={matchedProduct?.images?.[0] || active.image}
                          alt={matchedProduct?.name || active.alt || active.title || ''}
                          fill
                          sizes="84px"
                          className="object-cover object-top"
                        />
                      )}
                    </div>
                    <div className="lb-piece-info">
                      <span className="lb-piece-tag">Featured Piece</span>
                      <strong className="lb-piece-name">
                        {matchedProduct?.name || active.subtitle || active.title}
                      </strong>
                      {matchedProduct && (
                        <span className="lb-piece-price">
                          {formatCurrency(matchedProduct.price, matchedProduct.currency || 'LKR', true)}
                        </span>
                      )}
                    </div>
                    {matchedProduct && canQuickAdd ? (
                      <button
                        type="button"
                        className="lb-piece-add"
                        aria-label={`Quick add ${matchedProduct.name}`}
                        onClick={() => setQuickAdd(matchedProduct)}
                      >
                        <StoreIcon name="plus" width={16} height={16} />
                      </button>
                    ) : (
                      active.href && (
                        <Link href={active.href} className="lb-piece-add" aria-label={active.button || 'View piece'}>
                          <StoreIcon name="arrowUpRight" width={15} height={15} />
                        </Link>
                      )
                    )}
                  </div>
                )}

                {active.description && <p className="lb-drawer-desc">{active.description}</p>}

                {companionProducts.length > 0 && (
                  <div className="lb-companions">
                    <span className="lb-companions-label">Pair it with</span>
                    <div className="lb-companions-list">
                      {companionProducts.map((p) => (
                        <div key={p.id} className="lb-companion-row">
                          <Link href={'/product/' + (p.slug || p.id)} className="lb-companion-thumb">
                            {p.images?.[0] && (
                              <Media src={p.images[0]} alt={p.name} fill sizes="52px" className="object-cover" />
                            )}
                          </Link>
                          <Link href={'/product/' + (p.slug || p.id)} className="lb-companion-meta">
                            <strong>{p.name}</strong>
                            <span>{formatCurrency(p.price, p.currency || 'LKR', true)}</span>
                          </Link>
                          {canQuickAdd && (
                            <button
                              type="button"
                              className="lb-companion-add"
                              aria-label={`Quick add ${p.name}`}
                              onClick={() => setQuickAdd(p)}
                            >
                              <StoreIcon name="plus" width={14} height={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lb-drawer-footer">
                {active.href && active.button ? (
                  <Link href={active.href} className="lb-cta-primary">
                    <span>{active.button}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : matchedProduct && canQuickAdd ? (
                  <button type="button" className="lb-cta-primary" onClick={() => setQuickAdd(matchedProduct)}>
                    <span>Shop this look</span>
                    <span aria-hidden="true">→</span>
                  </button>
                ) : null}
                {looks.length > 1 && (
                  <button type="button" className="lb-cta-secondary" onClick={() => selectLook(safeIndex + 1)}>
                    Next look
                  </button>
                )}
              </div>
            </aside>
          </section>

          {looks.length > 1 && (
            <div className="lb-strip" role="tablist" aria-label="All runway looks">
              {looks.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  className={'lb-strip-item' + (idx === safeIndex ? ' is-active' : '')}
                  onClick={() => selectLook(idx)}
                >
                  <div className="lb-strip-thumb">
                    {item.image && (
                      <Media src={item.image} alt={item.alt || item.title || ''} fill sizes="120px" className="object-cover object-top" />
                    )}
                  </div>
                  <div className="lb-strip-meta">
                    <span className="lb-strip-num">{pad(idx + 1)}</span>
                    {item.title && <span className="lb-strip-name">{item.title}</span>}
                  </div>
                </button>
              ))}
            </div>
          )}

          {looks.length > 1 && (
            <section className="lb-archive" aria-label="Complete lookbook archive">
              <div className="lb-archive-head">
                <h2>All Looks</h2>
                <span>{looks.length} looks</span>
              </div>
              <div className="lb-archive-grid">
                {looks.map((item, idx) => (
                  <article
                    key={item.id}
                    className={'lb-archive-card' + (idx === safeIndex ? ' is-active' : '')}
                  >
                    <button
                      type="button"
                      className="lb-archive-media"
                      onClick={() => selectLook(idx, true)}
                      aria-label={`Focus look ${idx + 1}${item.title ? ': ' + item.title : ''}`}
                    >
                      {item.image && (
                        <Media
                          src={item.image}
                          alt={item.alt || item.title || ''}
                          fill
                          sizes="(max-width: 760px) 100vw, 33vw"
                          className="object-cover object-top"
                        />
                      )}
                      <span className="lb-archive-num">{pad(idx + 1)}</span>
                    </button>
                    <div className="lb-archive-body">
                      <div className="lb-archive-title-row">
                        {item.title && <h3>{item.title}</h3>}
                        {item.subtitle && <p>{item.subtitle}</p>}
                      </div>
                      <Action v={item} arrow="→" className="lb-archive-link" />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {(heading(action) || action?.button) && (
        <section className="lb-action">
          <div>
            {action?.title && <h2>{action.title}</h2>}
            {action?.description && <p>{action.description}</p>}
          </div>
          <Action v={action} className="lb-action-button" arrow="→" />
        </section>
      )}

      {quickAdd && canQuickAdd && <QuickAddModal product={quickAdd} onClose={() => setQuickAdd(null)} />}
    </div>
  );
}
