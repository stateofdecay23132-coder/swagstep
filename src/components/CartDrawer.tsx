import { Link } from "react-router-dom";
import { useCart, FREE_SHIPPING_FROM } from "../store/cart";
import { useUI } from "../store/ui";
import { useLang } from "../i18n";
import { Overlay } from "./ui";
import { IconClose, IconMinus, IconPlus, IconTrash } from "./icons";

export function CartDrawer() {
  const { cartOpen, closeCart } = useUI();
  const { detailed, subtotal, count, setQty, remove, total } = useCart();
  const { m, p, fmt } = useLang();

  const left = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100);

  return (
    <Overlay open={cartOpen} onClose={closeCart} label={m.cart.drawerTitle}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-ink-line px-5 py-4">
          <div className="flex items-baseline gap-2">
            <h2 className="eyebrow">{m.cart.drawerTitle}</h2>
            <span className="mono text-[11px] text-ink-soft">{m.cart.items(count)}</span>
          </div>
          <button type="button" onClick={closeCart} aria-label={m.misc.close} className="p-1 hover:text-ink/60">
            <IconClose size={20} />
          </button>
        </div>

        {detailed.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <p className="font-display text-2xl uppercase">{m.cart.empty}</p>
            <p className="text-sm text-ink-soft">{m.cart.emptyCopy}</p>
            <Link to="/shop" onClick={closeCart} className="btn btn-primary mt-2">
              {m.cart.continue}
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-ink-line px-5 py-3">
              <p className="text-[11px] text-ink-soft">
                {left > 0 ? m.cart.freeShipLeft(fmt(left)) : m.cart.freeShipWon}
              </p>
              <div className="mt-2 h-1 w-full bg-ink/10">
                <div
                  className="h-full bg-lime-deep transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-ink-line overflow-y-auto px-5">
              {detailed.map(({ line, product }) => (
                <li key={line.id} className="flex gap-3 py-4">
                  <Link to={`/product/${product.slug}`} onClick={closeCart} className="w-20 shrink-0">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="aspect-[4/5] w-full object-cover"
                      loading="lazy"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={closeCart}
                          className="block truncate font-display text-[13px] font-semibold uppercase"
                        >
                          {product.name}
                        </Link>
                        <p className="mono mt-0.5 text-[10.5px] text-ink-soft">
                          US {line.size} · {p(product.colors.find((c) => c.name.en === line.color)?.name ?? product.colors[0].name)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.id)}
                        aria-label={m.cart.remove}
                        className="p-0.5 text-ink-soft hover:text-ink"
                      >
                        <IconTrash size={15} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-end justify-between pt-2">
                      <div className="flex items-center border border-ink/15">
                        <button
                          type="button"
                          onClick={() => setQty(line.id, line.qty - 1)}
                          aria-label="−"
                          className="flex h-7 w-7 items-center justify-center hover:bg-ink hover:text-paper"
                        >
                          <IconMinus size={12} />
                        </button>
                        <span className="mono w-7 text-center text-[11px]">{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(line.id, line.qty + 1)}
                          aria-label="+"
                          className="flex h-7 w-7 items-center justify-center hover:bg-ink hover:text-paper"
                        >
                          <IconPlus size={12} />
                        </button>
                      </div>
                      <span className="mono text-[12px]">{fmt(product.price * line.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-ink-line px-5 py-4">
              <div className="mb-3 flex items-center justify-between text-[13px]">
                <span className="text-ink-soft">{m.cart.subtotal}</span>
                <span className="mono">{fmt(total)}</span>
              </div>
              <p className="mb-3 text-[11px] text-ink-soft">{m.cart.shippingNote}</p>
              <Link to="/checkout" onClick={closeCart} className="btn btn-primary w-full">
                {m.cart.checkout}
              </Link>
              <Link
                to="/cart"
                onClick={closeCart}
                className="mt-2 block text-center text-[11px] uppercase tracking-[0.14em] text-ink-soft hover:text-ink"
              >
                {m.cart.title}
              </Link>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}
