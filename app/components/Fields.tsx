'use client';
import type { Fields } from '@/lib/storefront/content';
export function Input({
  v,
  k,
  value,
  set,
  type = 'text',
  required = false,
  autoComplete,
}: {
  v: Fields;
  k: string;
  value: string;
  set: (s: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  const props = {
    required,
    autoComplete,
    value,
    placeholder: v[k + 'Placeholder'],
    'aria-label': v[k] || k,
    className:
      'block min-w-0 w-full bg-surface border border-zinc-300 rounded-xl px-4 py-3 text-sm font-normal text-ink focus:border-ink transition-colors',
  };
  return (
    <label className="block space-y-1.5 text-sm font-semibold text-zinc-600">
      {v[k] && <span>{v[k]}</span>}
      {type === 'textarea' ? (
        <textarea {...props} rows={3} onChange={(e) => set(e.target.value)} />
      ) : (
        <input {...props} type={type} onChange={(e) => set(e.target.value)} />
      )}
    </label>
  );
}
export function hasMoneyRows(v?: Fields): v is Fields {
  return !!(v?.title || v?.subtotal || v?.delivery || v?.total);
}
export function MoneyRows({
  v,
  subtotal,
  delivery,
  total,
  count,
  currency = 'LKR',
}: {
  v?: Fields;
  subtotal: number;
  delivery: number;
  total: number;
  count?: number;
  currency?: string;
}) {
  if (!hasMoneyRows(v)) return null;
  return (
    <div className="space-y-2 text-sm">
      {v.title && <h2>{v.title}</h2>}
      {[
        [tokens(v.subtotal, { count }), formatCurrency(subtotal, currency, true)],
        [v.delivery, delivery === 0 && v.free ? v.free : formatCurrency(delivery, currency, true)],
        [v.total, formatCurrency(total, currency, true)],
      ].map(([label, value], n) =>
        label ? (
          <div
            key={n}
            className={
              'flex justify-between gap-2 ' + (n === 2 ? 'font-bold border-t border-zinc-200 pt-2' : '')
            }
          >
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ) : null,
      )}
    </div>
  );
}
import { tokens } from './Content';
import { formatCurrency } from '@/lib/utils/formatters';
