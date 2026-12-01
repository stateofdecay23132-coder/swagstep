import { Link, useParams } from "react-router-dom";
import { useLang } from "../i18n";
import { loadOrder } from "../lib/orders";
import { byId } from "../data/products";
import { Label } from "../components/ui";
import { IconCheck } from "../components/icons";

export function Success() {
  const { id } = useParams();
  const { m, p, fmt } = useLang();
  const order = id ? loadOrder(id) : null;

  if (!order) {
    return (
      <div className="shell flex min-h-[55vh] flex-col items-center justify-center text-center">
        <p className="font-display text-2xl uppercase">{m.notFound.title}</p>
        <p className="mt-2 text-sm text-ink-soft">{m.notFound.copy}</p>
        <Link to="/shop" className="btn btn-primary mt-6">
          {m.notFound.cta}
        </Link>
      </div>
    );
  }

  const items = order.lines
    .map((line) => ({ line, product: byId(line.productId) }))
    .filter((entry): entry is { line: typeof order.lines[number]; product: NonNullable<ReturnType<typeof byId>> } =>
      Boolean(entry.product),
    );

  return (
    <div className="shell pb-20 pt-10 md:pt-16">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime text-ink">
            <IconCheck size={20} />
          </span>
          <Label>{m.success.title}</Label>
        </div>

        <h1 className="mt-5 font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em]">
          {m.success.title}
        </h1>
        <p className="mt-3 text-[15px] text-ink-soft">{m.success.subtitle}</p>

        <div className="mt-8 grid gap-6 border-y border-ink-line py-6 sm:grid-cols-3">
          <div>
            <p className="eyebrow text-ink-soft">{m.success.orderNumber}</p>
            <p className="mono mt-1 text-[15px]">{order.id}</p>
          </div>
          <div>
            <p className="eyebrow text-ink-soft">{m.success.emailTo}</p>
            <p className="mt-1 truncate text-[13px]">{order.email}</p>
          </div>
          <div>
            <p className="eyebrow text-ink-soft">{m.success.total}</p>
            <p className="mono mt-1 text-[15px]">{fmt(order.total)}</p>
          </div>
        </div>

        <ul className="mt-8 divide-y divide-ink-line">
          {items.map(({ line, product }) => (
            <li key={line.id} className="flex items-center gap-4 py-4">
              <img src={product.images[0]} alt="" className="h-20 w-16 object-cover" loading="lazy" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-[14px] font-semibold uppercase">{product.name}</p>
                <p className="mono text-[11px] text-ink-soft">
                  US {line.size} · ×{line.qty} · {p(product.colors[0].name)}
                </p>
              </div>
              <span className="mono text-[13px]">{fmt(product.price * line.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 border border-ink-line p-5">
          <p className="eyebrow text-ink-soft">{m.success.delivery}</p>
          <p className="mt-1.5 text-[13px]">
            {order.firstName} {order.lastName} · {order.address}, {order.city} {order.zip}, {order.country}
          </p>
          <p className="mt-1 text-[12px] text-ink-soft">
            {order.shipping === "express" ? m.checkout.expressEta : m.checkout.standardEta}
          </p>

          <ol className="mt-5 flex items-center gap-2">
            {m.success.timeline.map((step, index) => (
              <li key={step} className="flex flex-1 items-center gap-2">
                <span
                  className={
                    index === 0
                      ? "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-paper"
                      : "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink/25 text-[10px] text-ink-soft"
                  }
                >
                  {index === 0 ? <IconCheck size={12} /> : index + 1}
                </span>
                <span className="text-[10.5px] uppercase leading-tight tracking-[0.08em] text-ink-soft">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/shop" className="btn btn-primary">
            {m.success.continue}
          </Link>
          <Link to="/" className="btn btn-ghost">
            {m.nav.menu}
          </Link>
        </div>
      </div>
    </div>
  );
}
