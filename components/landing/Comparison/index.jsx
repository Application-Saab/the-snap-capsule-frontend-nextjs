import Image from "next/image";
import { IMAGES } from "../data";
import { CheckBadge, CrossBadge } from "../icons";
import { Section, SectionHeading } from "../shared";
import "./Comparison.css";
import { useMessages } from "../../../lib/locale";

function ComparisonCard({ tone, title, tagline, image, items }) {
  const old = tone === "old";
  return (
    <div
      className={`comparison-card ${
        old ? "comparison-card--old" : "comparison-card--capsule"
      }`}
    >
      <div className="comparison-card__head">
        <Image
          src={image}
          alt=""
          width={57}
          height={60}
          className="comparison-card__image"
        />
        <div className="comparison-card__heading">
          <h3 className="comparison-card__title">{title}</h3>
          <p className="comparison-card__tagline">{tagline}</p>
        </div>
      </div>
      <ul className="comparison-card__list">
        {items.map(([lead, rest]) => (
          <li key={lead} className="comparison-card__item">
            {old ? <CrossBadge /> : <CheckBadge />}
            <p className="comparison-card__text">
              <span className="comparison-card__lead">{lead}</span> — {rest}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Comparison() {
  const { comparison: c } = useMessages();
  return (
    <Section>
      <div className="comparison">
        <SectionHeading
          title={c.title}
          subtitle={c.subtitle}
        />
        <div className="comparison__cards">
          <ComparisonCard
            tone="old"
            title={c.oldTitle}
            tagline={c.oldTagline}
            image={IMAGES.oldWayFolder}
            items={c.oldWay}
          />
          <ComparisonCard
            tone="capsule"
            title={c.capsuleTitle}
            tagline={c.capsuleTagline}
            image={IMAGES.capsuleFolder}
            items={c.capsuleWay}
          />
        </div>
      </div>
    </Section>
  );
}