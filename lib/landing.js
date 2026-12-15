// Server-side props for the market pages ("/" and /[market]); see
// components/landing/LandingPage. Rendered on every request, including the
// signed-in user (from the session cookie via GET /api/auth/me), the page
// text in the market's language, and the banner suggesting the visitor's
// own country page.
import { fetchCurrentUser, getSessionToken } from "./auth";
import { suggestedMarket } from "./geo";
import { fmt } from "./i18n";
import { marketProps } from "./markets";
import { loadMessages } from "./messages.server";
import { robotsMeta } from "./site";
import { landingPageLd } from "./structuredData";
import { PLANS } from "../components/landing/data";

const CURRENCY_SYMBOL = { INR: "₹", USD: "$", GBP: "£", AUD: "A$", CAD: "C$", AED: "AED", EUR: "€", JPY: "¥" };

// True when every plan has a price in the market's own currency.
const hasLocalPrices = (market) => PLANS.every((p) => p.prices[market.currency] !== undefined);

// The banner's text, written in the SUGGESTED market's language (a German
// visitor on the English page reads German). It only promises local prices
// once that currency has real prices.
function bannerFor(market) {
  const { market: t } = loadMessages(market.language);
  const vars = {
    country: market.name,
    page: market.short || market.name,
    symbol: CURRENCY_SYMBOL[market.currency] || market.currency,
  };
  return {
    label: fmt(t.bannerLabel, vars),
    text: fmt(hasLocalPrices(market) ? t.bannerLocalPrices : t.bannerVisit, vars),
    go: fmt(t.bannerGo, vars),
    stay: fmt(t.bannerStay, vars),
  };
}

export async function landingPageProps({ req, res }, market) {
  const token = getSessionToken(req);
  const user = token ? await fetchCurrentUser(token) : null;
  const suggested = suggestedMarket(req, market);
  const messages = loadMessages(market.language, market.id);
  // Depends on the visitor's cookies and country, so never shared via a cache.
  res.setHeader("Cache-Control", "private, no-cache");
  res.setHeader("Vary", "Cookie");
  return {
    props: {
      market: marketProps(market),
      messages,
      suggested: suggested ? { ...marketProps(suggested), banner: bannerFor(suggested) } : null,
      jsonLd: landingPageLd(market, messages),
      robots: robotsMeta(),
      // Only what the page needs (customerId for Create Capsule).
      user: user ? { id: user.id, name: user.name || null, email: user.email || null } : null,
    },
  };
}
