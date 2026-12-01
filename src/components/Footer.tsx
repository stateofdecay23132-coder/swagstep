import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { IconArrowUpRight, IconInstagram, IconTikTok } from "./icons";

export function Footer() {
  const { m, lang } = useLang();

  const columns = [
    {
      title: m.footer.shop,
      links: [
        { label: m.footer.allSneakers, to: "/shop" },
        { label: m.footer.newArrivals, to: "/shop?sort=newest" },
        { label: m.footer.limited, to: "/shop?category=ltd" },
        { label: m.nav.wishlist, to: "/wishlist" },
      ],
    },
    {
      title: m.footer.company,
      links: [
        { label: m.footer.ourStory, to: "/about" },
        { label: m.footer.studio, to: "/about" },
        { label: m.footer.contact, to: "/contact" },
      ],
    },
    {
      title: m.footer.support,
      links: [
        { label: m.footer.shippingInfo, to: "/shipping" },
        { label: m.footer.returns, to: "/returns" },
        { label: m.footer.sizeGuide, to: "/size-guide" },
        { label: lang === "ru" ? "Вопросы и ответы (FAQ)" : "FAQ", to: "/faq" },
      ],
    },
  ];

  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="shell py-14">
        <div className="grid gap-10 border-b border-paper/15 pb-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.045em]">
              Swag
              <br />
              step
            </p>
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-paper/60">{m.footer.tagline}</p>
            <div className="mt-6 flex gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-paper/25 transition-colors hover:border-lime hover:text-lime"
              >
                <IconInstagram size={16} />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-paper/25 transition-colors hover:border-lime hover:text-lime"
              >
                <IconTikTok size={16} />
              </a>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="eyebrow mb-4 text-paper/40">{column.title}</p>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="link-underline text-[13px] text-paper/75 transition-colors hover:text-paper"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 pt-6 text-[11px] text-paper/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} SWAGSTEP. {m.footer.rights}
          </p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="hover:text-paper">
              {m.footer.legal}
            </Link>
            <Link to="/terms" className="hover:text-paper">
              {m.footer.terms}
            </Link>
            <a
              href="https://vercel.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 hover:text-paper"
            >
              Vercel <IconArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
