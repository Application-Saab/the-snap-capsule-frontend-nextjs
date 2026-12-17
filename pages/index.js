import LandingPage from "../components/landing/LandingPage";
import { landingPageProps } from "../lib/landing";
import { marketFromCookie } from "../lib/geo";
import { defaultMarket } from "../lib/markets";

// "/": the global English page.
//  1. A country the visitor picked before (sc_market cookie, set by the
//     country menu or the banner) still opens that country's page. Only
//     people who chose a country have this cookie; search engines never do.
//  2. Everyone else sees this page. When their country (from the IP address)
//     has its own page, MarketBanner suggests it ("Visiting from the US? …")
//     instead of redirecting.
//
// No redirect by IP address: Googlebot crawls mostly from the US, and an
// automatic redirect from "/" to "/us" made Google treat "/" as the main page
// and "/us" as its duplicate ("Duplicate, Google chose different canonical
// than user"), so /us was not indexed. Without the redirect, "/" and every
// country page can each be crawled and indexed on its own.
export async function getServerSideProps(context) {
  const saved = marketFromCookie(context.req);
  if (saved && saved.path !== "/") {
    return { redirect: { destination: saved.path, permanent: false } };
  }
  return landingPageProps(context, defaultMarket());
}

export default LandingPage;
