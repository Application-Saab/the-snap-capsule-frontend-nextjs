import { Section } from "./shared";
import { PLANS } from "./data";
import { useLocale, useMessages } from "../../lib/locale";

// Sections a country page can add with its own text (locales/markets/<id>.json,
// under "local"). Other pages have no such text, so nothing renders there.

// "All Snap Capsule services": everything the host and guests get, in two
// groups, plus the plans with their real prices (from data.js, so they never
// drift from the Plans section).
export function LocalServices() {
  const { messages, formatPrice } = useLocale();
  const t = messages.local && messages.local.services;
  if (!t) return null;
  return (
    <Section id="services" inner="px-4 pb-2 pt-8">
      <p className="text-center font-inter text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">{t.eyebrow}</p>
      <h2 className="mx-auto mt-2 max-w-[560px] text-center font-poppins text-[20px] font-bold leading-[1.3] text-brand-ink sm:text-[24px]">
        {t.title}
      </h2>
      <p className="mx-auto mt-3 max-w-[600px] text-center font-inter text-[14px] leading-[1.6] text-body">{t.intro}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {t.groups.map((group) => (
          <div key={group.title} className="rounded-[14px] border border-[#eee6f3] bg-[#fbf8fd] p-4">
            <h3 className="font-poppins text-[16px] font-semibold text-brand-ink">{group.title}</h3>
            <ul className="mt-3 space-y-3">
              {group.items.map((item) => (
                <li key={item.name} className="flex gap-2.5">
                  <svg viewBox="0 0 20 20" className="mt-[2px] h-4 w-4 shrink-0 text-brand" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 10.5l4 4 8-9" />
                  </svg>
                  <p className="font-inter text-[13px] leading-[1.5] text-muted">
                    <strong className="font-semibold text-brand-ink">{item.name}.</strong> {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {t.plansTitle ? (
        <div className="mt-4 rounded-[14px] border border-brand/20 p-4">
          <h3 className="font-poppins text-[15px] font-semibold text-brand-ink">{t.plansTitle}</h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {PLANS.map((plan, i) => {
              const copy = messages.plans.items[i];
              return (
                <li key={i} className="font-inter text-[13px] leading-[1.5] text-muted">
                  <strong className="font-semibold text-brand-ink">
                    {copy.variant.replace(/[()]/g, "")}: {formatPrice(plan.prices)}
                  </strong>{" "}
                  · {copy.features.join(" · ")}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </Section>
  );
}

// "One capsule for every function": the celebrations this country's guests
// share photos from (USA: the wedding weekend, showers, parties…).
export function LocalFunctions() {
  const { local } = useMessages();
  const t = local && local.functions;
  if (!t) return null;
  return (
    <Section id="functions" inner="px-4 pb-2 pt-8">
      <p className="text-center font-inter text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">{t.eyebrow}</p>
      <h2 className="mx-auto mt-2 max-w-[560px] text-center font-poppins text-[20px] font-bold leading-[1.3] text-brand-ink sm:text-[24px]">
        {t.title}
      </h2>
      <p className="mx-auto mt-3 max-w-[600px] text-center font-inter text-[14px] leading-[1.6] text-body">{t.intro}</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {t.items.map((item) => (
          <li key={item.name} className="rounded-[12px] border border-[#eee6f3] bg-[#fbf8fd] p-4">
            <h3 className="font-poppins text-[15px] font-semibold text-brand-ink">{item.name}</h3>
            <p className="mt-1 font-inter text-[13px] leading-[1.5] text-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

// "<the usual way> vs Snap Capsule": a plain table (a real <table>, so search
// engines and AI tools can read the comparison row by row). `name` picks the
// table in the country text: "comparison" (default) or "versus" (Snap Capsule
// vs other guest photo sharing sites).
export function LocalComparison({ name = "comparison" }) {
  const { local } = useMessages();
  const t = local && (name === "comparison" ? local.comparison || local.whatsapp : local[name]);
  if (!t) return null;
  const [, colA, colB] = t.headers;
  return (
    <Section id={t.id || "comparison-table"} inner="px-4 pb-2 pt-8">
      <h2 className="mx-auto max-w-[560px] text-center font-poppins text-[20px] font-bold leading-[1.3] text-brand-ink sm:text-[24px]">
        {t.title}
      </h2>
      <p className="mx-auto mt-2 max-w-[520px] text-center font-inter text-[14px] leading-[1.6] text-body">{t.subtitle}</p>
      <div className="mt-5 overflow-hidden rounded-[14px] border border-[#eee6f3]">
        <table className="w-full border-collapse text-left font-inter text-[13px] leading-[1.45] sm:text-[14px]">
          <thead>
            <tr className="bg-[#fbf8fd]">
              <th scope="col" className="w-[26%] p-3">
                <span className="sr-only">{t.headers[0] || t.title}</span>
              </th>
              <th scope="col" className="w-[37%] p-3 font-semibold text-black/60">{colA}</th>
              <th scope="col" className="w-[37%] bg-brand/10 p-3 font-semibold text-brand">{colB}</th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map(([label, a, b]) => (
              <tr key={label} className="border-t border-[#eee6f3] align-top">
                <th scope="row" className="p-3 font-semibold text-brand-ink">{label}</th>
                <td className="p-3 text-black/60">{a}</td>
                <td className="bg-brand/5 p-3 text-brand-ink">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
