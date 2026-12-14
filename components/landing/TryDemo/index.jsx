import Image from "next/image";
import { DEMO_PERKS, IMAGES } from "../data";
import { PerkIcon } from "../icons";
import { PrimaryButton, ViewAllDetails } from "../shared";
import "./TryDemo.css";
import { useMessages } from "../../../lib/locale";

function Perk({ icon, title, text }) {
  return (
    <div className="try-demo-perk">
      <PerkIcon name={icon} />
      <div className="try-demo-perk__body">
        <p className="try-demo-perk__title">{title}</p>
        <p className="try-demo-perk__text">{text}</p>
      </div>
    </div>
  );
}

// The perks float around the device exactly like the design: absolute
// positions in a 392px stage, centred on wider screens.
export default function TryDemo({ onTryDemo }) {
  const { tryDemo } = useMessages();
  return (
    <section id="demo" className="try-demo">
      <div className="try-demo__head">
        <h2 className="try-demo__title">{tryDemo.title}</h2>
        <p className="try-demo__subtitle">
          {tryDemo.subtitle}
        </p>
      </div>

      {/* Stage */}
      <div className="try-demo__stage">
        <Image
          src={IMAGES.appPhone}
          alt={tryDemo.imageAlt}
          width={220}
          height={304}
          className="try-demo__phone"
        />
        {DEMO_PERKS.map((perk, i) => {
          const p = { ...perk, ...tryDemo.perks[i] };
          return (
          <div
            key={i}
            className={`try-demo__perk-slot ${
              p.side === "left"
                ? "try-demo__perk-slot--left"
                : "try-demo__perk-slot--right"
            }`}
            style={{ top: p.top - 49 }}
          >
            <Perk {...p} />
          </div>
          );
        })}
        <PrimaryButton href="#plans" onClick={onTryDemo} className="try-demo__cta">
          {tryDemo.cta}
        </PrimaryButton>
      </div>

      <ViewAllDetails className="try-demo__view-all" />
    </section>
  );
}