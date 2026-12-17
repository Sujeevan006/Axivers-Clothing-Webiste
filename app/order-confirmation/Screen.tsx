'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCopy, Intro } from '../components/Content';
import { OrderActions } from '../components/OrderForm';
function Confirmation() {
  const { f } = useCopy(),
    params = useSearchParams(),
    number = params.get('orderNumber') || '',
    phone = params.get('phone') || '';
  const r = f.reference;
  return (
    <div className="cms-page cms-stack max-w-2xl text-center">
      <Intro v={f.intro} />
      {r && (
        <div className="cms-panel">
          {r.title && <h2>{r.title}</h2>}
          {number && <strong>{number}</strong>}
          {r.description && <p>{r.description}</p>}
        </div>
      )}
      <OrderActions v={f.actions} number={number} phone={phone} />
    </div>
  );
}
export default function Page() {
  const { f } = useCopy();
  return (
    <Suspense fallback={f.loading?.label || null}>
      <Confirmation />
    </Suspense>
  );
}
