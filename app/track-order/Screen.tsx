'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useCopy, tokens, Intro, Media } from '../components/Content';
import { Input, MoneyRows } from '../components/Fields';
import { useSearchParams } from 'next/navigation';
import { trackCustomerOrder, TrackOrderResponse } from '@/app/actions/orders';
import { formatCurrency } from '@/lib/utils/formatters';

const STATUS_STEPS = [
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

function TrackOrderContent() {
  const { f, failed } = useCopy(),
    { lookup: v, errors, reference: r, items: i, timeline: t, destination: d } = f;
  const searchParams = useSearchParams();
  const initialOrderNumber = searchParams.get('orderNumber') || '';
  const initialPhone = searchParams.get('phone') || '';

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [phoneOrEmail, setPhoneOrEmail] = useState(initialPhone);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [trackingData, setTrackingData] = useState<TrackOrderResponse | null>(null);

  const performLookup = React.useCallback(
    async (orderNum: string, identifier: string) => {
      if (!orderNum.trim() || !identifier.trim()) {
        setErrorMessage(errors?.missing || 'Please enter both your Order Number and Phone Number.');
        return;
      }

      setIsLoading(true);
      setErrorMessage('');
      try {
        const res = await trackCustomerOrder(orderNum, identifier);
        if (res.success && res.order) {
          setTrackingData(res);
        } else {
          setTrackingData(null);
          setErrorMessage(
            errors?.noMatch || res.error || 'No matching order found. Please check your credentials.',
          );
        }
      } catch (err: any) {
        setTrackingData(null);
        setErrorMessage(errors?.failure || err?.message || 'Failed to locate order. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [errors?.missing, errors?.noMatch, errors?.failure],
  );

  const lookupEnabled = !!v;
  useEffect(() => {
    if (lookupEnabled && initialOrderNumber && initialPhone) {
      performLookup(initialOrderNumber, initialPhone);
    }
  }, [initialOrderNumber, initialPhone, lookupEnabled, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (v?.button && !isLoading) performLookup(orderNumber, phoneOrEmail);
  };

  const o: import('@/types/order').Order | undefined = trackingData?.order,
    steps = STATUS_STEPS.filter((s) => t?.[s.key]);
  const status = o?.orderStatus?.toLowerCase(),
    current = STATUS_STEPS.findIndex((s) => s.key === status);
  const method =
    r?.[o?.paymentMethod === 'bank_transfer' ? 'bank' : o?.paymentMethod === 'payhere' ? 'card' : 'cash'];
  return (
    <div className="cms-page cms-stack max-w-4xl">
      <Intro v={f.intro} />
      {v && (
        <form onSubmit={handleSubmit} className="cms-panel flex flex-wrap gap-4 items-end">
          <Input v={v} k="order" value={orderNumber} set={setOrderNumber} required />
          <Input v={v} k="phone" value={phoneOrEmail} set={setPhoneOrEmail} required />
          {v.button && (
            <button className="button-primary" disabled={isLoading}>
              {(isLoading && v.searching) || v.button}
            </button>
          )}
        </form>
      )}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {o && (
        <div className="cms-panel">
          {r && (
            <section className="flex flex-wrap gap-4 justify-between">
              <div>
                {r.title}
                <h2>{o.orderNumber}</h2>
                {r.date && o.createdAt && (
                  <p>
                    {r.date} {new Date(o.createdAt).toLocaleString('en-LK')}
                  </p>
                )}
              </div>
              <div>
                <p>{[r.payment, o.paymentStatus, method].filter(Boolean).join(' ')}</p>
                <p>
                  {r.status} {o.orderStatus}
                </p>
              </div>
            </section>
          )}
          {t && (
            <section>
              {t.title && <h2>{t.title}</h2>}
              {status === 'cancelled'
                ? t.cancelled && <p>{t.cancelled}</p>
                : !!steps.length && (
                    <ol className="flex gap-4 flex-wrap">
                      {steps.map((s) => (
                        <li
                          key={s.key}
                          aria-current={s.key === status ? 'step' : undefined}
                          className={STATUS_STEPS.indexOf(s) <= current ? 'font-bold' : 'text-muted'}
                        >
                          {t[s.key]}
                        </li>
                      ))}
                    </ol>
                  )}
            </section>
          )}
          {i && o.items.length > 0 && (
            <section className="space-y-3">
              {i.title && <h2>{tokens(i.title, { count: o.items.length })}</h2>}
              {o.items.map((item, n) => (
                <div className="flex gap-3 items-center flex-wrap" key={n}>
                  <Media
                    src={item.image && !failed.has(item.image) ? item.image : i.fallbackImage}
                    alt={item.name}
                    width={60}
                    height={60}
                  />
                  <div className="flex-1">
                    <strong>{item.name}</strong>
                    <p>
                      {[i.size, item.size, item.color, i.quantity, item.quantity].filter(Boolean).join(' ')}
                    </p>
                  </div>
                  <div>
                    {formatCurrency(
                      item.subtotal || item.unitPrice * item.quantity,
                      o.currency || 'LKR',
                      true,
                    )}
                    {i.unit && (
                      <p>
                        {formatCurrency(item.unitPrice, o.currency || 'LKR', true)} {i.unit}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}
          <div className="cms-columns">
            {d && (
              <section>
                {d.title && <h2>{d.title}</h2>}
                <strong>{o.customer.name}</strong>
                <p>{o.customer.address}</p>
                <p>
                  {o.customer.city} {o.customer.postalCode}
                </p>
                <p>
                  {d.contact} {o.customer.phone}
                </p>
              </section>
            )}
            <MoneyRows
              v={f.summary}
              subtotal={o.subtotal}
              total={o.total}
              delivery={o.deliveryFee}
              currency={o.currency}
            />
          </div>
        </div>
      )}
    </div>
  );
}
export default function TrackOrderPage() {
  const { f } = useCopy();
  return (
    <Suspense fallback={f.lookup?.loading || null}>
      <TrackOrderContent />
    </Suspense>
  );
}
