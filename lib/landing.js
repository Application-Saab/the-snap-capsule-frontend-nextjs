// Server-side props for the market pages ("/" and /[market]); see
// components/landing/LandingPage. Rendered on every request, including the
// signed-in user (from the session cookie via GET /api/auth/me) and the
// banner suggesting the visitor's own country page.
import { fetchCurrentUser, getSessionToken } from "./auth";
import { suggestedMarket } from "./geo";
import { marketProps } from "./markets";
import { robotsMeta } from "./site";
import { landingPageLd } from "./structuredData";
import { PLANS } from "../components/landing/data";

// True when every plan has a price in the market's own currency.
const hasLocalPrices = (market) => PLANS.every((p) => p.prices[market.currency] !== undefined);

export async function landingPageProps({ req, res }, market) {
  const token = getSessionToken(req);
  const user = token ? await fetchCurrentUser(token) : null;
  const suggested = suggestedMarket(req, market);
  // Depends on the visitor's cookies and country, so never shared via a cache.
  res.setHeader("Cache-Control", "private, no-cache");
  res.setHeader("Vary", "Cookie");
  return {
    props: {
      market: marketProps(market),
      suggested: suggested ? { ...marketProps(suggested), localPrices: hasLocalPrices(suggested) } : null,
      jsonLd: landingPageLd(market),
      robots: robotsMeta(),
      // Only what the page needs (customerId for Create Capsule).
      user: user ? { id: user.id, name: user.name || null, email: user.email || null } : null,
    },
  };
}
