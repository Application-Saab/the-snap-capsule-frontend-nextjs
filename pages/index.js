import LandingPage from "../components/landing/LandingPage";
import { landingPageProps } from "../lib/landing";
import { countryFromRequest, marketFromCookie } from "../lib/geo";
import { defaultMarket, marketForCountry } from "../lib/markets";

// "/": sends each visitor to their own country's page.
//  1. A country they picked before (sc_market cookie, set by the country
//     menu) wins, including "English", which keeps them here.
//  2. Otherwise their country from the IP address: a visitor from Germany
//     goes to /de, from India to /in, and so on.
//  3. A country without its own page stays here, on the English page.
//
// Only "/" redirects; the country pages never do, so every one of them can be
// crawled and indexed. "/" is the hreflang x-default, which Google allows to
// be a page that redirects by location. Search engines get the same redirect
// as people from their country (no special treatment of crawlers). The
// redirect is temporary (307) because it depends on the visitor.
export async function getServerSideProps(context) {
  const saved = marketFromCookie(context.req);
  if (saved) {
    if (saved.path !== "/") return { redirect: { destination: saved.path, permanent: false } };
    return landingPageProps(context, defaultMarket());
  }
  const local = marketForCountry(countryFromRequest(context.req));
  if (local && local.path !== "/") {
    // Keep ?utm_source=… and similar on the way, for Google Analytics.
    const query = context.resolvedUrl.includes("?") ? context.resolvedUrl.slice(context.resolvedUrl.indexOf("?")) : "";
    return { redirect: { destination: local.path + query, permanent: false } };
  }
  return landingPageProps(context, defaultMarket());
}

export default LandingPage;
