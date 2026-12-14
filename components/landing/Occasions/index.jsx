import Image from "next/image";
import { OCCASIONS } from "../data";
import { ImagePlaceholder } from "../icons";
import { Section } from "../shared";
import { trackEvent } from "../../../lib/analytics";
import { EN } from "../../../lib/i18n";
import { useMessages } from "../../../lib/locale";
import "./Occasions.css";

export default function Occasions() {
  const { occasions, common } = useMessages();
  return (
    <Section>
      <div className="occasions">
        <div className="occasions__head">
          <h2 className="occasions__title">{occasions.title}</h2>
          <p className="occasions__subtitle">
            {occasions.subtitle}
          </p>
        </div>
        {/* "rail" purani global class hai (scrollbar wagairah), isliye rakhi hai */}
        <ul className="rail occasions__rail">
          {OCCASIONS.map((occasion, i) => {
            const o = { ...occasion, label: occasions.items[i] };
            return (
            // Not clickable; a click is counted in Google Analytics to see
            // which occasions people are interested in.
            <li
              key={occasion.image}
              className="occasions__item"
              // The English name, so reports group the same card across languages.
              onClick={() => trackEvent("card_click", { section: "occasions", card: EN.occasions.items[i] })}
            >
              {o.image ? (
                <Image
                  src={o.image}
                  alt={o.label}
                  width={70}
                  height={70}
                  className="occasions__image"
                />
              ) : (
                <ImagePlaceholder
                  label={common.imagePending}
                  className="occasions__placeholder"
                />
              )}
              <span className="occasions__label">{o.label}</span>
            </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}