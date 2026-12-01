import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { Btn, Label, Reveal } from "../components/ui";
import { IconArrowRight, IconCheck } from "../components/icons";

export function Returns() {
  const { lang } = useLang();

  const steps = [
    {
      num: "01",
      title: lang === "ru" ? "Заявка на возврат" : "Start your return",
      desc:
        lang === "ru"
          ? "Напишите на support@swagstep.com или в Telegram с номером заказа. Мы вышлем транспортную накладную."
          : "Email support@swagstep.com with your order number. We will send you a pre-paid shipping label.",
    },
    {
      num: "02",
      title: lang === "ru" ? "Упаковка пары" : "Pack the shoes",
      desc:
        lang === "ru"
          ? "Поместите обувь в фирменную коробку вместе со всеми ярлыками и вложите в транспортную внешнюю коробку."
          : "Place unworn sneakers with tags inside original shoe box and seal within outer shipping box.",
    },
    {
      num: "03",
      title: lang === "ru" ? "Возврат средств" : "Fast refund",
      desc:
        lang === "ru"
          ? "После проверки состояния пары в студии средства возвращаются на карту в течение 3–5 рабочих дней."
          : "Once inspected at our studio, your full refund is processed within 3–5 business days to your original payment method.",
    },
  ];

  return (
    <div className="shell pb-24 pt-6">
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft">
        <Link to="/" className="hover:text-ink">
          {lang === "ru" ? "Главная" : "Home"}
        </Link>
        <span>/</span>
        <span className="text-ink">{lang === "ru" ? "Возврат и обмен" : "Returns"}</span>
      </nav>

      <div className="mt-8 max-w-2xl">
        <Reveal>
          <Label>{lang === "ru" ? "Гарантия спокойствия" : "Satisfaction guaranteed"}</Label>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {lang === "ru" ? "30 дней на возврат" : "30-day easy returns"}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            {lang === "ru"
              ? "Померьте кроссовки дома, походите по ковру. Если размер или посадка не подошли — мы бесплатно заменим размер или вернём деньги."
              : "Try your pair indoors. If the fit or feel isn't exactly right, exchange size for free or return for a full refund."}
          </p>
        </Reveal>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((step, idx) => (
          <Reveal key={step.title} delay={idx * 60} className="border border-ink-line p-6 bg-paper">
            <span className="mono text-xs font-semibold text-ink-soft">{step.num}</span>
            <h2 className="mt-3 font-display text-xl font-bold uppercase">{step.title}</h2>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">{step.desc}</p>
          </Reveal>
        ))}
      </div>

      {/* Requirements conditions */}
      <div className="mt-16 border-t border-ink-line pt-12">
        <h2 className="font-display text-2xl font-bold uppercase">
          {lang === "ru" ? "Условия приёмки возврата" : "Return criteria"}
        </h2>
        <ul className="mt-6 space-y-3 max-w-xl text-sm text-ink-soft">
          <li className="flex items-center gap-2.5">
            <IconCheck size={16} className="text-lime-deep shrink-0" />
            <span>
              {lang === "ru"
                ? "Обувь не носилась на улице (нет следов на подошве и стельке)"
                : "Shoes must be completely unworn outdoors with clean soles"}
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <IconCheck size={16} className="text-lime-deep shrink-0" />
            <span>
              {lang === "ru"
                ? "Сохранена оригинальная коробка и комплектные аксессуары"
                : "Original shoe box, dust bag and tags intact"}
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <IconCheck size={16} className="text-lime-deep shrink-0" />
            <span>
              {lang === "ru"
                ? "Обращение подано в течение 30 календарных дней с момента получения"
                : "Submitted within 30 days of confirmed delivery"}
            </span>
          </li>
        </ul>
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border border-ink-line p-8 bg-paper">
        <div>
          <h3 className="font-display text-xl font-bold uppercase">
            {lang === "ru" ? "Нужна помощь с обменом?" : "Need help with an exchange?"}
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            {lang === "ru"
              ? "Свяжитесь с нами, и мы забронируем нужный размер прямо сейчас."
              : "Get in touch with support to reserve your target size immediately."}
          </p>
        </div>
        <Btn to="/contact">
          {lang === "ru" ? "Написать в поддержку" : "Contact support"}
          <IconArrowRight size={16} />
        </Btn>
      </div>
    </div>
  );
}
