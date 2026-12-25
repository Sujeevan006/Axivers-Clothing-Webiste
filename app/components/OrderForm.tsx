'use client';
import { useState, useEffect, type FormEvent } from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import {
  DEFAULT_STORE_SETTINGS,
  getStoreSettings,
  subscribeToStoreSettings,
  calculateDeliveryFee,
} from '@/services/settingsService';
import type { PaymentMethod } from '@/types/order';
import type { Fields } from '@/lib/storefront/content';
import { formatCurrency } from '@/lib/utils/formatters';
import { Input, MoneyRows, hasMoneyRows } from './Fields';
import { useCopy, Media, Action, tokens, linked } from './Content';

export function useTotals() {
  const { cartItems } = useCart();
  const [settings, set] = useState(DEFAULT_STORE_SETTINGS);
  useEffect(() => {
    getStoreSettings().then((s) => {
      if (s) set(s);
    });
    return subscribeToStoreSettings((s) => {
      if (s) set(s);
    });
  }, []);
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = calculateDeliveryFee(subtotal, settings);
  return {
    settings,
    subtotal,
    delivery,
    total: subtotal + delivery,
    count: cartItems.reduce((n, i) => n + i.quantity, 0),
  };
}
const methods = [
  ['cash', 'cash_on_delivery'],
  ['bank', 'bank_transfer'],
  ['card', 'payhere'],
] as const;
export const canCheckout = (f: Record<string, Fields>) =>
  !!(f.shipping && f.payment && methods.some(([key]) => f.payment[key]) && f.submit?.button);
