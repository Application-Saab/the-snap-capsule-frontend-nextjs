import Image from "next/image";
import { HOW_IT_WORKS } from "../data";
import { Section, ViewAllDetails } from "../shared";
import "./HowItWorks.css";
import { useMessages } from "../../../lib/locale";

export default function HowItWorks() {
  const { howItWorks } = useMessages();
  return (
    <Section id="how-it-works">
      <div className="how-it-works">
        <div className="how-it-works__head">
          <h2 className="how-it-works__title">{howItWorks.title}</h2>
          <p className="how-it-works__subtitle">
            {howItWorks.subtitle}
          </p>
        </div>
        <ol className="how-it-works__list">
          {HOW_IT_WORKS.map((step, i) => {
            const s = { ...step, ...howItWorks.steps[i] };
            return (
            <li
              key={i}
              className="how-it-works__step"
              style={{ backgroundColor: s.bg }}
            >
              <Image
                src={s.image}
                alt=""
                width={103}
                height={86}
                className="how-it-works__image"
              />
              <h3 className="how-it-works__step-title">{s.title}</h3>
              <p className="how-it-works__step-text">{s.text}</p>
              <span className="how-it-works__bar" aria-hidden />
            </li>
            );
          })}
        </ol>
        <ViewAllDetails className="how-it-works__view-all" />
      </div>
    </Section>
  );
}