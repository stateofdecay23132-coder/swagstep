import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLang } from "../i18n";
import { useCart } from "../store/cart";
import { useUI } from "../store/ui";
import { useWishlist } from "../store/wishlist";
import { cx } from "../lib/format";
import { IconBag, IconHeart, IconMenu, IconSearch } from "./icons";

export function Header() {
  const { m, lang, toggleLang } = useLang();
  const { count } = useCart();
  const wishlist = useWishlist();
  const { openCart, openSearch, toggleMenu, menuOpen, cartOpen } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setScrolled(window.scrollY > 12);
  }, [location.pathname]);

  const links = [
    { to: "/shop", label: m.nav.shop },
    { to: "/shop?sort=newest", label: m.nav.drops },
    { to: "/shop?category=ltd", label: m.footer.limited },
    { to: "/about", label: m.nav.about },
  ];

  const hidden = cartOpen || menuOpen;

  return (
    <header className={cx("sticky top-0 z-40 transition-transform duration-300", hidden && "md:translate-y-0")}>
      <div className="marquee overflow-hidden bg-ink text-paper">
        <div className="marquee-track py-2">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
              {m.announce.map((text) => (
                <span key={text + dup} className="flex items-center whitespace-nowrap">
                  <span className="eyebrow px-6 text-[10px] font-medium text-paper/80">{text}</span>
                  <span className="h-1 w-1 rounded-full bg-lime" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div
        className={cx(
          "border-b border-ink-line bg-paper/90 backdrop-blur-md transition-shadow duration-300",
          scrolled && "shadow-[0_1px_0_0_rgba(18,17,15,0.06)]",
        )}
      >
        <div className="shell flex h-16 items-center justify-between gap-6 md:h-[72px]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMenu}
              aria-label={m.nav.menu}
              className="-ml-2 flex h-10 w-10 items-center justify-center lg:hidden"
            >
              <IconMenu size={22} />
            </button>
            <Link to="/" className="group flex items-baseline gap-1.5" aria-label="SWAGSTEP — home">
              <span className="font-display text-[20px] font-extrabold uppercase leading-none tracking-[-0.04em] md:text-[22px]">
                Swagstep
              </span>
              <span className="mono hidden text-[9px] uppercase tracking-[0.18em] text-ink-soft sm:inline">
                ®
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cx(
                    "link-underline text-[12px] font-medium uppercase tracking-[0.14em] transition-colors",
                    isActive && !link.to.includes("?") ? "text-ink" : "text-ink/70 hover:text-ink",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 md:gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              aria-label={m.search.open}
              className="flex h-10 w-10 items-center justify-center transition-colors hover:text-ink/60"
            >
              <IconSearch size={19} />
            </button>
            <Link
              to="/wishlist"
              aria-label={m.nav.wishlist}
              className="relative hidden h-10 w-10 items-center justify-center transition-colors hover:text-ink/60 sm:flex"
            >
              <IconHeart size={19} filled={wishlist.count > 0} />
              {wishlist.count > 0 && (
                <span className="absolute right-1 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[9px] font-semibold text-paper">
                  {wishlist.count}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label={`${m.nav.cart} (${count})`}
              className="relative flex h-10 w-10 items-center justify-center transition-colors hover:text-ink/60"
            >
              <IconBag size={19} />
              {count > 0 && (
                <span className="absolute right-0.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime px-1 text-[9px] font-semibold text-ink">
                  {count}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              aria-label={m.misc.language}
              className="ml-1 hidden h-9 items-center gap-1 rounded-full border border-ink-line px-3 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors hover:border-ink sm:flex"
            >
              <span className={lang === "en" ? "text-ink" : "text-ink/40"}>EN</span>
              <span className="text-ink/20">/</span>
              <span className={lang === "ru" ? "text-ink" : "text-ink/40"}>RU</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
