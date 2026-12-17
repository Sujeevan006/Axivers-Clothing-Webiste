'use client';
import { useCart } from '../context/CartContext';
import { useCopy, Media, tokens } from './Content';
import { StoreIcon } from './StoreIcon';
import { formatCurrency } from '@/lib/utils/formatters';
export function BagItems({ drawer = false }: { drawer?: boolean }) {
  const { cartItems, removeItem, updateQuantity, clearCart } = useCart();
  const {
    f: { items: v },
    failed,
  } = useCopy(drawer ? 'drawer' : 'cart');
  if (!v || !cartItems.length) return null;
  return (
    <div className="space-y-4">
      {cartItems.map((item) => {
        const size = item.selectedSize || item.size,
          color = item.selectedColor || item.color || '',
          src = [item.image, ...(item.images || []), v.fallbackImage].find((s) => s && !failed.has(s));
        const name = { name: item.name },
          remove = tokens(v.remove, name) || 'Remove ' + item.name;
        return (
          <div
            key={JSON.stringify([item.id, size, color])}
            className="flex gap-4 pb-4 border-b border-zinc-100"
          >
            {src && (
              <div className="w-20 h-20 bg-canvas overflow-hidden rounded-xl border border-zinc-200 shrink-0">
                <Media
                  src={src}
                  alt={item.name}
                  width={100}
                  height={100}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="min-w-0 flex-1 flex flex-col justify-between">
              <div className="flex justify-between items-start gap-1">
                <div className="min-w-0">
                  {v.label && <span className="text-muted text-xs">{v.label}</span>}
                  <h4 className="text-sm font-semibold truncate">{item.name}</h4>
                  <div className="flex flex-wrap gap-x-3 text-sm text-zinc-500 mt-1 font-mono">
                    {size && (
                      <span>
                        {v.size} <strong className="text-ink">{size}</strong>
                      </span>
                    )}
                    {color && (
                      <span>
                        {v.color} <strong className="text-ink">{color}</strong>
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  title={remove}
                  aria-label={remove}
                  onClick={() => removeItem(item.id, size, color)}
                  className="icon-button -mr-3 -mt-2.5 shrink-0 rounded-full text-muted transition-colors hover:text-ink active:bg-zinc-200"
                >
                  <StoreIcon name="trash" />
                </button>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-2 mt-3">
                <div className="flex items-center rounded-full border border-zinc-300">
                  <button
                    type="button"
                    className="quantity-button"
                    aria-label={tokens(v.decrease, name) || 'Decrease quantity of ' + item.name}
                    disabled={item.quantity <= 1}
                    onClick={() => updateQuantity(item.id, size, color, item.quantity - 1)}
                  >
                    <StoreIcon name="minus" width={18} height={18} />
                  </button>
                  <span className="min-w-6 text-center text-xs font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    className="quantity-button"
                    aria-label={tokens(v.increase, name) || 'Increase quantity of ' + item.name}
                    disabled={item.quantity >= (item.stock ?? 99)}
                    onClick={() => updateQuantity(item.id, size, color, item.quantity + 1)}
                  >
                    <StoreIcon name="plus" width={18} height={18} />
                  </button>
                </div>
                <strong className="text-sm font-mono">
                  {formatCurrency(item.price * item.quantity, 'LKR', true)}
                </strong>
              </div>
            </div>
          </div>
        );
      })}
      {v.clear && (
        <button onClick={clearCart} className="text-muted">
          {v.clear}
        </button>
      )}
    </div>
  );
}
