import { SITE, absoluteUrl } from "./site";
import { PLANS } from "../components/landing/data";
import { MARKETS, defaultMarket } from "./markets";
import { EN } from "./i18n";
import { priceCurrency } from "./locale";

// schema.org JSON-LD for the landing page. Kept to facts shown on the page:
// no ratings or reviews are marked up, since the design's figures are
// placeholders and self-published review markup is ignored by Google.

// Who runs the site. Google uses it for the brand's knowledge panel and
// logo in search results. Social profiles (sameAs) are added once
// SITE.sameAs lists them.
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: SITE.brand,
    alternateName: "The Snap Capsule",
    url: absoluteUrl("/"),
    description: SITE.about,
    ...(SITE.logo
      ? {
          logo: {
            "@type": "ImageObject",
            "@id": absoluteUrl("/#logo"),
            url: absoluteUrl(SITE.logo),
            width: 512,
            height: 512,
            caption: SITE.brand,
          },
          image: { "@id": absoluteUrl("/#logo") },
        }
      : {}),
    email: SITE.email,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: SITE.email,
        url: absoluteUrl("/"),
        areaServed: "Worldwide",
        availableLanguage: ["English"],
      },
    ],
    areaServed: "Worldwide",
    ...(SITE.sameAs.length ? { sameAs: SITE.sameAs } : {}),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE.name,
    url: absoluteUrl("/"),
    // Every language the site is published in (one entry per language).
    inLanguage: [...new Set(MARKETS.map((m) => m.language))],
    publisher: { "@id": absoluteUrl("/#organization") },
  };
}

// Offers in the market's currency (INR until the market has its own price),
// so each market page tells Google its local price.
export function productLd(market = defaultMarket(), messages = EN) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": absoluteUrl("/#event-capsule"),
    name: "Event Capsule",
    description: messages.meta.productDescription,
    image: absoluteUrl(SITE.ogImage),
    brand: { "@type": "Brand", name: SITE.brand },
    offers: PLANS.map((p, i) => {
      const plan = messages.plans.items[i];
      const currency = priceCurrency(p.prices, market);
      const price = p.prices[currency].toFixed(2);
      return {
      "@type": "Offer",
      name: `${plan.name} ${plan.variant}`,
      price,
      priceCurrency: currency,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`${market.path === "/" ? "" : market.path}/#plans`),
      ...(market.country ? { eligibleRegion: { "@type": "Country", name: market.name, identifier: market.country } } : {}),
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price,
        priceCurrency: currency,
        billingDuration: 1,
        billingIncrement: 1,
        unitCode: "ANN",
      },
      };
    }),
  };
}

// The page's questions and answers, in its language. Null if there are none.
export function faqLd(messages = EN) {
  const answered = messages.faq.items.filter((f) => f.q && f.a);
  if (!answered.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: answered.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function landingPageLd(market = defaultMarket(), messages = EN) {
  const faq = faqLd(messages);
  if (faq) faq.inLanguage = market.lang;
  return [organizationLd(), websiteLd(), productLd(market, messages), faq].filter(Boolean);
}

// The wedding page (/weddings): who runs the site, the plans in the
// visitor's currency, its FAQ, and its place in the site.
export function weddingsPageLd(market, messages) {
  const faq = faqLd(messages);
  if (faq) faq.inLanguage = "en";
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE.brand, item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Weddings", item: absoluteUrl("/weddings") },
    ],
  };
  return [organizationLd(), websiteLd(), productLd({ ...market, path: "/weddings" }, messages), faq, breadcrumb].filter(Boolean);
}

// Guide pages (/guides/<slug>): the article itself, its place in the site
// (breadcrumb shown in Google instead of the bare URL) and its FAQ.
export function guideLd(guide) {
  const url = absoluteUrl(guide.path);
  const org = { "@type": "Organization", name: SITE.brand, url: absoluteUrl("/") };
  const blocks = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      inLanguage: "en",
      datePublished: guide.published,
      dateModified: guide.updated,
      mainEntityOfPage: url,
      image: absoluteUrl(SITE.ogImage),
      author: org,
      publisher: SITE.logo ? { ...org, logo: { "@type": "ImageObject", url: absoluteUrl(SITE.logo) } } : org,
      ...(guide.keywords.length ? { keywords: guide.keywords.join(", ") } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE.brand, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Guides", item: absoluteUrl("/guides") },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
  ];
  if (guide.faq.length) {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: guide.faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answerText },
      })),
    });
  }
  return blocks;
}
