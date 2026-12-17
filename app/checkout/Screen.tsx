'use client';
import { useState } from 'react';
import { useCopy, Intro } from '../components/Content';
import { OrderForm, Success, Notice, useTotals, type Receipt } from '../components/OrderForm';
export default function Checkout() {
  const { f } = useCopy(),
    totals = useTotals();
  const [receipt, done] = useState<Receipt>();
  return (
    <div className="cms-page cms-stack max-w-6xl">
      {receipt ? (
        <Success receipt={receipt} />
      ) : (
        <>
          <Intro v={f.intro} />
          {!totals.settings.ordersEnabled ? (
            <Notice v={f.paused} />
          ) : !totals.count ? (
            <Notice v={f.empty} />
          ) : (
            <OrderForm totals={totals} done={done} />
          )}
        </>
      )}
    </div>
  );
}
