// Server-side props for the wedding page (/weddings): one global English
// page, with plan prices in the visitor's currency.
import { fetchCurrentUser, getSessionToken } from "./auth";
import { countryFromRequest, marketFromCookie } from "./geo";
import { defaultMarket, findMarket, marketForCountry, marketProps } from "./markets";
import { loadPageMessages } from "./messages.server";
import { robotsMeta } from "./site";
import { weddingsPageLd } from "./structuredData";
import { PLANS } from "../components/landing/data";

const hasPrices = (m) => m && PLANS.every((p) => p.prices[m.currency] !== undefined);

// The page stays English; only the currency (and number format) follows the
// visitor: their saved country, else their country from the IP address,
// else US dollars. Search engines (no cookie, mostly US addresses) see USD.
export function weddingsMarket(req) {
  const visitor = marketFromCookie(req) || marketForCountry(countryFromRequest(req));
  const priced = hasPrices(visitor) && visitor.id !== "en" ? visitor : findMarket("us");
  // English number format and tax note on this English page ("€2.99 incl.
  // VAT", not "2,99 € inkl. MwSt.").
  return {
    ...defaultMarket(),
    currency: priced.currency,
    locale: priced.language === "en" ? priced.locale : `en-${priced.country}`,
    ...(priced.taxNote ? { taxNote: "incl. VAT" } : {}),
  };
}

export async function weddingsPageProps({ req, res }) {
  const token = getSessionToken(req);
  const user = token ? await fetchCurrentUser(token) : null;
  const market = weddingsMarket(req);
  const messages = loadPageMessages("weddings");
  // Prices depend on the visitor's country, so never shared via a cache.
  res.setHeader("Cache-Control", "private, no-cache");
  res.setHeader("Vary", "Cookie");
  return {
    props: {
      page: "weddings",
      market: marketProps(market),
      messages,
      suggested: null,
      jsonLd: weddingsPageLd(market, messages),
      robots: robotsMeta(),
      user: user ? { id: user.id, name: user.name || null, email: user.email || null } : null,
    },
  };
}
