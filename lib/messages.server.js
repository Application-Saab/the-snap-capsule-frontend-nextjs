// Server only: the page text for one language, English filling any gaps.
// Only the page's own language is sent to the browser (as a page prop).
import en from "../locales/en.json";
import de from "../locales/de.json";
import fr from "../locales/fr.json";
import es from "../locales/es.json";
import it from "../locales/it.json";
import ja from "../locales/ja.json";
import { mergeMessages } from "./i18n";

const LOCALES = { en, de, fr, es, it, ja };

export function loadMessages(language) {
  if (!language || language === "en" || !LOCALES[language]) return en;
  return mergeMessages(en, LOCALES[language]);
}
