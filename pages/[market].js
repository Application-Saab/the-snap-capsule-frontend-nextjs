import LandingPage from "../components/landing/LandingPage";
import { landingPageProps } from "../lib/landing";
import { COUNTRY_MARKETS } from "../lib/markets";

// Country pages: /in, /us, /gb, /au, /ca, /ae (lib/markets.js). Anything else is a 404.
export async function getServerSideProps(context) {
  const market = COUNTRY_MARKETS.find((m) => m.id === context.params.market);
  if (!market) return { notFound: true };
  return landingPageProps(context, market);
}

export default LandingPage;
