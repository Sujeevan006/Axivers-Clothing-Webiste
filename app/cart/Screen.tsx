'use client';
import { useCopy, Intro, tokens } from '../components/Content';
import { BagItems } from '../components/BagItems';
import { useTotals, Notice } from '../components/OrderForm';
import { MoneyRows } from '../components/Fields';
import { formatCurrency } from '@/lib/utils/formatters';
export default function Cart() {
  const { f } = useCopy(),
    v = f.progress;
  const totals = useTotals(),
    { settings, subtotal, delivery, count } = totals;
  const threshold = settings.freeShippingThreshold || 1000000;
  const remaining = Math.max(0, threshold - subtotal);
  const progress =
    delivery === 0 ? v?.success : tokens(v?.remaining, { amount: formatCurrency(remaining, 'LKR', true) });
  return (
    <div className="cms-page cms-stack max-w-6xl">
      <Intro v={f.intro} />
      {!count ? (
        <Notice v={f.empty} />
      ) : (
        <div className="cms-columns">
          <div className="space-y-6">
            {(progress || v?.threshold) && (
              <section className="cms-panel">
                {progress && <p>{progress}</p>}
                <progress
                  className="w-full"
                  max={threshold}
                  value={Math.min(subtotal, threshold)}
                  aria-label={v.threshold || 'Delivery progress'}
                />
                {v.threshold && (
                  <p>
                    {v.threshold} {formatCurrency(threshold, 'LKR', true)}
                  </p>
                )}
              </section>
            )}
            {f.items && (
              <div className="cms-panel">
                <BagItems />
              </div>
            )}
          </div>
          <div className="cms-panel">
            <MoneyRows v={f.summary} {...totals} />
            <Notice v={settings.ordersEnabled ? f.checkout : f.registry} />
          </div>
        </div>
      )}
    </div>
  );
}
