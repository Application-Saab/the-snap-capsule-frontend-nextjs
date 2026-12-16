import GuideArticle from "../../components/guides/GuideArticle";
import { getAllGuides, getGuide, guideCard } from "../../lib/guides.server";
import { defaultMarket, marketProps } from "../../lib/markets";
import { loadMessages } from "../../lib/messages.server";
import { guideLd } from "../../lib/structuredData";
import { robotsMeta } from "../../lib/site";

// /guides/<slug>: built once at `npm run build` from content/guides/<slug>.md
// (a new or edited guide needs a rebuild, like any code change).
export async function getStaticPaths() {
  return { paths: getAllGuides().map((g) => ({ params: { slug: g.slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const guide = getGuide(params.slug);
  if (!guide) return { notFound: true };
  const all = getAllGuides();
  // Related guides named in the file first, then the newest others, up to 3.
  const named = guide.related.map((s) => all.find((g) => g.slug === s)).filter(Boolean);
  const others = all.filter((g) => g.slug !== guide.slug && !named.includes(g));
  const related = [...named, ...others].slice(0, 3).map(guideCard);
  return {
    props: {
      guide,
      related,
      jsonLd: guideLd(guide),
      robots: robotsMeta(),
      market: marketProps(defaultMarket()),
      messages: loadMessages("en"),
    },
  };
}

export default GuideArticle;
