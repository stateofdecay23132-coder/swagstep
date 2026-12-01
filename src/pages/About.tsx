import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { Btn, Label, Reveal } from "../components/ui";
import { IconArrowRight } from "../components/icons";

export function About() {
  const { m, lang } = useLang();

  return (
    <div className="pb-20">
      <section className="shell pt-10 md:pt-14">
        <Reveal>
          <Label>{m.about.eyebrow}</Label>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.4rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em]">
            {m.about.title}
          </h1>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-end">
          <Reveal delay={80}>
            <p className="max-w-xl text-[17px] leading-relaxed">{m.about.lead}</p>
          </Reveal>
          <Reveal delay={140}>
            <dl className="grid grid-cols-3 gap-4 border-t border-ink-line pt-5">
              {[
                { value: "2019", label: lang === "ru" ? "Осн." : "Est." },
                { value: "12", label: lang === "ru" ? "Моделей" : "Styles" },
                { value: "1,700", label: lang === "ru" ? "Ремонтов" : "Repairs" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-2xl font-bold tracking-[-0.02em]">{stat.value}</dt>
                  <dd className="mt-1 text-[10px] uppercase tracking-[0.14em] text-ink-soft">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal delay={120} className="mt-10">
          <img
            src="/img/editorial-wall.jpg"
            alt={m.about.title}
            className="aspect-[16/9] w-full object-cover"
            loading="lazy"
          />
        </Reveal>
      </section>

      <section className="shell mt-14 grid gap-10 lg:grid-cols-2">
        <Reveal>
          <p className="text-[14.5px] leading-relaxed text-ink-soft">{m.about.body1}</p>
        </Reveal>
        <Reveal delay={80}>
          <p className="text-[14.5px] leading-relaxed text-ink-soft">{m.about.body2}</p>
        </Reveal>
      </section>

      <section className="mt-16 bg-ink py-14 text-paper md:py-20">
        <div className="shell">
          <Reveal>
            <blockquote className="mx-auto max-w-3xl text-center">
              <p className="font-display text-[clamp(1.8rem,4.4vw,3.2rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em]">
                “{m.about.quote}”
              </p>
              <footer className="mt-5 text-[11px] uppercase tracking-[0.16em] text-paper/50">
                {m.about.quoteBy}
              </footer>
            </blockquote>
          </Reveal>
        </div>
      </section>

      <section className="shell mt-16">
        <Reveal>
          <Label>{m.about.valuesEyebrow}</Label>
        </Reveal>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {m.about.values.map((value, index) => (
            <Reveal key={value.title} delay={index * 70} className="border-t border-ink pt-4">
              <p className="mono text-[11px] text-ink-soft">0{index + 1}</p>
              <h2 className="mt-2 font-display text-lg font-bold uppercase tracking-[-0.01em]">{value.title}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{value.copy}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="shell mt-16">
        <Reveal>
          <Label>{m.about.timelineEyebrow}</Label>
        </Reveal>
        <ol className="mt-8 border-t border-ink-line">
          {m.about.timeline.map((entry, index) => (
            <Reveal key={entry.year} delay={index * 60} as="li">
              <div className="grid gap-2 border-b border-ink-line py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
                <span className="mono text-[13px] text-ink-soft">{entry.year}</span>
                <span className="text-[14px] leading-relaxed">{entry.text}</span>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="shell mt-14 flex flex-wrap items-center justify-between gap-5 border border-ink-line p-6 md:p-8">
        <div>
          <p className="font-display text-xl font-bold uppercase tracking-[-0.02em]">{m.home.categoriesTitle}</p>
          <p className="mt-1 text-[13px] text-ink-soft">{m.home.categoriesCopy}</p>
        </div>
        <Btn to="/shop">
          {m.about.cta}
          <IconArrowRight size={16} />
        </Btn>
      </section>

      <section className="shell mt-10 flex flex-wrap gap-6 text-[12px] text-ink-soft">
        <Link to="/shop" className="link-underline">
          {m.footer.allSneakers}
        </Link>
        <Link to="/shop?category=ltd" className="link-underline">
          {m.footer.limited}
        </Link>
        <Link to="/wishlist" className="link-underline">
          {m.nav.wishlist}
        </Link>
        <Link to="/contact" className="link-underline">
          {m.footer.contact}
        </Link>
        <Link to="/shipping" className="link-underline">
          {m.footer.shippingInfo}
        </Link>
        <Link to="/faq" className="link-underline">
          FAQ
        </Link>
      </section>
    </div>
  );
}
