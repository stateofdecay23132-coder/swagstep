import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { useCart } from "../store/cart";
import { useUI } from "../store/ui";
import { Overlay } from "./ui";
import { IconClose, IconGlobe } from "./icons";

export function MobileMenu() {
  const { menuOpen, closeMenu } = useUI();
  const { m, lang, toggleLang } = useLang();
  const { count } = useCart();

  const links = [
    { to: "/shop", label: m.nav.shop, meta: m.shop.title },
    { to: "/shop?sort=newest", label: m.nav.drops, meta: m.home.featuredTitle },
    { to: "/shop?category=ltd", label: m.footer.limited, meta: m.home.categoryCopy.ltd },
    { to: "/about", label: m.nav.about, meta: m.about.eyebrow },
    { to: "/wishlist", label: m.nav.wishlist, meta: m.wishlist.title },
  ];

  return (
    <Overlay open={menuOpen} onClose={closeMenu} label={m.nav.menu} side="left">
      <div className="flex h-full flex-col bg-paper">
        <div className="flex items-center justify-between border-b border-ink-line px-5 py-4">
          <span className="font-display text-lg font-extrabold uppercase tracking-[-0.04em]">Swagstep</span>
          <button type="button" onClick={closeMenu} aria-label={m.misc.close} className="p-1">
            <IconClose size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-6" aria-label="Mobile">
          <ul className="divide-y divide-ink-line">
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} onClick={closeMenu} className="group flex items-baseline justify-between py-4">
                  <span className="font-display text-2xl font-semibold uppercase tracking-[-0.02em]">
                    {link.label}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">{link.meta}</span>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            to="/cart"
            onClick={closeMenu}
            className="mt-6 flex items-center justify-between border border-ink px-4 py-3 text-[11px] uppercase tracking-[0.14em]"
          >
            {m.nav.cart}
            <span className="mono">{count}</span>
          </Link>

          <button
            type="button"
            onClick={toggleLang}
            className="mt-3 flex w-full items-center justify-between border border-ink-line px-4 py-3 text-[11px] uppercase tracking-[0.14em]"
          >
            <span className="flex items-center gap-2">
              <IconGlobe size={15} /> {m.misc.language}
            </span>
            <span className="mono">{lang.toUpperCase()}</span>
          </button>
        </nav>

        <div className="border-t border-ink-line px-5 py-4 text-[11px] text-ink-soft">
          {m.footer.madeIn}
        </div>
      </div>
    </Overlay>
  );
}
