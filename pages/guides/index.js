import Header from "../../components/landing/Header";
import Footer from "../../components/landing/Footer";
import Seo from "../../components/Seo";
import GuideCard from "../../components/guides/GuideCard";
import { getAllGuides, guideCard } from "../../lib/guides.server";
import { defaultMarket, marketProps } from "../../lib/markets";
import { loadMessages } from "../../lib/messages.server";
import { SITE, absoluteUrl, robotsMeta } from "../../lib/site";

const TITLE = "Wedding & Event Photo Sharing Guides | Snap Capsule";
const DESCRIPTION =
  "Practical guides to sharing photos at weddings and events: QR codes for photo uploads, collecting guest photos, face recognition and more.";

export async function getStaticProps() {
  const guides = getAllGuides().map(guideCard);
  return {
    props: {
      guides,
      robots: robotsMeta(),
      market: marketProps(defaultMarket()),
      messages: loadMessages("en"),
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Snap Capsule guides",
          description: DESCRIPTION,
          url: absoluteUrl("/guides"),
          inLanguage: "en",
          isPartOf: { "@type": "WebSite", name: SITE.name, url: absoluteUrl("/") },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(g.path), name: g.title })),
          },
        },
      ],
    },
  };
}

// /guides: every guide, newest first.
export default function GuidesIndex({ guides, robots, jsonLd }) {
  return (
    <>
      <Seo robots={robots} title={TITLE} description={DESCRIPTION} path="/guides" jsonLd={jsonLd} />
      <Header />
      <main className="mx-auto w-full max-w-[780px] px-4 pb-12 pt-4">
        <p className="font-inter text-[12.5px] text-black/50">Snap Capsule › Guides</p>
        <h1 className="mt-3 font-poppins text-[26px] font-bold leading-[1.2] text-brand-ink sm:text-[32px]">Wedding & Event Photo Sharing Guides</h1>
        <p className="mt-2 max-w-[620px] font-inter text-[15px] leading-[1.6] text-body">
          Practical guides for collecting and sharing photos at weddings, family functions, parties and events.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {guides.map((g) => (
            <li key={g.slug}><GuideCard guide={g} /></li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
