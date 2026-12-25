'use client';
import Link from 'next/link';
import type { Product } from '@/types/product';
import { formatCurrency } from '@/lib/utils/formatters';
import { StoreIcon } from './StoreIcon';
import { useCopy, tokens, Media } from './Content';
import type { Fields } from '@/lib/storefront/content';
export function cardData(p: Product, f: Record<string, Fields>, failed: Set<string>, compact = false) {
  const values = { name: p.name, category: p.categoryLabel || p.category };
  const images = f.images ? p.images.filter((src) => src && !failed.has(src)) : [];
  if (!images.length && f.images?.fallbackImage) images.push(f.images.fallbackImage);
  const title = tokens(f.card?.title, values);
  const action = tokens(p.stock <= 0 ? f.card?.options : f.card?.choose, values);
  const badge =
    f.badge?.[
      p.stock <= 0 ? 'soldOut' : p.isNewArrival ? 'new' : p.isBestSeller ? 'bestSeller' : 'default'
    ];
  return {
    title,
    images,
    action,
    badge,
    values,
    href: '/product/' + (p.slug || p.id),
    visible: !!(
      title ||
      images.length ||
      f.price ||
      (compact ? f.card && p.categoryLabel : action || badge || f.card?.view)
    ),
  };
}
export function ProductCard({
  product: p,
  onQuickAdd,
  compact = false,
}: {
  product: Product;
  onQuickAdd: (p: Product) => void;
  compact?: boolean;
}) {
  const { f, failed } = useCopy('shopping'),
    { title, images, action, badge, values, href, visible } = cardData(p, f, failed, compact);
  if (!visible) return null;
  const [src, secondary] = images,
    alt = tokens(f.images?.alt, values);
  const price = f.price && <strong>{formatCurrency(p.price, p.currency || 'LKR', true)}</strong>;
  if (compact)
    return (
      <Link href={href} className="compact-product" aria-label={title || p.name}>
        {src && <Media src={src} alt={alt} width={120} height={120} quality={90} />}
        {((f.card && p.categoryLabel) || title || price) && (
          <div>
            {f.card && p.categoryLabel && <span className="product-material">{p.categoryLabel}</span>}
            {title && <h3>{title}</h3>}
            {price}
          </div>
        )}
      </Link>
    );
  const icon = <StoreIcon name="cart" width={22} height={22} />;
  return (
    <article className="product-card group">
      {(src || badge || f.card?.view) && (
        <Link
          href={href}
          aria-label={title || p.name}
          className={src ? 'product-card-image' : 'flex flex-wrap gap-2 text-sm'}
        >
          {src && (
            <Media
              src={src}
              alt={alt}
              fill
              quality={90}
              sizes="(max-width:760px) 50vw,25vw"
              className={
                'object-cover product-card-img-primary ' +
                (secondary ? 'transition-opacity duration-300 group-hover:opacity-0' : '')
              }
            />
          )}
          {secondary && (
            <Media
              src={secondary}
              alt={tokens(f.images.secondaryAlt, values)}
              fill
              sizes="(max-width:760px) 50vw,25vw"
              quality={90}
              className="object-cover product-card-img-secondary opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}
          {badge && <span className={src ? 'product-badge' : ''}>{badge}</span>}
          {f.card?.view && <span className={src ? 'product-view' : ''}>{f.card.view}</span>}
        </Link>
      )}
      {title && (
        <div className="product-card-info">
          <Link href={href}>
            <h3>{title}</h3>
          </Link>
        </div>
      )}
      {(price || action) && (
        <div className="product-card-bottom">
          {price}
          {action &&
            (f.quickAdd && (f.quickAdd.details || (f.purchase?.button && f.options)) ? (
              <button
                type="button"
                className="product-cart-button"
                aria-label={action}
                onClick={() => onQuickAdd(p)}
              >
                {icon}
              </button>
            ) : (
              <Link className="product-cart-button" href={href} aria-label={action}>
                {icon}
              </Link>
            ))}
        </div>
      )}
    </article>
  );
}
