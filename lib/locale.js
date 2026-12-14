import { createContext, useContext, useMemo } from "react";
import { defaultMarket } from "./markets";
import { EN } from "./i18n";

// The page's market (lib/markets.js) and its text (locales/*.json), shared
// with the whole app so text, prices and dates follow it. Market pages pass
// `market` and `messages` as page props; other pages get the visitor's saved
// market (or the international default) and English text.
const LocaleContext = createContext(null);

export function LocaleProvider({ market, messages, children }) {
  const value = useMemo(() => ({ market: market || defaultMarket(), messages: messages || EN }), [market, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** The current page's text (locales/<language>.json). */
export function useMessages() {
  const ctx = useContext(LocaleContext);
  return ctx ? ctx.messages : EN;
}

/** { market, messages, formatDate, formatPrice } for the current page. */
export function useLocale() {
  const ctx = useContext(LocaleContext);
  const market = (ctx && ctx.market) || defaultMarket();
  return {
    market,
    messages: (ctx && ctx.messages) || EN,
    formatDate: (isoDate) => formatDate(isoDate, market.locale),
    formatPrice: (prices) => formatPrice(prices, market),
  };
}

/** "2026-12-05" → "5 December 2026" / "December 5, 2026" … (UTC, so the day never shifts). */
export function formatDate(isoDate, locale) {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    date,
  );
}

/** The currency a price list is shown in for a market: its own, or INR until it has a price. */
export const priceCurrency = (prices, market) => (prices[market.currency] !== undefined ? market.currency : "INR");

/**
 * Price for the market's currency from `prices` ({ INR: 199, USD: 2.99, … }).
 * Falls back to INR while a currency has no price yet. INR keeps the
 * "₹199/-" style; markets with a taxNote add it (e.g. "£2.49 incl. VAT").
 */
export function formatPrice(prices, market) {
  const currency = priceCurrency(prices, market);
  const amount = prices[currency];
  const locale = currency === market.currency ? market.locale : "en-IN";
  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
  if (currency === "INR") return `${formatted}/-`;
  return market.taxNote ? `${formatted} ${market.taxNote}` : formatted;
}
