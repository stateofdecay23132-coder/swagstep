import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { products } from "../data/products";
import { useLang } from "../i18n";
import { useUI } from "../store/ui";
import { Overlay } from "./ui";
import { IconArrowRight, IconClose, IconSearch } from "./icons";

export function SearchModal() {
  const { searchOpen, closeSearch } = useUI();
  const { m, p, fmt } = useLang();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      setQuery("");
      const timer = window.setTimeout(() => inputRef.current?.focus(), 200);
      return () => window.clearTimeout(timer);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter((product) =>
        [product.name, product.line, p(product.desc), ...product.colors.map((c) => p(c.name))]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 6);
  }, [query, p]);

  const go = (slug: string) => {
    closeSearch();
    navigate(`/product/${slug}`);
  };

  return (
    <Overlay open={searchOpen} onClose={closeSearch} label={m.search.open} side="center">
      <div className="flex max-h-[80vh] flex-col">
        <div className="flex items-center gap-3 border-b border-ink-line px-5 py-4">
          <IconSearch size={20} className="text-ink-soft" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && results[0]) go(results[0].slug);
            }}
            placeholder={m.search.placeholder}
            aria-label={m.search.placeholder}
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-ink/35"
          />
          <button type="button" onClick={closeSearch} aria-label={m.misc.close} className="p-1 text-ink-soft hover:text-ink">
            <IconClose size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          <p className="eyebrow mb-3 text-ink-soft">{query ? m.search.quick : m.home.featuredEyebrow}</p>
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-soft">{m.search.empty}</p>
          ) : (
            <ul className="divide-y divide-ink-line">
              {results.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => go(product.slug)}
                    className="group flex w-full items-center gap-4 py-3 text-left"
                  >
                    <img
                      src={product.images[0]}
                      alt=""
                      className="h-14 w-14 shrink-0 object-cover"
                      loading="lazy"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[14px] font-semibold uppercase">
                        {product.name}
                      </span>
                      <span className="block text-[11px] text-ink-soft">
                        {product.line} · {p(product.colors[0].name)}
                      </span>
                    </span>
                    <span className="mono text-[12px]">{fmt(product.price)}</span>
                    <IconArrowRight size={16} className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex flex-wrap gap-2 border-t border-ink-line pt-4">
            {[
              { to: "/shop", label: m.nav.shop },
              { to: "/shop?sort=newest", label: m.nav.drops },
              { to: "/shop?category=ltd", label: m.footer.limited },
              { to: "/about", label: m.nav.about },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeSearch}
                className="rounded-full border border-ink-line px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] hover:border-ink"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Overlay>
  );
}
