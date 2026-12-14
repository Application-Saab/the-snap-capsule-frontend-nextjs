import LandingPage from "../components/landing/LandingPage";
import { landingPageProps } from "../lib/landing";
import { marketFromCookie } from "../lib/geo";
import { defaultMarket } from "../lib/markets";

// "/": the international page (hreflang x-default), in English with USD
// (INR until USD prices are set). A visitor who picked a country page before
// (sc_market cookie) goes straight there. Nobody is redirected by IP, so
// search engines always see this page; visitors from a country with its own
// page see a banner suggesting it instead.
export async function getServerSideProps(context) {
  const saved = marketFromCookie(context.req);
  if (saved && saved.path !== "/") {
    return { redirect: { destination: saved.path, permanent: false } };
  }
  return landingPageProps(context, defaultMarket());
}

export default LandingPage;
