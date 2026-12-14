import { useLocale } from "../../../lib/locale";
import { PLANS } from "../data";
import { CheckCircle } from "../icons";
import { PrimaryButton, Section, SectionHeading } from "../shared";
import "./Plans.css";

export default function Plans() {
  const { plans } = useLocale().messages;
  // Price follows the page's market (lib/markets.js); ₹ until a market has its own price.
  const { formatPrice } = useLocale();
  return (
    <Section id="plans">
      <div className="plans">
        <SectionHeading title={plans.title} />
        {/* "rail" purani global class hai (scrollbar wagairah), isliye rakhi hai */}
        <ul className="rail plans__rail">
          {PLANS.map((plan, i) => {
            const p = { ...plan, ...plans.items[i] };
            return (
            <li key={i} className="plans__card">
              <div className="plans__head">
                <h3 className="plans__name">{p.name}</h3>
                <p className="plans__variant">{p.variant}</p>
              </div>
              <ul className="plans__features">
                {p.features.map((f) => (
                  <li key={f} className="plans__feature">
                    <CheckCircle className="plans__check" />
                    {f}
                  </li>
                ))}
              </ul>
              <p className="plans__price">
                {/* <span className="plans__price-label">Price</span>{" "} */}
                <span className="plans__price-amount notranslate" translate="no">
                  {formatPrice(p.prices)}
                </span>
              </p>
              <PrimaryButton href="#" icon={null} className="plans__cta">
                {p.cta}
              </PrimaryButton>
            </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}