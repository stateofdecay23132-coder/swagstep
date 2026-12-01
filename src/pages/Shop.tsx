import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { products } from "../data/products";
import { useLang } from "../i18n";
import { ProductCard } from "../components/ProductCard";
import { Reveal, Label } from "../components/ui";
import { IconClose, IconFilter } from "../components/icons";
import { cx } from "../lib/format";
import type { Category } from "../types";

type Sort = "featured" | "newest" | "priceAsc" | "priceDesc" | "rating";
const SORTS: Sort[] = ["featured", "newest", "priceAsc", "priceDesc", "rating"];
const CATEGORY_KEYS: Category[] = ["run", "court", "life", "ltd"];
const ALL_SIZES = [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13];
const MAX_PRICE = 220;

export function Shop() {
  const { m, p, fmt } = useLang();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = params.get("q") ?? "";
  const category = (params.get("category") as Category | null) ?? null;
  const size = params.get("size") ? Number(params.get("size")) : null;
  const color = params.get("color");
  const maxPrice = Number(params.get("max") ?? MAX_PRICE);
  const sort = (params.get("sort") as Sort | null) ?? "featured";

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  const colors = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) {
      for (const tone of product.colors) {
        if (!map.has(tone.name.en)) map.set(tone.name.en, tone.hex);
      }
    }
    return [...map.entries()];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((product) => {
      if (category && product.category !== category) return false;
      if (size && (!product.sizes.includes(size) || product.soldOut.includes(size))) return false;
      if (color && !product.colors.some((tone) => tone.name.en === color)) return false;
      if (product.price > maxPrice) return false;
      if (q) {
        const haystack = [product.name, product.line, p(product.desc), ...product.colors.map((c) => p(c.name))]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case "newest":
        sorted.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
        break;
      case "priceAsc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "priceDesc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)));
    }
    return sorted;
  }, [category, color, maxPrice, p, query, size, sort]);

  const activeCount =
    Number(Boolean(category)) + Number(Boolean(size)) + Number(Boolean(color)) + Number(maxPrice < MAX_PRICE);

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <p className="eyebrow mb-3 text-ink-soft">{m.shop.category}</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => update("category", null)}
            className={cx(
              "rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.08em] transition-colors",
              !category ? "border-ink bg-ink text-paper" : "border-ink-line hover:border-ink",
            )}
          >
            {m.shop.all}
          </button>
          {CATEGORY_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => update("category", category === key ? null : key)}
              className={cx(
                "rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.08em] transition-colors",
                category === key ? "border-ink bg-ink text-paper" : "border-ink-line hover:border-ink",
              )}
            >
              {m.home.categoryNames[key]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="eyebrow mb-3 text-ink-soft">{m.shop.size}</p>
        <div className="grid grid-cols-6 gap-1">
          {ALL_SIZES.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => update("size", size === value ? null : String(value))}
              className={cx(
                "border py-1.5 text-[11px] transition-colors",
                size === value ? "border-ink bg-ink text-paper" : "border-ink-line hover:border-ink",
              )}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="eyebrow mb-3 text-ink-soft">{m.shop.color}</p>
        <div className="flex flex-wrap gap-2">
          {colors.map(([name, hex]) => (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              onClick={() => update("color", color === name ? null : name)}
              className={cx(
                "h-7 w-7 rounded-full border-2 transition-all",
                color === name ? "border-ink p-0.5" : "border-transparent hover:border-ink/30",
              )}
            >
              <span className="block h-full w-full rounded-full border border-ink/15" style={{ backgroundColor: hex }} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="eyebrow text-ink-soft">{m.shop.priceRange}</p>
          <span className="mono text-[11px]">{fmt(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={100}
          max={MAX_PRICE}
          step={5}
          value={maxPrice}
          onChange={(event) => update("max", event.target.value)}
          className="w-full accent-ink"
          aria-label={m.shop.price}
        />
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-ink-soft underline decoration-ink/30 underline-offset-4 hover:text-ink"
        >
          <IconClose size={12} /> {m.shop.clear}
        </button>
      )}
    </div>
  );

  return (
    <div className="shell pb-20 pt-8 md:pt-12">
      <Reveal>
        <Label>{m.shop.title}</Label>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-ink-line pb-6">
          <div>
            <h1 className="font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
              {m.shop.title}
            </h1>
            <p className="mt-3 max-w-md text-sm text-ink-soft">{m.shop.subtitle}</p>
          </div>
          <p className="mono text-[12px] text-ink-soft">{m.shop.results(filtered.length)}</p>
        </div>
      </Reveal>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 border border-ink-line px-3">
          <span className="text-ink-soft">⌕</span>
          <input
            value={query}
            onChange={(event) => update("q", event.target.value)}
            placeholder={m.shop.searchPlaceholder}
            aria-label={m.shop.searchPlaceholder}
            className="w-full bg-transparent py-2.5 text-[13px] outline-none placeholder:text-ink/35"
          />
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((prev) => !prev)}
          className="flex items-center gap-2 border border-ink-line px-3 py-2.5 text-[11px] uppercase tracking-[0.12em] lg:hidden"
        >
          <IconFilter size={15} /> {m.shop.filters}
          {activeCount > 0 && <span className="mono text-[10px]">({activeCount})</span>}
        </button>

        <label className="relative flex items-center gap-2 border border-ink-line px-3 py-2.5 text-[11px] uppercase tracking-[0.12em]">
          <span className="text-ink-soft">{m.shop.sort}</span>
          <select
            value={sort}
            onChange={(event) => update("sort", event.target.value)}
            className="cursor-pointer appearance-none bg-transparent pr-4 text-[11px] uppercase tracking-[0.12em] outline-none"
          >
            {SORTS.map((value) => (
              <option key={value} value={value}>
                {m.shop.sortOptions[value]}
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute right-2 text-ink-soft">
            ▾
          </span>
        </label>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-32">{filterPanel}</div>
        </aside>

        {filtersOpen && (
          <div className="border border-ink-line p-4 lg:hidden">
            {filterPanel}
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="btn btn-primary mt-5 w-full"
            >
              {m.shop.apply}
            </button>
          </div>
        )}

        <div>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-dashed border-ink-line py-24 text-center">
              <p className="font-display text-2xl uppercase">{m.shop.empty}</p>
              <p className="mt-2 max-w-xs text-sm text-ink-soft">{m.shop.emptyCopy}</p>
              <button type="button" onClick={clearAll} className="btn btn-ghost mt-6">
                {m.shop.reset}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 xl:grid-cols-3">
              {filtered.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index, 6) * 50}>
                  <ProductCard product={product} priority={index < 3} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
