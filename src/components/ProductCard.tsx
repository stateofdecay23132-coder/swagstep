import { useState } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../types";
import { useLang } from "../i18n";
import { useCart } from "../store/cart";
import { useUI } from "../store/ui";
import { useWishlist } from "../store/wishlist";
import { cx } from "../lib/format";
import { IconHeart, IconPlus } from "./icons";

const badgeTone: Record<string, string> = {
  new: "bg-lime text-ink",
  drop: "bg-ink text-paper",
  restock: "bg-paper text-ink border border-ink",
};

const badgeLabel: Record<string, { en: string; ru: string }> = {
  new: { en: "New", ru: "Новинка" },
  drop: { en: "Drop", ru: "Дроп" },
  restock: { en: "Restock", ru: "Ресток" },
};

export function ProductCard({
  product,
  priority = false,
  compact = false,
}: {
  product: Product;
  priority?: boolean;
  compact?: boolean;
}) {
  const { m, p, fmt } = useLang();
  const { add } = useCart();
  const { toast, openCart } = useUI();
  const wishlist = useWishlist();
  const [quick, setQuick] = useState(false);
  const [hover, setHover] = useState(false);

  const saved = wishlist.has(product.id);
  const available = product.sizes.filter((size) => !product.soldOut.includes(size));
  const secondary = product.images[1];

  const handleAdd = (size: number) => {
    add(product, size, product.colors[0].name.en);
    toast(m.toast.added);
    setQuick(false);
    openCart();
  };

  return (
    <article className="group relative flex flex-col">
      <div
        className="relative overflow-hidden"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <Link
          to={`/product/${product.slug}`}
          className="block focus-visible:outline-offset-4"
          aria-label={`${product.name} — ${fmt(product.price)}`}
        >
          <div className={cx("card-img relative", compact ? "aspect-square" : "aspect-[4/5]")}>
            <img
              src={product.images[0]}
              alt={`${product.name} — ${p(product.colors[0].name)}`}
              loading={priority ? "eager" : "lazy"}
              className={cx("absolute inset-0", hover && secondary && "opacity-0")}
            />
            {secondary && (
              <img
                src={secondary}
                alt=""
                aria-hidden
                loading="lazy"
                className={cx(
                  "absolute inset-0 transition-opacity duration-500",
                  hover ? "opacity-100" : "opacity-0",
                )}
              />
            )}
          </div>
        </Link>

        {product.badge && (
          <span
            className={cx(
              "pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
              badgeTone[product.badge],
            )}
          >
            {p(badgeLabel[product.badge])}
          </span>
        )}

        <button
          type="button"
          onClick={() => {
            const added = wishlist.toggle(product.id);
            toast(added ? m.toast.saved : m.toast.unsaved);
          }}
          aria-label={saved ? m.wishlist.remove : m.nav.wishlist}
          aria-pressed={saved}
          className={cx(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300",
            saved
              ? "border-ink bg-ink text-paper"
              : "border-ink/15 bg-paper/85 text-ink opacity-0 backdrop-blur-sm group-hover:opacity-100 focus-visible:opacity-100 hover:border-ink",
          )}
        >
          <IconHeart size={16} filled={saved} />
        </button>

        <div
          className={cx(
            "absolute inset-x-2 bottom-2 transition-all duration-300",
            quick ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
          )}
        >
          {quick ? (
            <div className="bg-paper/95 p-2 backdrop-blur">
              <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="eyebrow text-ink-soft">{m.product.selectSize}</span>
                <button
                  type="button"
                  onClick={() => setQuick(false)}
                  className="text-[10px] uppercase tracking-[0.14em] text-ink-soft hover:text-ink"
                >
                  {m.misc.close}
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {available.slice(0, 7).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleAdd(size)}
                    className="min-w-9 border border-ink/20 px-2 py-1.5 text-[11px] font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    {size}
                  </button>
                ))}
                <Link
                  to={`/product/${product.slug}`}
                  className="ml-auto flex items-center px-2 text-[10px] uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
                >
                  {m.product.details}
                </Link>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setQuick(true)}
              className="flex w-full items-center justify-between bg-ink/95 px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-paper backdrop-blur transition-colors hover:bg-lime hover:text-ink"
            >
              {m.product.addToCart}
              <IconPlus size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-[10px] text-ink-soft">{product.line}</p>
          <h3 className="mt-0.5 truncate font-display text-[15px] font-semibold uppercase tracking-[-0.01em]">
            <Link to={`/product/${product.slug}`} className="link-underline">
              {product.name}
            </Link>
          </h3>
          <div className="mt-1.5 flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color.hex}
                title={p(color.name)}
                className="h-2.5 w-2.5 rounded-full border border-ink/15"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="mono text-[13px]">{fmt(product.price)}</p>
          {product.compareAt && (
            <p className="mono text-[11px] text-ink-soft line-through">{fmt(product.compareAt)}</p>
          )}
        </div>
      </div>
    </article>
  );
}
