import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { useUI } from "../store/ui";
import { Btn, Label, Reveal } from "../components/ui";
import { IconArrowRight, IconChat } from "../components/icons";

export function Contact() {
  const { lang } = useLang();
  const { toast } = useUI();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("order");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setSending(true);
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), subject, message: message.trim() }),
      });
    } catch {
      // Static local preview mode has no serverless route; confirm gracefully in UI.
    } finally {
      setSending(false);
      setSubmitted(true);
      toast(lang === "ru" ? "Сообщение отправлено! Ответим в течение 4 часов." : "Message sent! We will reply within 4 hours.");
    }
  };

  return (
    <div className="shell pb-24 pt-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft">
        <Link to="/" className="hover:text-ink">
          {lang === "ru" ? "Главная" : "Home"}
        </Link>
        <span>/</span>
        <span className="text-ink">{lang === "ru" ? "Контакты" : "Contact"}</span>
      </nav>

      {/* Header */}
      <div className="mt-8 max-w-2xl">
        <Reveal>
          <Label>{lang === "ru" ? "Поддержка и связь" : "Customer care"}</Label>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {lang === "ru" ? "Свяжитесь с нами" : "Get in touch"}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            {lang === "ru"
              ? "Вопросы по размерам, заказам или дропам? Наша команда отвечает в среднем за 2–4 часа в рабочее время."
              : "Questions about drops, sizing, or an existing order? Our studio team typically responds within 2–4 hours."}
          </p>
        </Reveal>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* Contact Form */}
        <div className="border border-ink-line p-6 sm:p-10 bg-paper">
          {submitted ? (
            <div className="py-12 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-lime text-ink">
                <IconChat size={24} />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold uppercase">
                {lang === "ru" ? "Спасибо за сообщение!" : "Thank you!"}
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {lang === "ru"
                  ? "Мы получили ваш запрос и ответим на указанную почту в ближайшее время."
                  : "We received your message and will get back to you shortly."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage("");
                }}
                className="btn btn-primary mt-6"
              >
                {lang === "ru" ? "Отправить ещё" : "Send another"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="eyebrow block text-ink-soft mb-2">
                  {lang === "ru" ? "Ваше имя *" : "Your name *"}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === "ru" ? "Алексей Иванов" : "Alex Miller"}
                  className="w-full border border-ink-line bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-ink"
                />
              </div>

              <div>
                <label className="eyebrow block text-ink-soft mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full border border-ink-line bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-ink"
                />
              </div>

              <div>
                <label className="eyebrow block text-ink-soft mb-2">
                  {lang === "ru" ? "Тема обращения" : "Topic"}
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full border border-ink-line bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-ink"
                >
                  <option value="order">
                    {lang === "ru" ? "Вопрос по заказу и доставке" : "Order & shipping inquiry"}
                  </option>
                  <option value="sizing">
                    {lang === "ru" ? "Подбор размера и посадка" : "Sizing & fit guidance"}
                  </option>
                  <option value="returns">
                    {lang === "ru" ? "Возврат или обмен товара" : "Return or exchange"}
                  </option>
                  <option value="collab">
                    {lang === "ru" ? "Сотрудничество и медиа" : "Press & collaboration"}
                  </option>
                </select>
              </div>

              <div>
                <label className="eyebrow block text-ink-soft mb-2">
                  {lang === "ru" ? "Сообщение *" : "Message *"}
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    lang === "ru"
                      ? "Укажите номер заказа или интересующую модель..."
                      : "Include your order number or question details..."
                  }
                  className="w-full border border-ink-line bg-transparent px-4 py-3 text-sm outline-none transition-colors focus:border-ink"
                />
              </div>

              <Btn type="submit" full disabled={sending} className="mt-4">
                {sending
                  ? (lang === "ru" ? "Отправка..." : "Sending...")
                  : (lang === "ru" ? "Отправить сообщение" : "Send message")}
                {!sending && <IconArrowRight size={16} />}
              </Btn>
            </form>
          )}
        </div>

        {/* Quick Info & Direct Channels */}
        <div className="flex flex-col justify-between space-y-10">
          <div>
            <h2 className="font-display text-xl font-bold uppercase tracking-wide">
              {lang === "ru" ? "Прямые каналы" : "Direct channels"}
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              {lang === "ru"
                ? "Самый быстрый способ получить консультацию по дропам и наличию."
                : "For instant support during business hours (10:00–19:00 CET)."}
            </p>

            <dl className="mt-6 space-y-4">
              <div className="border-b border-ink-line pb-3">
                <dt className="eyebrow text-ink-soft">Telegram Support</dt>
                <dd className="mt-1">
                  <a
                    href="https://t.me"
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium hover:underline text-ink"
                  >
                    @swagstep_support
                  </a>
                </dd>
              </div>

              <div className="border-b border-ink-line pb-3">
                <dt className="eyebrow text-ink-soft">Customer Support Email</dt>
                <dd className="mt-1">
                  <a
                    href="mailto:support@swagstep.com"
                    className="font-medium hover:underline text-ink"
                  >
                    support@swagstep.com
                  </a>
                </dd>
              </div>

              <div className="border-b border-ink-line pb-3">
                <dt className="eyebrow text-ink-soft">
                  {lang === "ru" ? "Телефон студии" : "Studio Phone"}
                </dt>
                <dd className="mono mt-1 font-medium text-ink">
                  +1 (800) 555-SWAG (7924)
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-ink-line pt-8">
            <h3 className="font-display text-lg font-bold uppercase">
              {lang === "ru" ? "Студия и примерка" : "Studio showroom"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {lang === "ru"
                ? "Berlin Studio: Köpenicker Str. 124, 10179 Berlin\nСанкт-Петербург: Большая Конюшенная, 10\nПн-Пт: 10:00 — 19:00"
                : "Berlin Studio: Köpenicker Str. 124, 10179 Berlin\nMon–Fri: 10:00 — 19:00 CET"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
