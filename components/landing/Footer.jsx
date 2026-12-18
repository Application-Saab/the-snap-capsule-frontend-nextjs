import Link from "next/link";
import { useLocale } from "../../lib/locale";
import { MARKETS, rememberMarket } from "../../lib/markets";

// Footer with a plain link to every market page, so search engines can find
// and crawl them all (the header selector only shows its links when opened).
export default function Footer() {
  const { market, messages } = useLocale();
  return (
    <footer className="border-t border-black/5 bg-[#fbf8fd]">
      <div className="mx-auto w-full max-w-[780px] px-4 py-6">
        <nav aria-label={messages.market.aroundTheWorld}>
          <p className="font-inter text-[12px] font-semibold uppercase tracking-wide text-black/50">{messages.market.aroundTheWorld}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {MARKETS.map((m) => (
              <li key={m.id}>
                <Link
                  href={m.path}
                  onClick={() => rememberMarket(m.id)}
                  aria-current={m.id === market.id ? "page" : undefined}
                  hrefLang={m.lang === "en" ? undefined : m.lang}
                  className={`flex items-center gap-1.5 font-inter text-[13px] text-brand-ink hover:text-brand ${
                    m.id === market.id ? "font-semibold" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/flags/${m.flag}.svg`} alt="" width={18} height={12} className="h-3 w-[18px] rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" />
                  {m.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {/* Guides and the wedding page are in English; one link from every page helps them get found. */}
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/guides" hrefLang={market.language === "en" ? undefined : "en"} className="font-inter text-[13px] font-semibold text-brand hover:underline">
            {messages.market.guides} →
          </Link>
          <Link href="/weddings" hrefLang={market.language === "en" ? undefined : "en"} className="font-inter text-[13px] font-semibold text-brand hover:underline">
            {messages.market.weddings} →
          </Link>
        </p>
        <p className="mt-5 font-inter text-[12px] text-black/50">© {new Date().getFullYear()} Snap Capsule</p>
      </div>
    </footer>
  );
}
