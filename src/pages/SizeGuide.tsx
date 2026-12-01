import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import { Btn, Label, Reveal } from "../components/ui";
import { IconArrowRight } from "../components/icons";

export function SizeGuide() {
  const { lang } = useLang();

  const sizeRows = [
    { usM: "7.0", usW: "8.5", eu: "40.0", uk: "6.0", cm: "25.0" },
    { usM: "7.5", usW: "9.0", eu: "40.5", uk: "6.5", cm: "25.5" },
    { usM: "8.0", usW: "9.5", eu: "41.0", uk: "7.0", cm: "26.0" },
    { usM: "8.5", usW: "10.0", eu: "42.0", uk: "7.5", cm: "26.5" },
    { usM: "9.0", usW: "10.5", eu: "42.5", uk: "8.0", cm: "27.0" },
    { usM: "9.5", usW: "11.0", eu: "43.0", uk: "8.5", cm: "27.5" },
    { usM: "10.0", usW: "11.5", eu: "44.0", uk: "9.0", cm: "28.0" },
    { usM: "10.5", usW: "12.0", eu: "44.5", uk: "9.5", cm: "28.5" },
    { usM: "11.0", usW: "12.5", eu: "45.0", uk: "10.0", cm: "29.0" },
    { usM: "11.5", usW: "13.0", eu: "45.5", uk: "10.5", cm: "29.5" },
    { usM: "12.0", usW: "13.5", eu: "46.0", uk: "11.0", cm: "30.0" },
    { usM: "13.0", usW: "14.5", eu: "47.0", uk: "12.0", cm: "31.0" },
  ];

  return (
    <div className="shell pb-24 pt-6">
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft">
        <Link to="/" className="hover:text-ink">
          {lang === "ru" ? "Главная" : "Home"}
        </Link>
        <span>/</span>
        <span className="text-ink">{lang === "ru" ? "Размерная сетка" : "Size guide"}</span>
      </nav>

      <div className="mt-8 max-w-2xl">
        <Reveal>
          <Label>{lang === "ru" ? "Таблица соответствия" : "Fitting standard"}</Label>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
            {lang === "ru" ? "Размерная сетка" : "Size guide"}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            {lang === "ru"
              ? "Все модели SWAGSTEP спроектированы по европейской ортопедической колодке. Воспользуйтесь таблицей для точного подбора."
              : "All SWAGSTEP silhouettes are engineered on anatomical European lasts. Use our international conversion chart below."}
          </p>
        </Reveal>
      </div>

      {/* Sizing Table */}
      <div className="mt-12 overflow-x-auto border border-ink-line bg-paper">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-ink bg-paper-dim uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4 font-bold text-ink">US Men</th>
              <th className="py-3 px-4 font-bold text-ink">US Women</th>
              <th className="py-3 px-4 font-bold text-ink">EU</th>
              <th className="py-3 px-4 font-bold text-ink">UK</th>
              <th className="py-3 px-4 font-bold text-ink">CM (Длина стопы)</th>
            </tr>
          </thead>
          <tbody className="mono divide-y divide-ink-line">
            {sizeRows.map((row) => (
              <tr key={row.usM} className="hover:bg-paper-dim/50 transition-colors">
                <td className="py-3 px-4 font-medium">{row.usM}</td>
                <td className="py-3 px-4 text-ink-soft">{row.usW}</td>
                <td className="py-3 px-4 font-bold text-ink">{row.eu}</td>
                <td className="py-3 px-4 text-ink-soft">{row.uk}</td>
                <td className="py-3 px-4 text-ink">{row.cm} cm</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Foot measurement instructions */}
      <div className="mt-16 border-t border-ink-line pt-12">
        <h2 className="font-display text-2xl font-bold uppercase">
          {lang === "ru" ? "Как измерить длину стопы дома" : "How to measure your foot"}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="border border-ink-line p-6 bg-paper">
            <span className="mono text-xs font-semibold text-ink-soft">01</span>
            <h3 className="mt-3 font-display text-base font-bold uppercase">
              {lang === "ru" ? "Лист бумаги и стена" : "Paper & Wall"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {lang === "ru"
                ? "Положите лист бумаги на пол вплотную к ровной стене. Встаньте на него пяткой к стене в обычном носке."
                : "Place a blank paper on hard floor flush against the wall. Stand on it with your heel touching the wall in socks."}
            </p>
          </div>
          <div className="border border-ink-line p-6 bg-paper">
            <span className="mono text-xs font-semibold text-ink-soft">02</span>
            <h3 className="mt-3 font-display text-base font-bold uppercase">
              {lang === "ru" ? "Отметка по пальцу" : "Mark the longest toe"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {lang === "ru"
                ? "Карандашом строго вертикально отметьте крайнюю точку самого длинного пальца стопы."
                : "Hold a pencil upright and mark the tip of your longest toe on the paper."}
            </p>
          </div>
          <div className="border border-ink-line p-6 bg-paper">
            <span className="mono text-xs font-semibold text-ink-soft">03</span>
            <h3 className="mt-3 font-display text-base font-bold uppercase">
              {lang === "ru" ? "Замер и запас" : "Measure & add 0.5 cm"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {lang === "ru"
                ? "Измерьте расстояние от края листа до метки. Добавьте 5 мм свободного хода для комфортного шага."
                : "Measure the distance with a ruler. Add 5mm (0.5cm) to find your optimal CM size in the table above."}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border border-ink-line p-8 bg-paper">
        <div>
          <h3 className="font-display text-xl font-bold uppercase">
            {lang === "ru" ? "Сомневаетесь между двумя размерами?" : "Between two sizes?"}
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            {lang === "ru"
              ? "Позвоните нам или напишите в Telegram — мы подскажем точные нюансы посадки по каждой модели."
              : "Reach out to our fit specialists — we will guide you on the exact volume and arch of each silhouette."}
          </p>
        </div>
        <Btn to="/contact">
          {lang === "ru" ? "Спросить консультанта" : "Ask a specialist"}
          <IconArrowRight size={16} />
        </Btn>
      </div>
    </div>
  );
}
