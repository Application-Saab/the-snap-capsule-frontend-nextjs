// Server only: the page text for one language, English filling any gaps,
// plus a country's own text where it has one (locales/markets/<id>.json,
// e.g. India's functions, WhatsApp comparison and FAQs on /in).
// Only the page's own text is sent to the browser (as a page prop).
import en from "../locales/en.json";
import de from "../locales/de.json";
import fr from "../locales/fr.json";
import es from "../locales/es.json";
import it from "../locales/it.json";
import ja from "../locales/ja.json";
import marketIn from "../locales/markets/in.json";
import { mergeMessages } from "./i18n";

const LOCALES = { en, de, fr, es, it, ja };
// Country text on top of the language (market id → file). Lists, such as
// faq.items, replace the language's list whole.
const MARKET_TEXT = { in: marketIn };

export function loadMessages(language, marketId) {
  const base = !language || language === "en" || !LOCALES[language] ? en : mergeMessages(en, LOCALES[language]);
  return MARKET_TEXT[marketId] ? mergeMessages(base, MARKET_TEXT[marketId]) : base;
}
