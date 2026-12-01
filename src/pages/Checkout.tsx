import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../store/cart";
import { useLang } from "../i18n";
import { useUI } from "../store/ui";
import { Label, Reveal } from "../components/ui";
import { makeId } from "../lib/format";
import { saveOrder, submitOrder } from "../lib/orders";
import type { Order, OrderDraft } from "../types";
import { IconArrowRight, IconCheck, IconTruck } from "../components/icons";
import { cx } from "../lib/format";

const EMPTY: OrderDraft = {
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  address: "",
  city: "",
  zip: "",
  country: "United States",
  shipping: "standard",
  note: "",
};

type Errors = Partial<Record<"email" | "firstName" | "lastName" | "address" | "city" | "zip" | "card" | "expiry" | "cvc", boolean>>;

export function Checkout() {
  const { detailed, subtotal, discount, totalFor, count, promo, clear } = useCart();
  const { m, fmt } = useLang();
  const { toast } = useUI();
  const navigate = useNavigate();

  const [form, setForm] = useState<OrderDraft>(EMPTY);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [placing, setPlacing] = useState(false);

  const set = (key: keyof OrderDraft, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: false }));
  };

  const shippingCost = totalFor(form.shipping) - (subtotal - discount);
  const grandTotal = totalFor(form.shipping);

  const validate = () => {
    const next: Errors = {};
    if (!/.+@.+\..+/.test(form.email)) next.email = true;
    if (form.firstName.trim().length < 2) next.firstName = true;
    if (form.lastName.trim().length < 2) next.lastName = true;
    if (form.address.trim().length < 5) next.address = true;
    if (form.city.trim().length < 2) next.city = true;
    if (form.zip.trim().length < 3) next.zip = true;
    if (card.number.replace(/\s/g, "").length !== 16) next.card = true;
    if (!/^\d{2}\/\d{2}$/.test(card.expiry)) next.expiry = true;
    if (!/^\d{3,4}$/.test(card.cvc)) next.cvc = true;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const placeOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    if (detailed.length === 0) return;

    setPlacing(true);
    const order: Order = {
      ...form,
      id: makeId("SW"),
      createdAt: new Date().toISOString(),
      lines: detailed.map((entry) => entry.line),
      subtotal,
      shippingCost,
      discount,
      total: grandTotal,
      promo,
    };

    saveOrder(order);
    const result = await submitOrder(order);

    clear();
    setPlacing(false);
    toast(result.ok ? m.toast.order : m.toast.order);
    navigate(`/order/${order.id}`);
  };

  if (detailed.length === 0) {
    return (
      <div className="shell flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
        <p className="font-display text-2xl uppercase">{m.cart.empty}</p>
        <p className="mt-2 text-sm text-ink-soft">{m.cart.emptyCopy}</p>
        <Link to="/shop" className="btn btn-primary mt-6">
          {m.cart.continue}
        </Link>
      </div>
    );
  }

  return (
    <div className="shell pb-20 pt-8 md:pt-12">
      <Reveal>
        <Label>{m.cart.checkout}</Label>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
          {m.checkout.title}
        </h1>
      </Reveal>

      <form onSubmit={placeOrder} className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_0.9fr]" noValidate>
        <div className="space-y-10">
          <section>
            <div className="flex items-center justify-between border-b border-ink-line pb-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em]">01 — {m.checkout.contact}</h2>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="email" className="field-label">
                  {m.checkout.email}
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => set("email", event.target.value)}
                  className={cx("field", errors.email && "border-clay")}
                  placeholder="you@studio.com"
                />
                {errors.email && <p className="mt-1 text-[11px] text-clay">{m.checkout.invalidEmail}</p>}
              </div>
              <div>
                <label htmlFor="firstName" className="field-label">
                  {m.checkout.firstName}
                </label>
                <input
                  id="firstName"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(event) => set("firstName", event.target.value)}
                  className={cx("field", errors.firstName && "border-clay")}
                />
              </div>
              <div>
                <label htmlFor="lastName" className="field-label">
                  {m.checkout.lastName}
                </label>
                <input
                  id="lastName"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(event) => set("lastName", event.target.value)}
                  className={cx("field", errors.lastName && "border-clay")}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="phone" className="field-label">
                  {m.checkout.phone}
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) => set("phone", event.target.value)}
                  className="field"
                  placeholder="+1 555 0100"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="border-b border-ink-line pb-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em]">02 — {m.checkout.shippingAddress}</h2>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="address" className="field-label">
                  {m.checkout.address}
                </label>
                <input
                  id="address"
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(event) => set("address", event.target.value)}
                  className={cx("field", errors.address && "border-clay")}
                />
              </div>
              <div>
                <label htmlFor="city" className="field-label">
                  {m.checkout.city}
                </label>
                <input
                  id="city"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(event) => set("city", event.target.value)}
                  className={cx("field", errors.city && "border-clay")}
                />
              </div>
              <div>
                <label htmlFor="zip" className="field-label">
                  {m.checkout.zip}
                </label>
                <input
                  id="zip"
                  autoComplete="postal-code"
                  value={form.zip}
                  onChange={(event) => set("zip", event.target.value)}
                  className={cx("field", errors.zip && "border-clay")}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="country" className="field-label">
                  {m.checkout.country}
                </label>
                <select
                  id="country"
                  value={form.country}
                  onChange={(event) => set("country", event.target.value)}
                  className="field cursor-pointer"
                >
                  {["United States", "United Kingdom", "Germany", "France", "Serbia", "Kazakhstan", "United Arab Emirates"].map(
                    (country) => (
                      <option key={country}>{country}</option>
                    ),
                  )}
                </select>
              </div>
            </div>
          </section>

          <section>
            <div className="border-b border-ink-line pb-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em]">03 — {m.checkout.delivery}</h2>
            </div>
            <div className="mt-4 grid gap-2">
              {(
                [
                  { id: "standard", title: m.checkout.standard, eta: m.checkout.standardEta, price: totalFor("standard") - (subtotal - discount) },
                  { id: "express", title: m.checkout.express, eta: m.checkout.expressEta, price: totalFor("express") - (subtotal - discount) },
                ] as const
              ).map((option) => (
                <label
                  key={option.id}
                  className={cx(
                    "flex cursor-pointer items-center justify-between gap-3 border px-4 py-3 transition-colors",
                    form.shipping === option.id ? "border-ink bg-paper-dim/50" : "border-ink-line hover:border-ink/40",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={cx(
                        "flex h-4 w-4 items-center justify-center rounded-full border",
                        form.shipping === option.id ? "border-ink bg-ink text-paper" : "border-ink/30",
                      )}
                    >
                      {form.shipping === option.id && <IconCheck size={10} />}
                    </span>
                    <span>
                      <span className="block text-[13px] font-medium">{option.title}</span>
                      <span className="block text-[11px] text-ink-soft">{option.eta}</span>
                    </span>
                  </span>
                  <span className="mono text-[12px]">{option.price === 0 ? m.cart.free : fmt(option.price)}</span>
                  <input
                    type="radio"
                    name="shipping"
                    value={option.id}
                    checked={form.shipping === option.id}
                    onChange={() => setForm((prev) => ({ ...prev, shipping: option.id }))}
                    className="sr-only"
                  />
                </label>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-2 text-[11.5px] text-ink-soft">
              <IconTruck size={15} /> {m.product.inStock}
            </p>
          </section>

          <section>
            <div className="border-b border-ink-line pb-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em]">04 — {m.checkout.payment}</h2>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="card" className="field-label">
                  {m.checkout.cardNumber}
                </label>
                <input
                  id="card"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={card.number}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
                    setCard((prev) => ({ ...prev, number: digits.replace(/(.{4})/g, "$1 ").trim() }));
                    setErrors((prev) => ({ ...prev, card: false }));
                  }}
                  placeholder="4242 4242 4242 4242"
                  className={cx("field mono", errors.card && "border-clay")}
                />
                {errors.card && <p className="mt-1 text-[11px] text-clay">{m.checkout.invalidCard}</p>}
              </div>
              <div>
                <label htmlFor="expiry" className="field-label">
                  {m.checkout.cardExpiry}
                </label>
                <input
                  id="expiry"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={card.expiry}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
                    setCard((prev) => ({ ...prev, expiry: formatted }));
                    setErrors((prev) => ({ ...prev, expiry: false }));
                  }}
                  placeholder="MM/YY"
                  className={cx("field mono", errors.expiry && "border-clay")}
                />
                {errors.expiry && <p className="mt-1 text-[11px] text-clay">{m.checkout.invalidExpiry}</p>}
              </div>
              <div>
                <label htmlFor="cvc" className="field-label">
                  {m.checkout.cardCvc}
                </label>
                <input
                  id="cvc"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={card.cvc}
                  onChange={(event) => {
                    setCard((prev) => ({ ...prev, cvc: event.target.value.replace(/\D/g, "").slice(0, 4) }));
                    setErrors((prev) => ({ ...prev, cvc: false }));
                  }}
                  placeholder="123"
                  className={cx("field mono", errors.cvc && "border-clay")}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="note" className="field-label">
                  {m.checkout.note}
                </label>
                <textarea
                  id="note"
                  rows={2}
                  value={form.note}
                  onChange={(event) => set("note", event.target.value)}
                  className="field resize-none"
                />
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">{m.checkout.secure}</p>
          </section>
        </div>

        <aside className="h-fit border border-ink-line p-5 lg:sticky lg:top-28">
          <h2 className="eyebrow text-ink-soft">{m.checkout.summary}</h2>
          <ul className="mt-4 space-y-3">
            {detailed.map(({ line, product }) => (
              <li key={line.id} className="flex gap-3">
                <img src={product.images[0]} alt="" className="h-16 w-14 shrink-0 object-cover" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[12.5px] font-semibold uppercase">{product.name}</p>
                  <p className="mono text-[10.5px] text-ink-soft">
                    US {line.size} · ×{line.qty}
                  </p>
                </div>
                <span className="mono text-[12px]">{fmt(product.price * line.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2 border-t border-ink-line pt-4 text-[13px]">
            <div className="flex justify-between">
              <dt className="text-ink-soft">{m.cart.subtotal}</dt>
              <dd className="mono">{fmt(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-soft">
                  {m.cart.discount} {promo ? `(${promo})` : ""}
                </dt>
                <dd className="mono">−{fmt(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-soft">{m.cart.shipping}</dt>
              <dd className="mono">{shippingCost === 0 ? m.cart.free : fmt(shippingCost)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink-line pt-3 text-[15px] font-semibold">
              <dt>{m.cart.total}</dt>
              <dd className="mono">{fmt(grandTotal)}</dd>
            </div>
          </dl>

          <button type="submit" disabled={placing} className="btn btn-primary mt-5 w-full">
            {placing ? m.checkout.placing : m.checkout.placeOrder}
            {!placing && <IconArrowRight size={16} />}
          </button>
          <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">{m.checkout.terms}</p>
          <Link
            to="/cart"
            className="mt-3 block text-center text-[11px] uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
          >
            {m.checkout.backToCart}
          </Link>
          <p className="mt-3 text-center text-[10.5px] text-ink-soft">
            {m.cart.items(count)} · {m.misc.currency}
          </p>
        </aside>
      </form>
    </div>
  );
}
