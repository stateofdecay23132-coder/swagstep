import { useLang } from "../i18n";
import { Btn } from "../components/ui";

export function NotFound() {
  const { m } = useLang();
  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-[clamp(5rem,18vw,12rem)] font-extrabold uppercase leading-none tracking-[-0.05em] text-ink/10">
        404
      </p>
      <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold uppercase tracking-[-0.03em]">
        {m.notFound.title}
      </h1>
      <p className="mt-3 max-w-sm text-sm text-ink-soft">{m.notFound.copy}</p>
      <Btn to="/shop" className="mt-7">
        {m.notFound.cta}
      </Btn>
    </div>
  );
}
