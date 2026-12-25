'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useDialogFocus } from './useDialogFocus';
import { StoreIcon } from './StoreIcon';
import { BagItems } from './BagItems';
import { MoneyRows } from './Fields';
import { OrderForm, Success, Notice, useTotals, canCheckout, type Receipt } from './OrderForm';
import { useCopy } from './Content';
export function CartDrawer() {
  const { isCartOpen, setIsCartOpen, cartItems, totalCartCount } = useCart();
  const { f } = useCopy('drawer'),
    h = f.header;
  const totals = useTotals();
  const [details, set] = useState(false),
    [receipt, done] = useState<Receipt>();
  const close = () => {
    setIsCartOpen(false);
    set(false);
    done(undefined);
  };
  const available = !!(h && f.items);
  const ref = useDialogFocus(isCartOpen && available, close);
  const eligible =
    canCheckout(f) && totals.settings.ordersEnabled && !!cartItems.length && !!f.checkout?.button;
  useEffect(() => {
    if (!eligible) set(false);
  }, [eligible]);
  if (!isCartOpen || !available) return null;
  const title = receipt ? h.success : details ? h.shipping : h.bag;
  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        onClick={close}
        aria-hidden
        className="absolute inset-0 bg-ink/60 backdrop-blur-sm transition-opacity animate-fade-in cursor-pointer"
      />
      <div className="fixed inset-y-0 right-0 max-w-full flex sm:pl-6">
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={h.label || 'Shopping bag'}
          tabIndex={-1}
          className="cart-panel w-screen max-w-md bg-surface text-ink border-l border-zinc-200 shadow-2xl flex flex-col animate-slide-left"
        >
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-surface">
            <div className="flex items-center gap-2">
              {title && <strong>{title}</strong>}
              {!receipt && !details && (
                <span className="bg-ink text-paper px-2 py-0.5 font-bold rounded-full">
                  {totalCartCount}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={h.close || 'Close'}
              className="icon-button -mr-3 shrink-0 rounded-full text-ink transition-colors active:bg-zinc-200"
            >
              <StoreIcon name="close" width={26} height={26} />
            </button>
          </div>
          {receipt ? (
            <Success receipt={receipt} close={close} />
          ) : details && eligible ? (
            <OrderForm totals={totals} done={done} back={() => set(false)} />
          ) : !cartItems.length ? (
            <div className="my-auto p-6">
              <Notice v={f.empty} close={close} />
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-6">
                <BagItems drawer />
              </div>
              <div className="p-6 border-t border-zinc-200 bg-surface space-y-4 max-h-[50dvh] overflow-auto">
                <MoneyRows v={f.summary} {...totals} />
                {!totals.settings.ordersEnabled ? (
                  <Notice v={f.paused} close={close} />
                ) : (
                  f.checkout?.button &&
                  (eligible ? (
                    <button className="button-primary w-full" onClick={() => set(true)}>
                      {f.checkout.button}
                    </button>
                  ) : (
                    <Link href="/checkout" className="button-primary w-full" onClick={close}>
                      {f.checkout.button}
                    </Link>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
