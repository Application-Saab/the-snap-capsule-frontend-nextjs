// Markets: one page per country (thesnapcapsule.com/in, /us, /gb, /au, /ca,
// /ae, /de, /fr, /es, /it, /jp) plus
// the default English page at "/". Every market page uses the same template;
// this list decides the address, language tags, currency and date format.
//
// Adding a market: add an entry here (and a flag in public/flags/<COUNTRY>.svg).
// Its page, hreflang links, sitemap entry and footer link appear automatically.
// A new language also needs locales/<language>.json with every text
// translated (run `npm run i18n:check`): an untranslated page hurts SEO.
//
// Fields:
//   path      address of the market's home page
//   country   ISO country code (null for the default English page)
//   name      shown in the country selector and footer
//   short     added to the page title ("… | Snap Capsule UK")
//   lang      <html lang>
//   language  which locales/<language>.json the page text comes from
//   hreflangs tell Google which searchers the page is for ("x-default" = everyone else)
//   locale    Intl format for dates and prices (e.g. 5 December 2026 vs December 5, 2026)
//   currency  price currency; falls back to INR until PLANS has a price in it
//   ogLocale  Open Graph locale for link previews
//   taxNote   shown next to prices where consumer prices must include tax

export const MARKETS = [
  {
    // Default page: English, ₹ prices, shown as "English" in the selector.
    id: "en",
    path: "/",
    country: null,
    name: "English",
    short: null,
    flag: "INTL",
    lang: "en",
    language: "en",
    hreflangs: ["x-default", "en"],
    locale: "en-IN",
    currency: "INR",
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
    language: "en",
    hreflangs: ["en-IN"],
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
    language: "en",
    hreflangs: ["en-US"],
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
    language: "en",
    hreflangs: ["en-GB"],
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
    language: "en",
    hreflangs: ["en-AU"],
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
    language: "en",
    hreflangs: ["en-CA"],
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
    language: "en",
    hreflangs: ["en-AE"],
    locale: "en-AE",
    currency: "AED",
    ogLocale: "en_AE",
  },
  // Translated markets: text in locales/<language>.json. Each also serves
  // its plain language (e.g. "de" for German speakers in Austria).
  {
    id: "de",
    path: "/de",
    country: "DE",
    name: "Deutschland",
    short: "Deutschland",
    flag: "DE",
    lang: "de-DE",
    language: "de",
    hreflangs: ["de-DE", "de"],
    locale: "de-DE",
    currency: "EUR",
    ogLocale: "de_DE",
    taxNote: "inkl. MwSt.",
  },
  {
    id: "fr",
    path: "/fr",
    country: "FR",
    name: "France",
    short: "France",
    flag: "FR",
    lang: "fr-FR",
    language: "fr",
    hreflangs: ["fr-FR", "fr"],
    locale: "fr-FR",
    currency: "EUR",
    ogLocale: "fr_FR",
    taxNote: "TTC",
  },
  {
    id: "es",
    path: "/es",
    country: "ES",
    name: "España",
    short: "España",
    flag: "ES",
    lang: "es-ES",
    language: "es",
    hreflangs: ["es-ES", "es"],
    locale: "es-ES",
    currency: "EUR",
    ogLocale: "es_ES",
    taxNote: "IVA incluido",
  },
  {
    id: "it",
    path: "/it",
    country: "IT",
    name: "Italia",
    short: "Italia",
    flag: "IT",
    lang: "it-IT",
    language: "it",
    hreflangs: ["it-IT", "it"],
    locale: "it-IT",
    currency: "EUR",
    ogLocale: "it_IT",
    taxNote: "IVA inclusa",
  },
  {
    id: "jp",
    path: "/jp",
    country: "JP",
    name: "日本",
    short: "日本",
    flag: "JP",
    lang: "ja-JP",
    language: "ja",
    hreflangs: ["ja-JP", "ja"],
    locale: "ja-JP",
    currency: "JPY",
    ogLocale: "ja_JP",
    taxNote: "税込",
  },
];

export const DEFAULT_MARKET_ID = "en";

/** Cookie that remembers the market a visitor picked (selector or banner). */
export const MARKET_COOKIE = "sc_market";

/** Every market page as hreflang alternates, for <head> and the sitemap. */
export const marketAlternates = (absoluteUrl) =>
  MARKETS.flatMap((m) => m.hreflangs.map((hreflang) => ({ hreflang, href: absoluteUrl(m.path) })));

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