const money = (n: number) => formatCurrency(n, 'LKR', true);
export type Receipt = { number: string; phone: string; name: string; method: PaymentMethod; total: number };
export function OrderForm({
  totals,
  done,
  back,
}: {
  totals: ReturnType<typeof useTotals>;
  done: (r: Receipt) => void;
  back?: () => void;
}) {
  const { cartItems, clearCart } = useCart();
  const { f, failed } = useCopy(back ? 'drawer' : 'checkout');
  const { shipping: v, payment, notes, items, submit, errors } = f;
  const [name, setName] = useState(''),
    [phone, setPhone] = useState(''),
    [email, setEmail] = useState(''),
    [address, setAddress] = useState(''),
    [city, setCity] = useState('Colombo'),
    [postal, setPostal] = useState(''),
    [note, setNote] = useState('');
  const [method, select] = useState<PaymentMethod>('cash_on_delivery');
  const [busy, setBusy] = useState(false),
    [error, report] = useState('');
  const choices = methods.filter(([key]) => payment?.[key]);
  const allowed = canCheckout(f) && choices.some(([, id]) => id === method);
  const amount = money(totals.total);
  async function place(e: FormEvent) {
    e.preventDefault();
    if (busy || !allowed) return;
    if (!totals.settings.ordersEnabled) return report(errors?.paused || 'Ordering is paused.');
    if (!cartItems.length) return report(errors?.empty || 'Your bag is empty.');
    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim())
      return report(errors?.missing || 'Complete all required fields.');
    report('');
    setBusy(true);
    try {
      const { processCheckout } = await import('@/app/actions/checkout');
      const result = await processCheckout({
        cartItems: cartItems.map((item) => ({
          productId: item.id,
          name: item.name,
          image: item.image || item.images?.[0] || '',
          size: item.selectedSize || item.size || 'M',
          color: item.selectedColor || item.color || '',
          quantity: item.quantity,
          price: item.price,
        })),
        customerData: {
          name,
          phone,
          email: v.email || v.emailPlaceholder ? email : '',
          address,
          city,
          postalCode: v.postalCode || v.postalCodePlaceholder ? postal : '',
        },
        paymentMethod: method,
        customerNotes: notes?.title || notes?.placeholder ? note : '',
      });
      if (result.success && result.orderNumber) {
        done({ number: result.orderNumber, name, phone, method, total: totals.total });
        clearCart();
        return;
      }
      report(
        errors?.failure && result.error
          ? errors.failure + ' ' + result.error
          : result.error || errors?.failure || 'Order could not be completed.',
      );
    } catch {
      report(errors?.retry || 'Order failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  const hasDetails = v || choices.length > 0 || notes?.title || notes?.placeholder;
  const hasSummary =
    (!back && (items || hasMoneyRows(f.summary))) ||
    submit?.total ||
    error ||
    canCheckout(f) ||
    (back && submit?.back);
  if (!hasDetails && !hasSummary) return null;
  const submitCopy = tokens((busy && submit?.processing) || submit?.button, { amount });
  return (
    <form className={back ? 'p-6 space-y-5 overflow-y-auto' : 'cms-columns'} onSubmit={place}>
      {hasDetails && (
        <div className={back ? 'space-y-4' : 'cms-panel'}>
          {v && (
            <>
              {v.title && <h2>{v.title}</h2>}
              <Input v={v} k="name" value={name} set={setName} required autoComplete="name" />
              <Input v={v} k="phone" value={phone} set={setPhone} type="tel" required autoComplete="tel" />
              {(v.email || v.emailPlaceholder) && (
                <Input v={v} k="email" value={email} set={setEmail} type="email" autoComplete="email" />
              )}
              <Input
                v={v}
                k="address"
                value={address}
                set={setAddress}
                type="textarea"
                required
                autoComplete="street-address"
              />
              <div className="flex gap-3 flex-wrap">
                <Input v={v} k="city" value={city} set={setCity} required autoComplete="address-level2" />
                {(v.postalCode || v.postalCodePlaceholder) && (
                  <Input v={v} k="postalCode" value={postal} set={setPostal} autoComplete="postal-code" />
                )}
              </div>
            </>
          )}
          {!!choices.length && (
            <fieldset>
              <legend className={payment.title ? 'font-semibold mb-2' : 'sr-only'}>
                {payment.title || 'Payment method'}
              </legend>
              <div className="flex flex-wrap gap-2">
                {choices.map(([key, id]) => (
                  <label
                    key={id}
                    className={
                      'cursor-pointer border rounded-lg p-3 flex-1 text-sm has-[:focus-visible]:outline-2 ' +
                      (method === id ? 'bg-ink text-paper' : 'border-zinc-300')
                    }
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="paymentMethod"
                      required
                      checked={method === id}
                      onChange={() => select(id)}
                    />
                    <strong>{payment[key]}</strong>
                    {payment[key + 'Description'] && (
                      <span className="block opacity-75">{payment[key + 'Description']}</span>
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {method === 'bank_transfer' && payment?.bank && f.bank && <Bank v={f.bank} bank={f.bank} />}
          {notes && (notes.title || notes.placeholder) && (
            <Input
              v={{ notes: notes.title, notesPlaceholder: notes.placeholder }}
              k="notes"
              value={note}
              set={setNote}
            />
          )}
        </div>
      )}
      {hasSummary && (
        <div className={back ? 'space-y-4' : 'cms-panel'}>
          {!back &&
            items &&
            cartItems.map((i, n) => (
              <div className="flex gap-3 items-center flex-wrap" key={n}>
                <Media
                  src={[i.image, ...(i.images || []), items.fallbackImage].find(
                    (src) => src && !failed.has(src),
                  )}
                  alt={i.name}
                  width={56}
                  height={56}
                />
                <div className="flex-1">
                  <strong>{i.name}</strong>
                  <p>
                    {[
                      items.size,
                      i.selectedSize || i.size,
                      i.selectedColor || i.color,
                      items.quantity,
                      i.quantity,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  </p>
                </div>
                {money(i.price * i.quantity)}
              </div>
            ))}
          {!back && <MoneyRows v={f.summary} {...totals} />}
          {submit?.total && (
            <p className="flex justify-between gap-3">
              {submit.total}
              <strong>{amount}</strong>
            </p>
          )}
          {error && (
            <p role="alert" className="text-rose-700">
              {error}
            </p>
          )}
          {totals.settings.ordersEnabled
            ? canCheckout(f) && (
                <button
                  className="button-primary w-full"
                  type="submit"
                  disabled={busy || !allowed || !cartItems.length}
                >
                  {submitCopy}
                </button>
              )
            : submit?.registryButton &&
              submit.href && (
                <Link className="button-primary" href={submit.href}>
                  {submit.registryButton}
                </Link>
              )}
          {back && submit?.back && (
            <button type="button" className="w-full rounded-lg" onClick={back}>
              {submit.back}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
function Bank({ v, bank, receipt }: { v: Fields; bank?: Fields; receipt?: Receipt }) {
  return (
    <div className="p-4 bg-surface rounded-xl border border-zinc-200 space-y-2">
      {v.title && <h3 className="font-bold">{v.title}</h3>}
      <p>
        {bank?.bankLabel} <strong>Commercial Bank of Ceylon</strong>
      </p>
      <p>
        {bank?.accountLabel} <strong>Axivers Clothing (Pvt) Ltd</strong>
      </p>
      <p>
        {bank?.numberLabel} <strong>1000 8923 4512</strong>
      </p>
      {receipt && (
        <>
          <p>{v.branchLabel} Corporate Branch (Colombo 03)</p>
          <p>
            {v.reference} {receipt.number}
          </p>
        </>
      )}
      {v.instructions && <p>{tokens(v.instructions, { amount: receipt ? money(receipt.total) : '' })}</p>}
      <Action v={v} />
    </div>
  );
}
export function OrderActions({
  v,
  number,
  phone,
  close,
}: {
  v?: Fields;
  number: string;
  phone: string;
  close?: () => void;
}) {
  if (!v || !((v.track && number) || (v.button && (close || v.href)))) return null;
  return (
    <div className="flex gap-3 justify-center flex-wrap">
      {v.track && number && (
        <Link
          className="button-primary"
          href={'/track-order?' + new URLSearchParams({ orderNumber: number, phone })}
          onClick={close}
        >
          {v.track}
        </Link>
      )}
      {close ? (
        v.button && (
          <button className="px-4" onClick={close}>
            {v.button}
          </button>
        )
      ) : (
        <Action v={v} />
      )}
    </div>
  );
}
export function Success({ receipt: r, close }: { receipt: Receipt; close?: () => void }) {
  const { f } = useCopy(close ? 'drawer' : 'checkout'),
    { success: s, receipt, transfer } = f;
  return (
    <div className="cms-stack p-6 text-center overflow-y-auto" role="status">
      {s && (
        <>
          {s.title && <h2 className="text-2xl font-bold">{s.title}</h2>}
          {s.description && <p>{s.description}</p>}
          <p>
            {s.orderNumber} <strong>{r.number}</strong>
          </p>
        </>
      )}
      {receipt && (
        <div className="cms-panel">
          {receipt.title && <h3>{receipt.title}</h3>}
          <p>
            {receipt.customer} {r.name}
          </p>
          <p>
            {receipt.payment} {r.method}
          </p>
          <p>
            {receipt.total} {money(r.total)}
          </p>
        </div>
      )}
      {transfer && r.method === 'bank_transfer' && <Bank v={transfer} bank={f.bank} receipt={r} />}
      <OrderActions v={f.actions} number={r.number} phone={r.phone} close={close} />
    </div>
  );
}
export function Notice({ v, close }: { v?: Fields; close?: () => void }) {
  if (!v || !(v.title || v.description || linked(v))) return null;
  return (
    <section className="space-y-4 text-center mx-auto max-w-lg">
      {v.title && <h2 className="font-bold">{v.title}</h2>}
      {v.description && <p className="text-muted">{v.description}</p>}
      <Action v={v} onClick={close} className="button-primary" />
    </section>
  );
}
