import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart, FREE_SHIPPING_FROM } from "../store/cart";
import { useLang } from "../i18n";
import { useUI } from "../store/ui";
import { Label, Reveal } from "../components/ui";
import { ProductCard } from "../components/ProductCard";
import { products } from "../data/products";
import { IconArrowRight, IconMinus, IconPlus, IconTrash } from "../components/icons";

export function Cart() {
  const { detailed, subtotal, discount, shipping, total, promo, setQty, remove, applyPromo, clearPromo } = useCart();
  const { m, p, fmt } = useLang();
  const { toast } = useUI();
  const [code, setCode] = useState("");
  const [promoError, setPromoError] = useState(false);

  const crossSell = products.filter((product) => product.category === "life").slice(0, 4);
  const left = Math.max(0, FREE_SHIPPING_FROM - subtotal);

  const submitPromo = (event: React.FormEvent) => {
    event.preventDefault();
    const ok = applyPromo(code);
    setPromoError(!ok);
    if (ok) {
      toast(m.toast.promo);
      setCode("");
    }
  };

  return (
    <div className="shell pb-20 pt-8 md:pt-12">
      <Reveal>
        <Label>{m.nav.cart}</Label>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
          {m.cart.title}
        </h1>
      </Reveal>

      {detailed.length === 0 ? (
        <div className="mt-10 border border-ink-line px-6 py-20 text-center">
          <p className="font-display text-2xl uppercase">{m.cart.empty}</p>
          <p className="mx-auto mt-2 max-w-xs text-sm text-ink-soft">{m.cart.emptyCopy}</p>
          <Link to="/shop" className="btn btn-primary mt-6">
            {m.cart.continue}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_0.9fr]">
          <div>
            <div className="border-t border-ink-line">
              {detailed.map(({ line, product }) => (
                <div key={line.id} className="flex gap-4 border-b border-ink-line py-5">
                  <Link to={`/product/${product.slug}`} className="w-24 shrink-0 sm:w-28">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="aspect-[4/5] w-full object-cover"
                      loading="lazy"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="eyebrow text-[10px] text-ink-soft">{product.line}</p>
                        <Link
                          to={`/product/${product.slug}`}
                          className="block truncate font-display text-[15px] font-semibold uppercase"
                        >
                          {product.name}
                        </Link>
                        <p className="mono mt-1 text-[11px] text-ink-soft">
                          US {line.size} · {p(product.colors.find((color) => color.name.en === line.color)?.name ?? product.colors[0].name)}
                        </p>
                      </div>
                      <p className="mono shrink-0 text-[13px]">{fmt(product.price * line.qty)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-ink-line">
                        <button
                          type="button"
                          onClick={() => setQty(line.id, line.qty - 1)}
                          aria-label="−"
                          className="flex h-8 w-8 items-center justify-center hover:bg-ink hover:text-paper"
                        >
                          <IconMinus size={12} />
                        </button>
                        <span className="mono w-8 text-center text-[12px]">{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(line.id, line.qty + 1)}
                          aria-label="+"
                          className="flex h-8 w-8 items-center justify-center hover:bg-ink hover:text-paper"
                        >
                          <IconPlus size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.id)}
                        className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-ink-soft hover:text-ink"
                      >
                        <IconTrash size={14} /> {m.cart.remove}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <Link to="/shop" className="text-[11px] uppercase tracking-[0.12em] text-ink-soft hover:text-ink">
                ← {m.cart.continue}
              </Link>
              {left > 0 ? (
                <p className="text-[11.5px] text-ink-soft">{m.cart.freeShipLeft(fmt(left))}</p>
              ) : (
                <p className="flex items-center gap-2 text-[11.5px] text-ink-soft">
                  <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" /> {m.cart.freeShipWon}
                </p>
              )}
            </div>
          </div>

          <aside className="h-fit border border-ink-line p-5 lg:sticky lg:top-28">
            <h2 className="eyebrow text-ink-soft">{m.checkout.summary}</h2>

            <form onSubmit={submitPromo} className="mt-4">
              <label htmlFor="promo" className="field-label">
                {m.cart.promo}
              </label>
              <div className="flex gap-2 border-b border-ink-line">
                <input
                  id="promo"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setPromoError(false);
                  }}
                  placeholder={m.cart.promoPlaceholder}
                  className="w-full bg-transparent py-2 text-[13px] uppercase tracking-[0.08em] outline-none placeholder:text-ink/30"
                />
                <button type="submit" className="text-[11px] font-semibold uppercase tracking-[0.12em] hover:text-ink/60">
                  {m.cart.apply}
                </button>
              </div>
              {promoError && <p className="mt-1.5 text-[11px] text-clay">{m.cart.promoInvalid}</p>}
              {promo && !promoError && (
                <p className="mt-1.5 flex items-center justify-between text-[11px] text-ink-soft">
                  {m.cart.promoSaved}
                  <button type="button" onClick={clearPromo} className="underline underline-offset-2">
                    {m.cart.remove}
                  </button>
                </p>
              )}
            </form>

            <dl className="mt-5 space-y-2 border-t border-ink-line pt-4 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-ink-soft">{m.cart.subtotal}</dt>
                <dd className="mono">{fmt(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">{m.cart.discount}</dt>
                  <dd className="mono">−{fmt(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-soft">{m.cart.shipping}</dt>
                <dd className="mono">{shipping === 0 ? m.cart.free : fmt(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-ink-line pt-3 text-[15px] font-semibold">
                <dt>{m.cart.total}</dt>
                <dd className="mono">{fmt(total)}</dd>
              </div>
            </dl>

            <Link to="/checkout" className="btn btn-primary mt-5 w-full">
              {m.cart.checkout}
              <IconArrowRight size={16} />
            </Link>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">{m.cart.shippingNote}</p>
          </aside>
        </div>
      )}

      <section className="mt-20">
        <h2 className="border-b border-ink-line pb-4 font-display text-xl font-bold uppercase tracking-[-0.02em]">
          {m.product.related}
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {crossSell.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
