import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { featured, products } from "../data/products";
import { ProductCard } from "../components/ProductCard";
import { Sneaker3DViewer } from "../components/Sneaker3DViewer";
import { Btn, Label, Reveal } from "../components/ui";
import { useUI } from "../store/ui";
import { IconArrowRight, IconArrowUpRight, IconChat, IconRotate, IconTruck } from "../components/icons";
import type { Category } from "../types";

const DROP_END = Date.now() + 14 * 86_400_000 + 6 * 3_600_000;

const MARQUEE_ITEMS = {
  en: ["Drop 04 — live now", "Free shipping over $150", "Small runs only", "Repairs for two years", "SS26 lookbook out now"],
  ru: ["Дроп 04 — уже в продаже", "Бесплатная доставка от $150", "Только малые тиражи", "Гарантия и ремонт 2 года", "Лукбук SS26 уже вышел"],
} as const;

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    mins: Math.floor((diff / 60_000) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

const categoryImages: Record<Category, string> = {
  run: "/img/category-run.jpg",
  court: "/img/category-court.jpg",
  life: "/img/blank-canvas.jpg",
  ltd: "/img/editorial-pedestal.jpg",
};

export function Home() {
  const { m, fmt, lang } = useLang();
  const { toast } = useUI();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const countdown = useCountdown(DROP_END);
  const drops = useMemo(() => featured(), []);
  const latest = products.find((product) => product.slug === "flight-high") ?? products[0];

  const categories = (["run", "court", "life", "ltd"] as Category[]).map((key) => ({
    key,
    name: m.home.categoryNames[key],
    copy: m.home.categoryCopy[key],
    image: categoryImages[key],
    count: products.filter((product) => product.category === key).length,
  }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
    toast(m.toast.subscribed);
  };

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-ink-line">
        <div className="shell relative z-10 grid gap-10 pb-14 pt-10 md:pt-16 lg:grid-cols-12 lg:gap-6 lg:pb-24">
          <div className="lg:col-span-7 lg:pr-8">
            <Reveal>
              <Label>{m.home.eyebrow}</Label>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-5 font-display text-[clamp(3.2rem,9.2vw,7.6rem)] font-extrabold uppercase leading-[0.84] tracking-[-0.04em]">
                {m.home.heroLine1}
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10">{m.home.heroLine2}</span>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-[0.08em] z-0 h-[0.16em] bg-lime"
                  />
                </span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-soft md:text-base">
                {m.home.heroCopy}
              </p>
            </Reveal>
            <Reveal delay={220}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Btn to="/shop">
                  {m.home.ctaShop}
                  <IconArrowRight size={16} />
                </Btn>
                <Btn to="/about" variant="ghost">
                  {m.home.ctaLookbook}
                </Btn>
              </div>
            </Reveal>

            <Reveal delay={280}>
              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-ink-line pt-6">
                {m.home.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="font-display text-2xl font-bold tracking-[-0.02em] md:text-3xl">{stat.value}</dt>
                    <dd className="mt-1 text-[11px] uppercase leading-snug tracking-[0.1em] text-ink-soft">
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal delay={120} className="relative h-[360px] sm:h-[460px] lg:h-full lg:min-h-[560px]">
              <div className="absolute right-0 top-0 w-[80%] overflow-hidden lg:w-[76%]">
                <img
                  src="/img/prism-pack.jpg"
                  alt={products.find((product) => product.slug === "prism-pack")?.name}
                  className="aspect-[4/5] w-full object-cover"
                  loading="eager"
                />
              </div>
              <div className="absolute bottom-0 left-0 w-[48%] border-4 border-paper shadow-[0_24px_60px_-30px_rgba(18,17,15,0.5)] lg:w-[54%]">
                <img
                  src="/img/flight-high.jpg"
                  alt={latest.name}
                  className="aspect-square w-full object-cover"
                  loading="eager"
                />
              </div>
              <div className="absolute right-0 top-[62%] flex items-center gap-2 bg-paper px-3 py-2 lg:top-[58%]">
                <span className="h-2 w-2 rounded-full bg-lime-deep" />
                <span className="eyebrow text-[10px]">{m.home.dropEyebrow}</span>
                <span className="mono text-[11px]">{fmt(latest.price)}</span>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-24 top-24 hidden select-none lg:block">
          <span className="font-display text-[16rem] font-extrabold uppercase leading-none text-ink/[0.035]">
            SS26
          </span>
        </div>
      </section>

      {/* ── Marquee ──────────────────────────────────────────── */}
      <div className="marquee overflow-hidden border-b border-ink-line bg-lime">
        <div className="marquee-track py-3">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
              {MARQUEE_ITEMS[lang].map(
                (text) => (
                  <span key={text + dup} className="flex items-center whitespace-nowrap">
                    <span className="eyebrow px-5 text-[11px]">{text}</span>
                    <span className="text-lg leading-none">✦</span>
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Featured ─────────────────────────────────────────── */}
      <section className="shell py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Reveal>
              <Label>{m.home.featuredEyebrow}</Label>
            </Reveal>
            <Reveal delay={60}>
              <h2 className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.035em]">
                {m.home.featuredTitle}
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-3 max-w-sm text-sm text-ink-soft">{m.home.featuredCopy}</p>
            </Reveal>
          </div>
          <Reveal delay={120}>
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 border-b border-ink pb-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
            >
              {m.home.viewAll}
              <IconArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {drops.map((product, index) => (
            <Reveal key={product.id} delay={index * 70}>
              <ProductCard product={product} priority={index < 2} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────── */}
      <section className="shell pb-16 md:pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-ink-line pt-10">
          <div>
            <Reveal>
              <Label>{m.home.categoriesEyebrow}</Label>
            </Reveal>
            <Reveal delay={60}>
              <h2 className="mt-4 font-display text-[clamp(2rem,5vw,3.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.035em]">
                {m.home.categoriesTitle}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={100}>
            <p className="max-w-sm text-sm text-ink-soft">{m.home.categoriesCopy}</p>
          </Reveal>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Reveal key={category.key} delay={index * 60}>
              <Link to={`/shop?category=${category.key}`} className="group relative block overflow-hidden">
                <div className="card-img aspect-[4/5]">
                  <img src={category.image} alt={category.name} loading="lazy" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-paper">
                  <div>
                    <p className="eyebrow text-[10px] text-paper/70">{category.copy}</p>
                    <p className="font-display text-xl font-bold uppercase tracking-[-0.02em]">{category.name}</p>
                  </div>
                  <span className="mono flex h-8 w-8 items-center justify-center rounded-full border border-paper/40 text-[10px] transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-ink">
                    {category.count}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── 3D Interactive Sneaker Lab ────────────────────────── */}
      <section className="border-y border-ink-line bg-paper-dim py-16 md:py-24">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <Reveal>
              <Label>{lang === "ru" ? "3D Лаборатория" : "3D Interactive Lab"}</Label>
              <h2 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
                {lang === "ru" ? "Вращайте в 360°" : "Inspect in full 3D"}
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                {lang === "ru"
                  ? "Оцените геометрию колодки, текстуру материалов и анатомическую подошву в реальном времени. Вращайте кроссовок под любым углом мышкой или пальцем."
                  : "Explore anatomical last geometry, full-grain textures, and sole cushioning in real-time WebGL. Orbit, zoom, and inspect every angle."}
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-[11px]">
                <span className="border border-ink-line bg-paper px-3 py-1 font-semibold uppercase tracking-wider">
                  {lang === "ru" ? "Анатомическая колодка" : "Anatomical Last"}
                </span>
                <span className="border border-ink-line bg-paper px-3 py-1 font-semibold uppercase tracking-wider">
                  {lang === "ru" ? "Реалистичный WebGL" : "Real-time PBR"}
                </span>
                <span className="border border-ink-line bg-paper px-3 py-1 font-semibold uppercase tracking-wider">
                  {lang === "ru" ? "Вращение 360°" : "360° Orbit"}
                </span>
              </div>
              <div className="mt-8 flex items-center gap-4">
                <Btn to="/shop">
                  {lang === "ru" ? "Смотреть каталог" : "Shop the collection"}
                  <IconArrowRight size={16} />
                </Btn>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={100} className="border border-ink-line shadow-2xl bg-paper">
              <Sneaker3DViewer
                modelUrl="/models/sneaker_shoe.glb"
                shoeName="SWAGSTEP 360° LAB"
                className="aspect-[4/3] sm:aspect-[16/11]"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Editorial ────────────────────────────────────────── */}
      <section className="bg-ink text-paper">
        <div className="shell grid gap-10 py-16 md:py-24 lg:grid-cols-2 lg:items-center">
          <Reveal className="order-2 lg:order-1">
            <Label className="[&_.eyebrow]:text-paper/50">{m.home.editorialEyebrow}</Label>
            <h2 className="mt-5 font-display text-[clamp(2rem,4.6vw,3.4rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em]">
              {m.home.editorialTitle}
            </h2>
            <p className="mt-5 max-w-lg text-[14.5px] leading-relaxed text-paper/65">{m.home.editorialCopy}</p>
            <Btn to="/about" variant="invert" className="mt-8">
              {m.home.editorialCta}
              <IconArrowRight size={16} />
            </Btn>
          </Reveal>
          <Reveal delay={100} className="order-1 lg:order-2">
            <div className="relative">
              <img
                src="/img/editorial-wall.jpg"
                alt={m.home.editorialTitle}
                className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]"
                loading="lazy"
              />
              <span className="absolute -left-3 -top-3 hidden h-16 w-16 items-center justify-center rounded-full border border-paper/25 font-display text-[10px] uppercase leading-tight text-paper/70 lg:flex">
                Est.
                <br />
                2019
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Drop ─────────────────────────────────────────────── */}
      <section className="shell py-16 md:py-24">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="relative overflow-hidden bg-paper-dim">
            <img
              src="/img/flight-high.jpg"
              alt={latest.name}
              className="h-full max-h-[380px] w-full object-cover lg:max-h-[520px]"
              loading="lazy"
            />
            <span className="absolute left-4 top-4 bg-ink px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-paper">
              {m.home.dropEyebrow}
            </span>
          </Reveal>

          <Reveal delay={80} className="flex flex-col justify-between border border-ink-line p-6 md:p-8">
            <div>
              <p className="eyebrow text-ink-soft">{latest.line}</p>
              <h2 className="mt-2 font-display text-[clamp(2.4rem,5vw,3.8rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em]">
                {latest.name}
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">{m.home.dropCopy}</p>
              <p className="mono mt-5 text-lg">{fmt(latest.price)}</p>
            </div>

            <div className="mt-8">
              <p className="eyebrow mb-2 text-ink-soft">{m.home.dropEnds}</p>
              <div className="flex gap-2">
                {[
                  { value: countdown.days, label: m.home.dropDays },
                  { value: countdown.hours, label: m.home.dropHours },
                  { value: countdown.mins, label: m.home.dropMins },
                  { value: countdown.secs, label: m.home.dropSecs },
                ].map((unit) => (
                  <div key={unit.label} className="flex-1 border border-ink-line py-2 text-center">
                    <div className="mono text-xl leading-none">{String(unit.value).padStart(2, "0")}</div>
                    <div className="mt-1 text-[9px] uppercase tracking-[0.14em] text-ink-soft">{unit.label}</div>
                  </div>
                ))}
              </div>
              <Btn to={`/product/${latest.slug}`} className="mt-5 w-full">
                {m.home.dropCta}
                <IconArrowRight size={16} />
              </Btn>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Services ─────────────────────────────────────────── */}
      <section className="border-y border-ink-line">
        <div className="shell grid gap-8 py-12 md:grid-cols-3 md:py-14">
          {[
            { ...m.home.services[0], link: "/shipping" },
            { ...m.home.services[1], link: "/returns" },
            { ...m.home.services[2], link: "/contact" },
          ].map((srv, index) => {
            const Icon = [IconTruck, IconRotate, IconChat][index];
            return (
              <Reveal key={srv.title} delay={index * 70} className="flex gap-4">
                <Link
                  to={srv.link}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-line hover:border-ink hover:bg-paper-dim transition-colors"
                >
                  <Icon size={20} />
                </Link>
                <div>
                  <Link to={srv.link} className="hover:underline">
                    <h3 className="font-display text-[13px] font-semibold uppercase tracking-[0.02em]">
                      {srv.title}
                    </h3>
                  </Link>
                  <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-ink-soft">
                    {srv.copy}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── Newsletter ───────────────────────────────────────── */}
      <section className="shell py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-2 md:items-end">
          <Reveal>
            <h2 className="font-display text-[clamp(2rem,4.6vw,3.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.035em]">
              {m.home.newsletterTitle}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">{m.home.newsletterCopy}</p>
          </Reveal>
          <Reveal delay={80}>
            <form onSubmit={submit} className="w-full">
              <div className="flex items-end gap-3 border-b border-ink pb-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={m.home.newsletterPlaceholder}
                  aria-label={m.home.newsletterPlaceholder}
                  className="w-full bg-transparent text-[15px] outline-none placeholder:text-ink/35"
                />
                <button
                  type="submit"
                  className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] hover:text-ink/60"
                >
                  {subscribed ? m.toast.subscribed : m.home.newsletterCta}
                </button>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">{m.home.newsletterNote}</p>
            </form>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
