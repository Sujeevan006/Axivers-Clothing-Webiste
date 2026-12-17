'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import type { Product } from '@/types/product';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '@/lib/utils/formatters';
import { useCopy, tokens, Media } from './Content';
import { useDialogFocus } from './useDialogFocus';
import { StoreIcon } from './StoreIcon';
export function QuickAddModal({ product: p, onClose }: { product: Product | null; onClose: () => void }) {
  const { f, failed } = useCopy('shopping'),
    { quickAdd: q, options: o, purchase: a } = f;
  const { addToCart } = useCart();
  const [size, setSize] = useState(p?.sizes[0] || 'M'),
    [color, setColor] = useState(p?.colors?.[0] || '');
  const [status, set] = useState<'button' | 'adding' | 'added'>('button');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ref = useDialogFocus(!!p && !!q && status !== 'added', onClose);
  if (!p || !q) return null;
  const values = { name: p.name, category: p.categoryLabel || p.category };
  const image = p.images?.find((src) => !failed.has(src)) || q.fallbackImage;
  const category = tokens(q.category, values),
    title = tokens(q.title, values);
  const sold = p.stock <= 0;
  const canBuy = !!(
    o &&
    a?.button &&
    (!p.sizes.length || p.sizes.includes(size)) &&
    (!p.colors?.length || p.colors.includes(color))
  );
  const add = () => {
    if (sold || status !== 'button' || !canBuy) return;
    set('adding');
    timer.current = setTimeout(() => {
      addToCart(p, size, color, 1);
      set('added');
      timer.current = setTimeout(onClose, 700);
    }, 300);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" inert={status === 'added'}>
      <div
        onClick={onClose}
        aria-hidden
        className="absolute inset-0 bg-ink/60 backdrop-blur-sm animate-fade-in"
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={q.label || p.name}
        tabIndex={-1}
        className="quick-add-panel relative w-full max-w-2xl bg-surface border border-zinc-200 rounded-2xl shadow-2xl z-10 animate-slide-up"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 grid place-items-center rounded-full z-10"
          aria-label={q.close || 'Close'}
        >
          <StoreIcon name="close" />
        </button>
        <div className="cms-columns">
          {image && (
            <div className="relative aspect-square">
              <Media src={image} alt={tokens(q.alt, values)} fill sizes="340px" className="object-cover" />
              {sold && q.preview && <span className="product-badge">{q.preview}</span>}
            </div>
          )}
          <div className="p-6 pt-16 space-y-4">
            {category && <span className="eyebrow">{category}</span>}
            {title && <h2 className="text-xl font-bold">{title}</h2>}
            {f.price && <strong>{formatCurrency(p.price, p.currency || 'LKR', true)}</strong>}
            {o && (
              <>
                <Options label={o.size} name="Size" values={p.sizes} selected={size} choose={setSize} />
                <Options
                  label={o.color}
                  name="Color"
                  values={p.colors || []}
                  selected={color}
                  choose={setColor}
                />
              </>
            )}
            {canBuy && (sold ? a.soldOut : a[status]) && (
              <button
                className="button-primary w-full"
                disabled={sold || status !== 'button'}
                onClick={add}
              >
                {sold ? a.soldOut : a[status]}
              </button>
            )}
            {q.details && (
              <Link className="text-link" href={'/product/' + (p.slug || p.id)} onClick={onClose}>
                {q.details}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export function Options({
  name,
  label,
  values,
  selected,
  choose,
}: {
  name: string;
  label?: string;
  values: string[];
  selected: string;
  choose: (s: string) => void;
}) {
  return values.length ? (
    <fieldset className="flex flex-wrap gap-2">
      <legend className={label ? 'mb-2 font-semibold' : 'sr-only'}>{label || name}</legend>
      {values.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === selected}
          className="border border-zinc-300 px-3 py-2"
          onClick={() => choose(v)}
        >
          {v}
        </button>
      ))}
    </fieldset>
  ) : null;
}
