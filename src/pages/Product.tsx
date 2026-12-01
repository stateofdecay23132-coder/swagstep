import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { bySlug, related } from "../data/products";
import { useLang } from "../i18n";
import { useCart } from "../store/cart";
import { useUI } from "../store/ui";
import { useWishlist } from "../store/wishlist";
import { Accordion, Overlay, Reveal, Stars } from "../components/ui";
import { ProductCard } from "../components/ProductCard";
import { Sneaker3DViewer } from "../components/Sneaker3DViewer";
import { IconArrowRight, IconHeart, IconMinus, IconPlus, IconRotate, IconTruck } from "../components/icons";
import { cx } from "../lib/format";
import { NotFound } from "./NotFound";

export function Product() {
  const { slug } = useParams();
  const product = slug ? bySlug(slug) : undefined;
  const { m, p, fmt, lang } = useLang();
  const { add } = useCart();
  const { toast, openCart } = useUI();
  const wishlist = useWishlist();

  const [size, setSize] = useState<number | null>(null);
  const [colorIndex, setColorIndex] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);
  const [error, setError] = useState(false);
  const [viewMode, setViewMode] = useState<"photos" | "3d">("photos");

  useEffect(() => {
    setSize(null);
    setColorIndex(0);
    setActiveImage(0);
    setQty(1);
    setError(false);
    setViewMode("photos");
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [slug]);

  const suggestions = useMemo(() => (product ? related(product) : []), [product]);

  if (!product) return <NotFound />;

  const saved = wishlist.has(product.id);
  const gallery = product.images;

  const handleAdd = () => {
    if (!size) {
      setError(true);
      return;
    }
    add(product, size, product.colors[colorIndex].name.en, qty);
    toast(m.product.addedToast);
    openCart();
  };

  return (
    <div className="shell pb-20 pt-6">
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft" aria-label="Breadcrumb">
        <Link to="/shop" className="hover:text-ink">
          {m.product.breadcrumb}
        </Link>
        <span>/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        {/* Gallery / 3D Viewer */}
        <div>
          {/* Mode Switcher Tabs */}
          <div className="mb-3 flex items-center justify-between border-b border-ink-line pb-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setViewMode("photos")}
                className={cx(
                  "px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors",
                  viewMode === "photos" ? "bg-ink text-paper" : "bg-paper-dim text-ink-soft hover:text-ink hover:bg-ink/10",
                )}
              >
                {lang === "ru" ? "📷 Фото (2D)" : "📷 2D Photos"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={cx(
                  "flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors",
                  viewMode === "3d" ? "bg-ink text-paper" : "bg-paper-dim text-ink-soft hover:text-ink hover:bg-ink/10",
                )}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-lime animate-pulse" />
                {lang === "ru" ? "👟 3D Модель (360°)" : "👟 3D Model (360°)"}
              </button>
            </div>
            {viewMode === "3d" && (
              <span className="mono text-[10px] uppercase text-ink-soft">
                {lang === "ru" ? "Интерактивная орбита" : "Interactive Orbit"}
              </span>
            )}
          </div>

          {viewMode === "3d" ? (
            <div className="relative">
              <Sneaker3DViewer
                modelUrl="/models/sneaker_shoe.glb"
                accentColor={product.colors[colorIndex].hex}
                shoeName={product.name}
              />
              <button
                type="button"
                onClick={() => {
                  const added = wishlist.toggle(product.id);
                  toast(added ? m.toast.saved : m.toast.unsaved);
                }}
                aria-pressed={saved}
                aria-label={m.nav.wishlist}
                className={cx(
                  "absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
                  saved ? "border-ink bg-ink text-paper" : "border-ink/20 bg-paper/80 backdrop-blur hover:border-ink",
                )}
              >
                <IconHeart size={17} filled={saved} />
              </button>
            </div>
          ) : (
            <div>
              <div className="relative overflow-hidden bg-paper-dim">
                <img
                  key={gallery[activeImage]}
                  src={gallery[activeImage]}
                  alt={`${product.name} — ${p(product.colors[colorIndex].name)}`}
                  className="animate-rise aspect-[4/5] w-full object-cover sm:aspect-[5/5]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const added = wishlist.toggle(product.id);
                    toast(added ? m.toast.saved : m.toast.unsaved);
                  }}
                  aria-pressed={saved}
                  aria-label={m.nav.wishlist}
                  className={cx(
                    "absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
                    saved ? "border-ink bg-ink text-paper" : "border-ink/20 bg-paper/80 backdrop-blur hover:border-ink",
                  )}
                >
                  <IconHeart size={17} filled={saved} />
                </button>
                {product.badge === "drop" && (
                  <span className="absolute left-4 top-4 bg-ink px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-paper">
                    {m.home.categoryNames.ltd}
                  </span>
                )}
              </div>

              <div className="mt-3 flex gap-2">
                {gallery.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={cx(
                      "w-20 overflow-hidden border-2 transition-colors",
                      activeImage === index ? "border-ink" : "border-transparent opacity-70 hover:opacity-100",
                    )}
                    aria-label={`${product.name} ${index + 1}`}
                  >
                    <img src={image} alt="" className="aspect-square w-full object-cover" loading="lazy" />
                  </button>
                ))}
                {/* 3D Model Quick Switch Thumb */}
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className="flex w-20 flex-col items-center justify-center border-2 border-dashed border-ink/30 bg-paper-dim text-[10px] font-bold uppercase tracking-wider text-ink transition-colors hover:border-ink hover:bg-paper"
                  title={lang === "ru" ? "Открыть в 3D" : "Open 3D Model"}
                >
                  <span className="text-sm">👟</span>
                  <span>3D 360°</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Buy box */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-ink-soft">{product.line}</p>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.6rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4">
            <Stars rating={product.rating} count={product.reviews} />
            <span className="h-3 w-px bg-ink/20" />
            <span className="mono text-[11px] text-ink-soft">
              {m.product.sku} {product.id.toUpperCase()}-{product.colors[colorIndex].hex.replace("#", "").toUpperCase()}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="mono text-2xl">{fmt(product.price)}</span>
            {product.compareAt && (
              <>
                <span className="mono text-sm text-ink-soft line-through">{fmt(product.compareAt)}</span>
                <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]">
                  −{Math.round((1 - product.price / product.compareAt) * 100)}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">{p(product.desc)}</p>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <p className="eyebrow text-ink-soft">
                {m.product.colorway} — {p(product.colors[colorIndex].name)}
              </p>
            </div>
            <div className="flex gap-2">
              {product.colors.map((color, index) => (
                <button
                  key={color.hex}
                  type="button"
                  onClick={() => setColorIndex(index)}
                  aria-label={p(color.name)}
                  aria-pressed={colorIndex === index}
                  className={cx(
                    "h-8 w-8 rounded-full border-2 p-0.5 transition-all",
                    colorIndex === index ? "border-ink" : "border-transparent hover:border-ink/30",
                  )}
                >
                  <span
                    className="block h-full w-full rounded-full border border-ink/15"
                    style={{ backgroundColor: color.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <p className="eyebrow text-ink-soft">{m.product.selectSize} (US)</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="text-[11px] uppercase tracking-[0.1em] text-ink-soft underline decoration-ink/30 underline-offset-4 hover:text-ink"
                >
                  {m.product.sizeGuide}
                </button>
                <Link
                  to="/size-guide"
                  className="text-[10px] uppercase tracking-[0.1em] text-ink-soft/75 hover:text-ink"
                >
                  {lang === "ru" ? "Полная сетка →" : "Full chart →"}
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-7">
              {product.sizes.map((value) => {
                const out = product.soldOut.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={out}
                    onClick={() => {
                      setSize(value);
                      setError(false);
                    }}
                    className={cx(
                      "relative border py-2.5 text-[12px] transition-colors",
                      out && "cursor-not-allowed border-ink-line text-ink/25",
                      !out && size === value && "border-ink bg-ink text-paper",
                      !out && size !== value && "border-ink-line hover:border-ink",
                    )}
                  >
                    {value}
                    {out && <span className="absolute inset-x-1 top-1/2 h-px rotate-[-18deg] bg-ink/20" />}
                  </button>
                );
              })}
            </div>
            {error && !size && (
              <p className="mt-2 text-[11.5px] font-medium text-clay">{m.product.selectSize}</p>
            )}
          </div>

          <div className="mt-6 flex items-stretch gap-2">
            <div className="flex items-center border border-ink-line">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                aria-label="−"
                className="flex h-full w-9 items-center justify-center hover:bg-ink hover:text-paper"
              >
                <IconMinus size={13} />
              </button>
              <span className="mono w-8 text-center text-[12px]">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(Math.min(9, qty + 1))}
                aria-label="+"
                className="flex h-full w-9 items-center justify-center hover:bg-ink hover:text-paper"
              >
                <IconPlus size={13} />
              </button>
            </div>
            <button type="button" onClick={handleAdd} className="btn btn-primary flex-1">
              {m.product.addToCart} — {fmt(product.price * qty)}
              <IconArrowRight size={16} />
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-2 text-[12px] text-ink-soft">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
              {m.product.inStock}
            </span>
            <span className="flex items-center gap-2">
              <IconTruck size={15} /> {m.home.services[0].title} — <Link to="/shipping" className="underline hover:text-ink">{lang === "ru" ? "Условия" : "Details"}</Link>
            </span>
            <span className="flex items-center gap-2">
              <IconRotate size={15} /> {m.home.services[1].title} — <Link to="/returns" className="underline hover:text-ink">{lang === "ru" ? "Правила" : "Policy"}</Link>
            </span>
          </div>

          <div className="mt-8">
            <Accordion
              items={[
                {
                  id: "details",
                  title: m.product.details,
                  content: (
                    <div className="space-y-3">
                      <p>{p(product.story)}</p>
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1">
                        {product.specs.map((spec) => (
                          <div key={spec.key} className="flex justify-between gap-2 border-b border-ink-line py-1">
                            <dt className="text-[11px] uppercase tracking-[0.1em] text-ink-soft">
                              {m.product[spec.key]}
                            </dt>
                            <dd className="text-right text-[12px]">{p(spec.value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ),
                },
                {
                  id: "shipping",
                  title: m.product.shipping,
                  content: (
                    <div>
                      <p>{m.product.shippingCopy}</p>
                      <Link to="/shipping" className="mt-2 inline-block font-semibold underline text-ink text-xs">
                        {lang === "ru" ? "Подробнее о доставке и упаковке →" : "Read full shipping & packaging guide →"}
                      </Link>
                    </div>
                  ),
                },
                {
                  id: "care",
                  title: m.product.care,
                  content: (
                    <div>
                      <p>{m.product.careCopy}</p>
                      <Link to="/faq" className="mt-2 inline-block font-semibold underline text-ink text-xs">
                        {lang === "ru" ? "Частые вопросы по уходу (FAQ) →" : "View care FAQ →"}
                      </Link>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>

      {suggestions.length > 0 && (
        <section className="mt-20">
          <div className="flex items-end justify-between border-b border-ink-line pb-4">
            <h2 className="font-display text-[clamp(1.6rem,3.6vw,2.4rem)] font-extrabold uppercase tracking-[-0.03em]">
              {m.product.related}
            </h2>
            <Link to="/shop" className="text-[11px] uppercase tracking-[0.12em] text-ink-soft hover:text-ink">
              {m.home.viewAll}
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {suggestions.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <ProductCard product={item} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <Overlay open={guideOpen} onClose={() => setGuideOpen(false)} label={m.product.sizeGuide} side="center">
        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase">{m.product.sizeGuide}</h2>
            <button type="button" onClick={() => setGuideOpen(false)} className="text-[11px] uppercase tracking-[0.12em]">
              {m.misc.close}
            </button>
          </div>
          <p className="mt-2 text-[12.5px] text-ink-soft">{m.product.sizeTableNote}</p>
          <table className="mt-5 w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-ink text-left text-[10px] uppercase tracking-[0.12em]">
                <th className="py-2">{m.product.sizeTable.us}</th>
                <th className="py-2">{m.product.sizeTable.eu}</th>
                <th className="py-2">{m.product.sizeTable.cm}</th>
              </tr>
            </thead>
            <tbody className="mono">
              {[
                [7, 40, "25.0"],
                [8, 41, "26.0"],
                [9, 42.5, "27.0"],
                [10, 44, "28.0"],
                [11, 45, "29.0"],
                [12, 46, "30.0"],
              ].map(([us, eu, cm]) => (
                <tr key={us} className="border-b border-ink-line">
                  <td className="py-2">{us}</td>
                  <td className="py-2">{eu}</td>
                  <td className="py-2">{cm}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 text-right">
            <Link to="/size-guide" className="text-xs font-semibold underline text-ink">
              {lang === "ru" ? "Открыть полную таблицу с UK и замерами стопы →" : "Open full measurement guide →"}
            </Link>
          </div>
        </div>
      </Overlay>
    </div>
  );
}
