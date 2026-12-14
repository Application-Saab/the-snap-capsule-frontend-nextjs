import Image from "next/image";
import { SMART_FEATURES } from "../data";
import { Section, SectionHeading } from "../shared";
import { trackEvent } from "../../../lib/analytics";
import { EN } from "../../../lib/i18n";
import { useMessages } from "../../../lib/locale";
import "./SmartFeatures.css";

export default function SmartFeatures() {
  const { smartFeatures } = useMessages();
  return (
    <Section id="features">
      <div className="smart-features">
        <SectionHeading
          title={smartFeatures.title}
          subtitle={smartFeatures.subtitle}
        />
        <ul className="smart-features__list">
          {SMART_FEATURES.map((card, i) => {
            const f = { ...card, ...smartFeatures.items[i] };
            return (
            // The cards don't do anything; a click is counted in Google
            // Analytics to see which features people want to know more about.
            <li
              key={card.image}
              className="smart-features__item"
              // The English title, so reports group the same card across languages.
              onClick={() => trackEvent("card_click", { section: "smart_features", card: EN.smartFeatures.items[i].title })}
            >
              <div className="smart-features__media">
                <Image
                  src={f.image}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 250px, 33vw"
                  className="smart-features__img"
                />
              </div>
              <h3 className="smart-features__title">{f.title}</h3>
              <p className="smart-features__text">{f.text}</p>
            </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}