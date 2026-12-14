import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { trackEvent } from "../lib/analytics";
import { fmt } from "../lib/i18n";
import { useLocale } from "../lib/locale";
import { MARKETS, rememberMarket } from "../lib/markets";

const flagSrc = (market) => `/flags/${market.flag}.svg`;

// Country selector in the header: each option is a link to that market's
// page (/ = English, /in, /de, /jp…; see lib/markets.js). The choice is remembered
// (sc_market cookie) so "/" opens it next time, and counted in Google
// Analytics as market_change.
export default function MarketSwitcher({ className = "" }) {
  const { market, messages } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const buttonRef = useRef(null);
  const listId = useId();

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        if (buttonRef.current) buttonRef.current.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // On open, move focus to the current market's link.
  useEffect(() => {
    if (!open || !listRef.current) return;
    const current = listRef.current.querySelector('[aria-current="page"]') || listRef.current.querySelector("a");
    if (current) current.focus();
  }, [open]);

  function onListKeyDown(e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const links = Array.from(listRef.current.querySelectorAll("a"));
    const i = links.indexOf(document.activeElement);
    const next = e.key === "ArrowDown" ? Math.min(i + 1, links.length - 1) : Math.max(i - 1, 0);
    links[next].focus();
  }

  function choose(target) {
    rememberMarket(target.id);
    if (target.id !== market.id) trackEvent("market_change", { market: target.id, from: "switcher" });
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={`notranslate relative ${className}`} translate="no">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={fmt(messages.market.selectorLabel, { country: market.name })}
        className="flex h-9 max-w-[170px] items-center gap-1.5 rounded-full border border-brand/30 bg-white pl-2 pr-2 font-inter text-[13px] font-medium text-brand-ink outline-none transition hover:border-brand focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20 sm:max-w-[230px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={flagSrc(market)} alt="" width={20} height={14} className="h-[14px] w-5 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" />
        <span className="truncate">{market.name}</span>
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open ? (
        <nav aria-label={messages.market.chooseCountry}>
          <ul
            ref={listRef}
            id={listId}
            onKeyDown={onListKeyDown}
            className="absolute end-0 top-11 z-40 max-h-[70vh] w-64 overflow-y-auto rounded-xl border border-black/5 bg-white py-1 shadow-lg"
          >
            {MARKETS.map((m) => {
              const selected = m.id === market.id;
              return (
                <li key={m.id}>
                  <Link
                    href={m.path}
                    onClick={() => choose(m)}
                    aria-current={selected ? "page" : undefined}
                    hrefLang={m.lang === "en" ? undefined : m.lang}
                    className={`flex items-center gap-2.5 px-3 py-2 font-inter text-[14px] text-brand-ink outline-none hover:bg-brand/10 focus-visible:bg-brand/10 ${
                      selected ? "font-semibold" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={flagSrc(m)} alt="" width={20} height={14} className="h-[14px] w-5 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" />
                    <span className="flex-1">{m.name}</span>
                    {m.country ? <span className="font-inter text-[11px] text-black/40">{m.currency}</span> : null}
                    {selected ? (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                        <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
