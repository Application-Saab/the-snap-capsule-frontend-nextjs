// Markets: one page per country (thesnapcapsule.com/in, /us, /gb, /au, /ca, /ae) plus
// the international page at "/". Every market page uses the same template;
// this list decides the address, language tags, currency and date format.
//
// Adding a market: add an entry here (and a flag in public/flags/<COUNTRY>.svg).
// Its page, hreflang links, sitemap entry and footer link appear automatically.
// For a new language (e.g. German at /de), the page text must be translated
// first: an untranslated page would hurt SEO.
//
// Fields:
//   path      address of the market's home page
//   country   ISO country code (null for the international page)
//   name      shown in the country selector and footer
//   short     added to the page title ("… | Snap Capsule UK")
//   lang      <html lang> and the language of the page text
//   hreflang  tells Google which searchers the page is for ("x-default" = everyone else)
//   locale    Intl format for dates and prices (e.g. 5 December 2026 vs December 5, 2026)
//   currency  price currency; falls back to INR until PLANS has a price in it
//   ogLocale  Open Graph locale for link previews
//   taxNote   shown next to prices where consumer prices must include tax

export const MARKETS = [
  {
    id: "intl",
    path: "/",
    country: null,
    name: "International",
    short: null,
    flag: "INTL",
    lang: "en",
    hreflang: "x-default",
    locale: "en-US",
    currency: "USD",
    ogLocale: "en_US",
  },
  {
    id: "in",
    path: "/in",
    country: "IN",
    name: "India",
    short: "India",
    flag: "IN",
    lang: "en-IN",
    hreflang: "en-IN",
    locale: "en-IN",
    currency: "INR",
    ogLocale: "en_IN",
  },
  {
    id: "us",
    path: "/us",
    country: "US",
    name: "United States",
    short: "USA",
    flag: "US",
    lang: "en-US",
    hreflang: "en-US",
    locale: "en-US",
    currency: "USD",
    ogLocale: "en_US",
  },
  {
    id: "gb",
    path: "/gb",
    country: "GB",
    name: "United Kingdom",
    short: "UK",
    flag: "GB",
    lang: "en-GB",
    hreflang: "en-GB",
    locale: "en-GB",
    currency: "GBP",
    ogLocale: "en_GB",
    taxNote: "incl. VAT",
  },
  {
    id: "au",
    path: "/au",
    country: "AU",
    name: "Australia",
    short: "Australia",
    flag: "AU",
    lang: "en-AU",
    hreflang: "en-AU",
    locale: "en-AU",
    currency: "AUD",
    ogLocale: "en_AU",
    taxNote: "incl. GST",
  },
  {
    id: "ca",
    path: "/ca",
    country: "CA",
    name: "Canada",
    short: "Canada",
    flag: "CA",
    lang: "en-CA",
    hreflang: "en-CA",
    locale: "en-CA",
    currency: "CAD",
    ogLocale: "en_CA",
  },
  {
    id: "ae",
    path: "/ae",
    country: "AE",
    name: "United Arab Emirates",
    short: "UAE",
    flag: "AE",
    lang: "en-AE",
    hreflang: "en-AE",
    locale: "en-AE",
    currency: "AED",
    ogLocale: "en_AE",
  },
];

export const DEFAULT_MARKET_ID = "intl";

/** Cookie that remembers the market a visitor picked (selector or banner). */
export const MARKET_COOKIE = "sc_market";

/** Every market page as hreflang alternates, for <head> and the sitemap. */
export const marketAlternates = (absoluteUrl) =>
  MARKETS.map((m) => ({ hreflang: m.hreflang, href: absoluteUrl(m.path) }));

export const findMarket = (id) => MARKETS.find((m) => m.id === id) || null;
export const defaultMarket = () => findMarket(DEFAULT_MARKET_ID);
/** Market pages other than "/" (used for /[market] routes). */
export const COUNTRY_MARKETS = MARKETS.filter((m) => m.id !== DEFAULT_MARKET_ID);
/** The market page for a country code ("DE" → null until Germany has a page). */
export const marketForCountry = (country) => (country && COUNTRY_MARKETS.find((m) => m.country === country)) || null;

/**
 * The data a page needs about its market, safe to pass as page props
 * (plain values only).
 */
export const marketProps = (market) => ({ ...market });

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Remembers the visitor's market choice in the browser. */
export function rememberMarket(id) {
  if (typeof document === "undefined" || !findMarket(id)) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${MARKET_COOKIE}=${id}; path=/; max-age=${ONE_YEAR}; SameSite=Lax${secure}`;
}
