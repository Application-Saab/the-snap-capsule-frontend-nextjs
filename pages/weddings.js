import LandingPage from "../components/landing/LandingPage";
import { weddingsPageProps } from "../lib/weddings.server";

// /weddings: the wedding photo sharing page (components/weddings), one
// global English page. Text: locales/pages/weddings.json.
export async function getServerSideProps(context) {
  return weddingsPageProps(context);
}

export default LandingPage;
