import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { Btn, Label, Reveal } from "../components/ui";
import { IconArrowRight, IconCheck } from "../components/icons";

export function Shipping() {
  const { lang } = useLang();

  const tiers = [
    {
      title: lang === "ru" ? "Стандартная доставка" : "Standard Tracked",
      time: lang === "ru" ? "3–5 рабочих дней" : "3–5 business days",
      price: lang === "ru" ? "Бесплатно от $150 (иначе $12)" : "Free over $150 (otherwise $12)",
      desc:
        lang === "ru"
          ? "Курьерская доставка до двери с предварительным СМС-оповещением и трек-номером."
          : "Door-to-door courier service with SMS notification and live tracking.",
    },
    {
      title: lang === "ru" ? "Экспресс доставка" : "Express Courier",
      time: lang === "ru" ? "1–2 рабочих дня" : "1–2 business days",
      price: "$25",
      desc:
        lang === "ru"
          ? "Приоритетная сборка в студии и авиа-доставка в крупные города."
          : "Priority warehouse pick-up and rapid air shipping to major metropolitan areas.",
    },
    {
      title: lang === "ru" ? "Международная доставка" : "Global Worldwide",
      time: lang === "ru" ? "7–14 рабочих дней" : "7–14 business days",
      price: "$35",
      desc:
        lang === "ru"
          ? "Доставка по всему миру с таможенным оформлением и трекингом."
          : "Tracked international shipping with DDP options where applicable.",
    },
  ];

  return (
    <div className="shell pb-24 pt-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft">
        <Link to="/" className="hover:text-ink">
          {lang === "ru" ? "Главная" : "Home"}
        </Link>
        <span>/</span>
        <span className="text-ink">{lang === "ru" ? "Доставка" : "Shipping"}</span>
      </nav>

      {/* Header */}
      <div className="mt-8 max-w-2xl">
        <Reveal>
          <Label>{lang === "ru" ? "Логистика и тарифы" : "Fulfillment"}</Label>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {lang === "ru" ? "Доставка и упаковка" : "Shipping & packaging"}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            {lang === "ru"
              ? "Каждая пара проверяется вручную перед отправкой и упаковывается в двойную коробку для идеальной сохранности."
              : "Every pair is inspected by hand in our studio and double-boxed to arrive in pristine collector condition."}
          </p>
        </Reveal>
      </div>

      {/* Tiers Grid */}
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {tiers.map((tier, idx) => (
          <Reveal key={tier.title} delay={idx * 60} className="flex flex-col justify-between border border-ink-line p-6 bg-paper">
            <div>
              <span className="mono text-xs font-semibold text-ink-soft">0{idx + 1}</span>
              <h2 className="mt-3 font-display text-xl font-bold uppercase">{tier.title}</h2>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="mono text-base font-bold text-ink">{tier.price}</span>
                <span className="text-xs text-ink-soft">· {tier.time}</span>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-ink-soft">{tier.desc}</p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-lime-deep">
              <IconCheck size={14} />
              {lang === "ru" ? "Трек-номер включён" : "Tracking included"}
            </div>
          </Reveal>
        ))}
      </div>

      {/* Packaging features */}
      <div className="mt-16 border-t border-ink-line pt-12">
        <h2 className="font-display text-2xl font-bold uppercase">
          {lang === "ru" ? "Стандарты упаковки SWAGSTEP" : "The SWAGSTEP standard"}
        </h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="border border-ink-line p-6">
            <h3 className="font-display text-base font-bold uppercase">
              {lang === "ru" ? "Двойная коробка (Double-Box)" : "Double-Box Protection"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {lang === "ru"
                ? "Оригинальная коробка помещается в плотный внешний транспортный картон с амортизацией."
                : "The collectible shoe box is nested inside heavy-duty corrugated shipping box with corner padding."}
            </p>
          </div>
          <div className="border border-ink-line p-6">
            <h3 className="font-display text-base font-bold uppercase">
              {lang === "ru" ? "Хлопковый пыльник" : "Cotton Dust Bag"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {lang === "ru"
                ? "В каждый комплект входит брендированный пыльник из органического хлопка для поездок и хранения."
                : "Included with every pair for travel and breathable seasonal storage."}
            </p>
          </div>
          <div className="border border-ink-line p-6">
            <h3 className="font-display text-base font-bold uppercase">
              {lang === "ru" ? "Zero-Plastic Экология" : "100% Recyclable"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {lang === "ru"
                ? "Мы не используем пластиковый скотч или плёнку — только бумага и крафтовый скотч на водной основе."
                : "Water-activated paper tape and unbleached inner tissue paper. No single-use plastic."}
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border border-ink-line p-8 bg-paper">
        <div>
          <h3 className="font-display text-xl font-bold uppercase">
            {lang === "ru" ? "Готовы выбрать свою пару?" : "Ready to choose your pair?"}
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            {lang === "ru" ? "Бесплатная доставка заказов от $150." : "Enjoy complimentary standard shipping on all orders over $150."}
          </p>
        </div>
        <Btn to="/shop">
          {lang === "ru" ? "Перейти в каталог" : "Shop the collection"}
          <IconArrowRight size={16} />
        </Btn>
      </div>
    </div>
  );
}
