'use client';
import { useCopy, Intro, tokens, linked } from '../components/Content';
import { BagItems } from '../components/BagItems';
import { useTotals, Notice } from '../components/OrderForm';
import { MoneyRows, hasMoneyRows } from '../components/Fields';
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
  const notice = settings.ordersEnabled ? f.checkout : f.registry;
  const showDetails = !!(progress || v?.threshold || f.items);
  const showSummary = hasMoneyRows(f.summary) || notice?.title || notice?.description || linked(notice);
  return (
    <div className="cms-page cms-stack max-w-6xl">
      <Intro v={f.intro} />
      {!count ? (
        <Notice v={f.empty} />
      ) : (
        (showDetails || showSummary) && (
          <div className="cms-columns">
            {showDetails && (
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
            )}
            {showSummary && (
              <div className="cms-panel">
                <MoneyRows v={f.summary} {...totals} />
                <Notice v={notice} />
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
