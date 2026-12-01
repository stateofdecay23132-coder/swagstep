import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { Accordion, Btn, Label, Reveal } from "../components/ui";
import { IconArrowRight } from "../components/icons";

export function FAQ() {
  const { lang } = useLang();

  const faqItems = [
    {
      id: "authenticity",
      title: lang === "ru" ? "Оригинальность и производство" : "Are SWAGSTEP sneakers 100% original?",
      content:
        lang === "ru"
          ? "Да. SWAGSTEP — независимый обувной бренд. Все модели разрабатываются в нашей студии и производятся ограниченными тиражами на сертифицированных фабриках в Португалии и Италии. Каждая пара имеет индивидуальный серийный номер в коробке."
          : "Yes. SWAGSTEP is an independent design house. All models are drafted in our studio and manufactured in limited runs at partner facilities in Portugal and Italy. Each box includes a numbered certificate of craftsmanship.",
    },
    {
      id: "drops",
      title: lang === "ru" ? "Как работают лимитированные дропы?" : "How do limited drops and releases work?",
      content:
        lang === "ru"
          ? "Мы выпускаем обувь сезонными дропами тиражом от 300 до 800 пар на цвет. Когда тираж распродан, перевыпуск в этом цветовом решении не производится. Подпишитесь на рассылку, чтобы получить ранний доступ за 2 часа до общего старта."
          : "We release styles in seasonal drops of 300 to 800 pairs per colorway. Once a numbered drop sells out, that specific execution is archived. Newsletter subscribers receive priority checkout links 2 hours prior to public drop.",
    },
    {
      id: "sizing",
      title: lang === "ru" ? "Как выбрать правильный размер?" : "How do SWAGSTEP sneakers fit?",
      content:
        lang === "ru"
          ? "Большинство наших силуэтов идут размер в размер (True to Size). Если вы носите промежуточный размер (например, 42.5), для силуэтов Court и Lifestyle рекомендуем округлять в большую сторону (до 43). Ознакомьтесь с подробной размерной сеткой на странице /size-guide."
          : "Most of our silhouettes fit True to Size (TTS). If you are between sizes, we generally recommend sizing up for Court and Lifestyle models. Check our comprehensive chart on the /size-guide page.",
    },
    {
      id: "shipping",
      title: lang === "ru" ? "Сколько стоит доставка и какие сроки?" : "Shipping costs and delivery timelines",
      content:
        lang === "ru"
          ? "Бесплатная стандартная доставка для всех заказов от $150. При сумме заказа менее $150 стоимость стандартной курьерской доставки — $12. Заказы отправляются в течение 24–48 часов с понедельника по пятницу."
          : "Standard delivery is complimentary on all orders over $150 ($12 flat rate for orders under $150). Orders dispatch within 24–48 hours on business days with tracked delivery.",
    },
    {
      id: "returns",
      title: lang === "ru" ? "Условия возврата и обмена размера" : "Return & size exchange policy",
      content:
        lang === "ru"
          ? "У вас есть 30 дней с момента получения, чтобы примерить обувь дома. Если размер не подошёл, первый обмен на другой размер осуществляется бесплатно. Средства при возврате поступают на карту за 3–5 рабочих дней."
          : "You have 30 days from delivery to try on your pair indoors. Size exchanges are complimentary. Refunds are credited back to your original payment method within 3–5 business days.",
    },
    {
      id: "care",
      title: lang === "ru" ? "Как правильно ухаживать за обувью?" : "Care, cleaning and maintenance",
      content:
        lang === "ru"
          ? "Для гладкой кожи используйте мягкую ткань и натуральный крем. Замшу чистите специальной резиновой щёткой на сухую. Ни в коем случае не стирайте кроссовки в стиральной машине — это разрушает клеевые соединения и форму колодки."
          : "For full-grain leather, wipe down with a damp cloth and treat with neutral shoe balm. For suede, use a dry rubber crepe brush. Never machine wash footwear, as heat and agitation degrade sole adhesion and internal counters.",
    },
  ];

  return (
    <div className="shell pb-24 pt-6">
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft">
        <Link to="/" className="hover:text-ink">
          {lang === "ru" ? "Главная" : "Home"}
        </Link>
        <span>/</span>
        <span className="text-ink">{lang === "ru" ? "Вопросы и ответы" : "FAQ"}</span>
      </nav>

      <div className="mt-8 max-w-2xl">
        <Reveal>
          <Label>{lang === "ru" ? "База знаний" : "Help center"}</Label>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {lang === "ru" ? "Частые вопросы" : "Frequently asked"}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            {lang === "ru"
              ? "Всё, что вам нужно знать о материалах, размерах, доставке и сервисе SWAGSTEP."
              : "Everything you need to know about our small-run drops, sizing, shipping and craftsmanship."}
          </p>
        </Reveal>
      </div>

      <div className="mt-12 max-w-3xl">
        <Accordion items={faqItems} defaultOpen={0} />
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border border-ink-line p-8 bg-paper">
        <div>
          <h3 className="font-display text-xl font-bold uppercase">
            {lang === "ru" ? "Не нашли ответ на свой вопрос?" : "Still have questions?"}
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            {lang === "ru"
              ? "Наша команда на связи в Telegram и по почте каждый день."
              : "Our team is available every day via chat and email."}
          </p>
        </div>
        <Btn to="/contact">
          {lang === "ru" ? "Связаться с нами" : "Contact us"}
          <IconArrowRight size={16} />
        </Btn>
      </div>
    </div>
  );
}
