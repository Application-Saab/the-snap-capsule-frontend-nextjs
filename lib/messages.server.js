// Server only: the page text for one language, English filling any gaps,
// plus a country's own text where it has one (locales/markets/<id>.json,
// e.g. the USA's wedding-weekend section, comparison and FAQs on /us).
// Only the page's own text is sent to the browser (as a page prop).
import en from "../locales/en.json";
import de from "../locales/de.json";
import fr from "../locales/fr.json";
import es from "../locales/es.json";
import it from "../locales/it.json";
import ja from "../locales/ja.json";
import marketUs from "../locales/markets/us.json";
import marketGb from "../locales/markets/gb.json";
import marketAu from "../locales/markets/au.json";
import pageWeddings from "../locales/pages/weddings.json";
import { mergeMessages } from "./i18n";

const LOCALES = { en, de, fr, es, it, ja };
// Country text on top of the language (market id → file). Lists, such as
// faq.items, replace the language's list whole.
const MARKET_TEXT = { us: marketUs, gb: marketGb, au: marketAu };

export function loadMessages(language, marketId) {
  const base = !language || language === "en" || !LOCALES[language] ? en : mergeMessages(en, LOCALES[language]);
  return MARKET_TEXT[marketId] ? mergeMessages(base, MARKET_TEXT[marketId]) : base;
}

// Text of a page with its own content (locales/pages/<page>.json) on top of
// English, e.g. the wedding page (/weddings). These pages are English only.
const PAGE_TEXT = { weddings: pageWeddings };

export function loadPageMessages(page) {
  return mergeMessages(en, PAGE_TEXT[page]);
}
