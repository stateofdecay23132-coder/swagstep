import { Link } from "react-router-dom";
import { useWishlist } from "../store/wishlist";
import { useLang } from "../i18n";
import { Label, Reveal } from "../components/ui";
import { ProductCard } from "../components/ProductCard";

export function Wishlist() {
  const { items } = useWishlist();
  const { m } = useLang();

  return (
    <div className="shell pb-20 pt-8 md:pt-12">
      <Reveal>
        <Label>{m.nav.wishlist}</Label>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-ink-line pb-6">
          <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {m.wishlist.title}
          </h1>
          <p className="mono text-[12px] text-ink-soft">{items.length}</p>
        </div>
      </Reveal>

      {items.length === 0 ? (
        <div className="mt-10 border border-ink-line px-6 py-20 text-center">
          <p className="font-display text-2xl uppercase">{m.wishlist.empty}</p>
          <p className="mx-auto mt-2 max-w-xs text-sm text-ink-soft">{m.wishlist.emptyCopy}</p>
          <Link to="/shop" className="btn btn-primary mt-6">
            {m.home.viewAll}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {items.map((product, index) => (
            <Reveal key={product.id} delay={index * 50}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
