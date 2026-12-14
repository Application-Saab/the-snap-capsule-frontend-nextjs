import Link from "next/link";
import { useState } from "react";
import { trackEvent } from "../../lib/analytics";
import { rememberMarket } from "../../lib/markets";

/**
 * "Visiting from India? See prices in ₹ on our India page" banner, shown when
 * the visitor's country (from their IP, on the server) has its own page and
 * they haven't picked a market yet. Suggests instead of redirecting, so search
 * engines always see every page. Either choice is remembered (sc_market).
 *
 * The text comes from the server in the suggested market's language
 * (suggested.banner, see lib/landing.js), so a German visitor reads German.
 */
export default function MarketBanner({ current, suggested }) {
  const [hidden, setHidden] = useState(false);
  if (!suggested || !suggested.banner || hidden) return null;
  const { banner } = suggested;

  return (
    <aside className="border-b border-brand/15 bg-brand/5" aria-label={banner.label} lang={suggested.lang}>
      <div className="mx-auto flex w-full max-w-[780px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/flags/${suggested.flag}.svg`} alt="" width={20} height={14} className="h-[14px] w-5 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" />
        <p className="min-w-0 flex-1 font-inter text-[13px] text-brand-ink">{banner.text}</p>
        <Link
          href={suggested.path}
          hrefLang={suggested.lang}
          onClick={() => {
            rememberMarket(suggested.id);
            trackEvent("market_change", { market: suggested.id, from: "banner" });
          }}
          className="rounded-full bg-brand px-3.5 py-1.5 font-inter text-[13px] font-semibold text-white transition hover:bg-[#82467a]"
        >
          {banner.go}
        </Link>
        <button
          type="button"
          onClick={() => {
            rememberMarket(current.id);
            setHidden(true);
          }}
          className="font-inter text-[13px] text-black/60 underline-offset-2 hover:underline"
        >
          {banner.stay}
        </button>
      </div>
    </aside>
  );
}
