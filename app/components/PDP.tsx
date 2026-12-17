'use client';

import React, { useState, useEffect } from 'react';

import { Media, Action, linked, pair, Intro, useCopy, tokens, Chart } from './Content';
import { StoreIcon } from './StoreIcon';
import { Options } from './QuickAddModal';
import type { Product } from '@/types/product';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '@/lib/utils/formatters';
import { subscribeToActiveProducts } from '@/services/productService';
import { getStoreSettings } from '@/services/settingsService';
import { StoreSettings } from '@/types/settings';
import { DEFAULT_STORE_SETTINGS } from '@/services/settingsService';
import { useDialogFocus } from './useDialogFocus';

interface PDPProps {
  product: Product;
}

export const PDP: React.FC<PDPProps> = ({ product: initial }) => {
  const [live, setLive] = useState<Product | null>(initial);
  const product = live ?? initial;
  useEffect(() => {
    setLive(initial);
    return subscribeToActiveProducts((items) => setLive(items.find((p) => p.id === initial.id) ?? null));
  }, [initial]);

  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [showSizeModal, setShowSizeModal] = useState<boolean>(false);
  const [showWaitlistModal, setShowWaitlistModal] = useState<boolean>(false);
  const [waitlistEmail, setWaitlistEmail] = useState<string>('');
  const [waitlistSubmitted, setWaitlistSubmitted] = useState<boolean>(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>('fabric');
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const { addToCart } = useCart();

  const { f, items, failed } = useCopy(),
    {
      gallery: g,
      zoom: z,
      price,
      intro,
      description,
      colors: color,
      sizes: size,
      quantity: qty,
      purchase: a,
      fabric,
      fit,
      care,
      delivery,
      earlyAccess: early,
      sizeGuide: guide,
      badges,
      breadcrumb,
    } = f;
  const images = g ? product.images.filter((src) => src && !failed.has(src)) : [];
  if (!images.length && g?.fallbackImage) images.push(g.fallbackImage);
  const index = Math.min(activeImageIndex, images.length - 1);
  const src = images[index];
  const values = {
    name: product.name,
    tagline: product.tagline,
    description: product.description,
    size: selectedSize,
    number: index + 1,
  };
  const canZoom = !!(live && z && src);
  const columns = ['size', 'fit', 'chest'];
  const rows = items('sizeGuide').filter((i) => columns.some((k) => guide[k] && i[k]));
  const hasGuide = !!(
    live &&
    size?.button &&
    (guide?.title || guide?.eyebrow || guide?.description || linked(guide) || rows.length)
  );
  const hasRegistry = !!(live && early?.button && a?.earlyAccess && !storeSettings.ordersEnabled);
  useEffect(() => {
    if (!canZoom) setIsZoomed(false);
    if (!hasGuide) setShowSizeModal(false);
    if (!hasRegistry) setShowWaitlistModal(false);
    if (!qty) setQuantity(1);
  }, [canZoom, hasGuide, hasRegistry, qty]);
  const zoomRef = useDialogFocus(isZoomed && canZoom, () => setIsZoomed(false));
  const sizeRef = useDialogFocus(showSizeModal && hasGuide, () => setShowSizeModal(false));
  const waitlistRef = useDialogFocus(showWaitlistModal && hasRegistry, () => setShowWaitlistModal(false));

  useEffect(() => {
    setActiveImageIndex(0);
    setQuantity(1);
    if (product.sizes && product.sizes.length > 0) {
      setSelectedSize(product.sizes[0]);
    }
    if (product.colors && product.colors.length > 0) {
      setSelectedColor(product.colors[0]);
    }
  }, [product.id, product.sizes, product.colors]);

  useEffect(() => {
    getStoreSettings().then((s) => {
      if (s) setStoreSettings(s);
    });
  }, []);

  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : ['S', 'M', 'L', 'XL'];
  const colors = product.colors && product.colors.length > 0 ? product.colors : [];

  const isOutOfStock = product.stock !== undefined && product.stock <= 0;
  const isPrelaunch = !storeSettings.ordersEnabled;

  const handleAddToCart = () => {
    if (isPrelaunch) {
      setShowWaitlistModal(true);
      return;
    }

    if (isOutOfStock) return;
    setIsAdding(true);
    setTimeout(() => {
      addToCart(product, selectedSize, selectedColor, qty ? quantity : 1);
      setIsAdding(false);
      setAddedSuccess(true);
      setTimeout(() => {
        setAddedSuccess(false);
      }, 500);
    }, 300);
  };

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail || !waitlistEmail.includes('@')) return;
    setWaitlistSubmitted(true);
    setTimeout(() => {
      setShowWaitlistModal(false);
      setWaitlistSubmitted(false);
      setWaitlistEmail('');
    }, 2000);
  };

  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section);
  };

  if (!live) return <Intro v={f.unavailable} />;
  if (
    ![
      breadcrumb,
      src,
      intro?.title,
      intro?.tagline,
      intro?.eyebrow,
      price,
      description?.description,
      color && colors.length,
      size,
      qty && !isPrelaunch,
      a?.button,
      a?.note,
      hasRegistry,
      fabric,
      fit,
      care,
      delivery,
    ].some(Boolean)
  )
    return null;
  const title = tokens(intro?.title, values),
    tagline = tokens(intro?.tagline, values),
    copy = tokens(description?.description, values);
  const canSelect =
    (size || sizes.length <= 1) &&
    (color || colors.length <= 1) &&
    sizes.includes(selectedSize) &&
    (!colors.length || colors.includes(selectedColor));
  const action = isPrelaunch
    ? hasRegistry
      ? a.earlyAccess
      : ''
    : isOutOfStock
      ? a?.soldOut
      : isAdding
        ? a?.adding
        : addedSuccess
          ? a?.added
          : a?.button;
  const label = badges?.[isPrelaunch ? 'preview' : isOutOfStock ? 'soldOut' : 'inStock'];
  const panels = [
    {
      key: 'fabric',
      title: fabric?.title,
      lines: fabric
        ? [
            product.fabricSpec && [fabric.specification, product.fabricSpec].filter(Boolean).join(' '),
            product.material && [fabric.material, product.material].filter(Boolean).join(' '),
            fabric.origin,
          ]
        : [],
    },
    {
      key: 'fit',
      title: fit?.title,
      lines: fit
        ? [
            product.tagline,
            fit.sizes && sizes.length && fit.sizes + ' ' + sizes.join(', '),
            fit.colors && colors.length && fit.colors + ' ' + colors.join(', '),
          ]
        : [],
    },
    { key: 'care', title: care?.title, lines: care ? [product.careInstructions] : [] },
    {
      key: 'delivery',
      title: delivery?.title,
      lines: delivery ? [delivery.delivery, delivery.payments, delivery.rates, delivery.exchanges] : [],
    },
  ].filter((p) => p.lines.some(Boolean));
  return (
    <div className="product-page bg-canvas text-ink pb-20">
      <div className="max-w-7xl mx-auto cms-stack">
        {breadcrumb && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <Action v={breadcrumb} className="" />
            {linked(breadcrumb) && <span>/</span>}
            <Action v={breadcrumb} second className="" />
            {pair(breadcrumb) && <span>/</span>}
            <strong>{product.name}</strong>
          </div>
        )}
        <div className="cms-columns">
          {src && (
            <div className="space-y-4">
              <div className="relative aspect-square bg-canvas border border-zinc-200 rounded-xl overflow-hidden group">
                <Media
                  src={src}
                  alt={tokens(g.alt, values)}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw,50vw"
                  className={
                    'object-cover transition-transform duration-700 ease-out group-hover:scale-105 ' +
                    (isOutOfStock && !isPrelaunch ? 'opacity-60 grayscale' : '')
                  }
                />
                {badges && (
                  <div className="absolute inset-x-4 top-4 flex flex-wrap gap-2">
                    {[product.categoryLabel, product.material, label].map((v, i) =>
                      v ? (
                        <span
                          key={i}
                          className="bg-surface/95 text-ink text-sm px-3 py-1 rounded-full shadow-sm"
                        >
                          {v}
                        </span>
                      ) : null,
                    )}
                  </div>
                )}
                {canZoom && (
                  <button
                    aria-label={g.expand || 'Expand'}
                    className="absolute inset-0 cursor-zoom-in"
                    onClick={() => setIsZoomed(true)}
                  >
                    {z.button && (
                      <span className="absolute bottom-4 right-4 bg-surface px-3 py-2 rounded-full">
                        {z.button}
                      </span>
                    )}
                  </button>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {images.map((image, n) => (
                    <button
                      key={image + n}
                      onClick={() => setActiveImageIndex(n)}
                      className="relative w-20 aspect-square rounded-xl overflow-hidden aria-pressed:border-2"
                      aria-pressed={index === n}
                      aria-label={tokens(g.thumbnail, { ...values, number: n + 1 }) || String(n + 1)}
                    >
                      <Media src={image} alt="" fill sizes="80px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="product-purchase-panel space-y-6">
            {(title || tagline || intro?.eyebrow) && (
              <div className="space-y-2 border-b border-zinc-200 pb-5">
                {intro.eyebrow && <span className="eyebrow">{intro.eyebrow}</span>}
                {title && <h1>{title}</h1>}
                {tagline && <p className="text-muted">{tagline}</p>}
              </div>
            )}
            {price && (
              <div className="flex flex-wrap gap-3 items-center">
                <strong className="text-xl">
                  {formatCurrency(product.price, product.currency || 'LKR', true)}
                </strong>
                {price.delivery && <span>{price.delivery}</span>}
              </div>
            )}
            {copy && <p>{copy}</p>}
            {color && (
              <Options
                label={color.label}
                name="Color"
                values={colors}
                selected={selectedColor}
                choose={setSelectedColor}
              />
            )}
            {size && (
              <div className="space-y-2">
                {hasGuide && (
                  <button className="text-link" onClick={() => setShowSizeModal(true)}>
                    {size.button}
                  </button>
                )}
                <Options
                  label={size.label}
                  name="Size"
                  values={sizes}
                  selected={selectedSize}
                  choose={setSelectedSize}
                />
              </div>
            )}
            <div className="flex items-center flex-wrap gap-3">
              {!isPrelaunch && qty && (
                <div className="flex items-center gap-3">
                  <button
                    className="w-11"
                    disabled={quantity <= 1 || isOutOfStock}
                    onClick={() => setQuantity(quantity - 1)}
                    aria-label={qty.decrease || 'Decrease quantity'}
                  >
                    −
                  </button>
                  {quantity}
                  <button
                    className="w-11"
                    disabled={quantity >= product.stock || isOutOfStock}
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label={qty.increase || 'Increase quantity'}
                  >
                    +
                  </button>
                </div>
              )}
              {canSelect && action && (
                <button
                  disabled={isAdding || (isOutOfStock && !isPrelaunch)}
                  className="button-primary flex-1"
                  onClick={handleAddToCart}
                >
                  {action} →
                </button>
              )}
            </div>
            {a?.note && <p className="text-center text-muted">{a.note}</p>}
            {!!panels.length && (
              <div className="space-y-2">
                {panels.map((panel) => (
                  <section
                    key={panel.key}
                    className="border border-zinc-200 rounded-xl overflow-hidden bg-surface"
                  >
                    {panel.title && (
                      <button
                        className="flex w-full text-left justify-between gap-2 px-4 py-3"
                        aria-expanded={openAccordion === panel.key}
                        onClick={() => toggleAccordion(panel.key)}
                      >
                        {panel.title}
                        <span aria-hidden>{openAccordion === panel.key ? '−' : '+'}</span>
                      </button>
                    )}
                    {(!panel.title || openAccordion === panel.key) && (
                      <div className="p-4 space-y-2">
                        {panel.lines.map((line, n) => (line ? <p key={n}>{line}</p> : null))}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {isZoomed && canZoom && (
        <div
          ref={zoomRef}
          role="dialog"
          aria-modal="true"
          aria-label={z.label || product.name}
          tabIndex={-1}
          className="fixed inset-0 z-50 bg-ink/95 animate-fade-in"
        >
          <Media src={src} alt={tokens(g.alt, values)} fill sizes="100vw" className="object-contain" />
          <button
            className="absolute top-4 right-4 icon-button bg-surface"
            aria-label={z.close || 'Close'}
            onClick={() => setIsZoomed(false)}
          >
            <StoreIcon name="close" />
          </button>
        </div>
      )}
      {showWaitlistModal && hasRegistry && (
        <div className="cms-overlay">
          <div
            ref={waitlistRef}
            role="dialog"
            aria-modal="true"
            aria-label={early.label || 'Early access'}
            tabIndex={-1}
            className="cms-panel"
          >
            <button
              className="icon-button self-end"
              aria-label={early.close || 'Close'}
              onClick={() => setShowWaitlistModal(false)}
            >
              <StoreIcon name="close" />
            </button>
            {early.eyebrow && <span className="eyebrow">{early.eyebrow}</span>}
            {early.title && (
              <h2>
                {early.title} {selectedSize}
              </h2>
            )}
            {early.description && <p>{tokens(early.description, values)}</p>}
            <form className="space-y-4" onSubmit={handleWaitlistSubmit}>
              <input
                required
                type="email"
                aria-label="Email"
                className="border w-full px-4"
                placeholder={early.placeholder}
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
              />
              <button className="button-primary w-full" disabled={waitlistSubmitted}>
                {(waitlistSubmitted && early.registered) || early.button}
              </button>
            </form>
            {waitlistSubmitted && early.success && <p role="status">{early.success}</p>}
          </div>
        </div>
      )}
      {showSizeModal && hasGuide && (
        <div className="cms-overlay">
          <div
            ref={sizeRef}
            role="dialog"
            aria-modal="true"
            aria-label={guide.label || 'Sizing'}
            tabIndex={-1}
            className="cms-panel"
          >
            <button
              className="icon-button self-end"
              aria-label={guide.close || 'Close'}
              onClick={() => setShowSizeModal(false)}
            >
              <StoreIcon name="close" />
            </button>
            <Intro v={{ eyebrow: guide.eyebrow, title: guide.title, description: guide.description }} />
            <Chart fields={guide} rows={rows} keys={columns} />
            <Action v={guide} />
            {guide.dismiss && (
              <button className="button-primary" onClick={() => setShowSizeModal(false)}>
                {guide.dismiss}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
