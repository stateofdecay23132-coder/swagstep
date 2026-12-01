import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { Label, Reveal } from "../components/ui";

export function Terms() {
  const { lang } = useLang();

  return (
    <div className="shell pb-24 pt-6">
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft">
        <Link to="/" className="hover:text-ink">
          {lang === "ru" ? "Главная" : "Home"}
        </Link>
        <span>/</span>
        <span className="text-ink">{lang === "ru" ? "Условия и правовая информация" : "Terms & Privacy"}</span>
      </nav>

      <div className="mt-8 max-w-3xl">
        <Reveal>
          <Label>{lang === "ru" ? "Юридическая чистота" : "Legal policy"}</Label>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {lang === "ru" ? "Условия и правила" : "Terms of service"}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            {lang === "ru"
              ? "Честные и понятные правила работы SWAGSTEP. Без скрытых сборов и мелкого шрифта."
              : "Clear, transparent terms governing purchases, data protection, and customer rights at SWAGSTEP."}
          </p>
        </Reveal>

        <div className="mt-12 space-y-10 border-t border-ink-line pt-10 text-sm leading-relaxed text-ink-soft">
          <section>
            <h2 className="font-display text-lg font-bold uppercase text-ink">
              {lang === "ru" ? "1. Заказы и подтверждение" : "1. Orders & Confirmation"}
            </h2>
            <p className="mt-2">
              {lang === "ru"
                ? "После оформления заказа на сайте покупатель получает электронное письмо с присвоенным уникальным номером заказа #SWAG-XXXX. Заказ резервируется за покупателем на 48 часов до отправки."
                : "Upon checkout completion, the buyer receives an automated confirmation email with their unique order ID (#SWAG-XXXX). Items are reserved for 48 hours until dispatch."}
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold uppercase text-ink">
              {lang === "ru" ? "2. Цены и промокоды" : "2. Pricing & Currency"}
            </h2>
            <p className="mt-2">
              {lang === "ru"
                ? "Все цены на сайте указаны с учётом базовых налогов. Промокод SWAG10 предоставляет скидку 10% на все регулярные модели при первом заказе. Лимитированные пронумерованные дропы могут быть исключены из акций."
                : "All prices are displayed inclusive of applicable sales taxes. Promotional code SWAG10 provides a 10% discount on regular silhouettes. Numbered limited editions may be excluded from specific seasonal promotions."}
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold uppercase text-ink">
              {lang === "ru" ? "3. Защита персональных данных" : "3. Privacy & Personal Data"}
            </h2>
            <p className="mt-2">
              {lang === "ru"
                ? "Мы собираем только необходимые данные для доставки и обратной связи (имя, телефон, адрес, email). Мы никогда не передаём и не продаём персональные данные третьим лицам или рекламным сетям."
                : "We collect only minimum required information for order fulfillment and customer service (name, phone, address, email). We never sell or transfer personal data to third-party ad brokers."}
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold uppercase text-ink">
              {lang === "ru" ? "4. Гарантия качества (2 года)" : "4. Two-Year Craftsmanship Warranty"}
            </h2>
            <p className="mt-2">
              {lang === "ru"
                ? "На все модели SWAGSTEP действует гарантия от производственного брака швов и подошвы сроком 2 года с даты покупки. При возникновении гарантийного случая мы бесплатно производим ремонт или замену."
                : "All SWAGSTEP footwear carries a 2-year warranty covering manufacturing structural defects in sole adhesion and major seam stitching. In case of defect, complimentary repair or replacement is provided."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
