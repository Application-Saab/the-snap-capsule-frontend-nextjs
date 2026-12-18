import { absoluteUrl } from "../lib/site";
import { MARKETS, marketAlternates } from "../lib/markets";
import { getAllGuides } from "../lib/guides.server";

// Add new public pages here as the site grows.
// Set `lastmod` (YYYY-MM-DD) to the date the page content last really changed.
// Update it only when you edit the page. Do not use today's date automatically.
// Every market's home page (/, /in, /us…) is listed, each with the others as
// hreflang alternates, so search engines find all of them at once.
//
// Each country page has its own date, so search engines re-crawl only the
// page that changed. When you add or edit a country's own text
// (locales/markets/<id>.json), set that country's date here. Countries not
// listed use the default date.
const MARKET_PAGES_DEFAULT_LASTMOD = "2026-12-14";
const MARKET_PAGES_LASTMOD = {
  us: "2026-12-16", // US content, competitor table and FAQs (PR #34, #35)
};
const PAGES = MARKETS.map((m) => ({
  path: m.path,
  lastmod: MARKET_PAGES_LASTMOD[m.id] || MARKET_PAGES_DEFAULT_LASTMOD,
  alternates: true,
}));

// Escape characters that are not allowed raw inside XML text.
function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildSitemap() {
  // For dynamic pages (blog posts, products), fetch them here and append:
  //   const posts = await getAllPosts();
  //   const dynamic = posts.map((p) => ({
  //     path: `/blog/${p.slug}`,
  //     lastmod: p.updatedAt.slice(0, 10),
  //   }));
  //   const all = [...PAGES, ...dynamic];
  // (make buildSitemap async and await it in getServerSideProps)
  // Guides (content/guides/*.md): the list page and each guide, dated by
  // the guide's own `updated` date.
  const guides = getAllGuides();
  const guidePages = guides.length
    ? [{ path: "/guides", lastmod: guides[0].updated }, ...guides.map((g) => ({ path: g.path, lastmod: g.updated }))]
    : [];
  const all = [...PAGES, ...guidePages];

  const urls = all
    .map((p) => {
      const lastmod = p.lastmod ? `\n    <lastmod>${escapeXml(p.lastmod)}</lastmod>` : "";
      const alternates = p.alternates
        ? marketAlternates(absoluteUrl)
            .map((a) => `\n    <xhtml:link rel="alternate" hreflang="${escapeXml(a.hreflang)}" href="${escapeXml(a.href)}"/>`)
            .join("")
        : "";
      return `  <url>\n    <loc>${escapeXml(absoluteUrl(p.path))}</loc>${lastmod}${alternates}\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

// Rendered on the server at /sitemap.xml.
export async function getServerSideProps({ res }) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.write(buildSitemap());
  res.end();
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
