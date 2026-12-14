import Image from "next/image";
import { IMAGES } from "../data";
import { ChevronRight, Stars } from "../icons";
import { PrimaryButton, Section } from "../shared";
import { AVATARS } from "../data";
import "./Hero.css";
import { useMessages } from "../../../lib/locale";

// onCreateCapsule opens the login popup; the href is the no-JavaScript fallback.
export default function Hero({ onCreateCapsule }) {
  const { hero } = useMessages();
  return (
    <Section>
      <div className="hero">
        <div className="hero__content">
          <h1 className="hero__title">
            <span className="hero__title-first">{hero.titleFirst}</span>
            <br />
            {hero.titleRest} <span className="hero__title-accent">{hero.titleAccent}</span>
          </h1>
          <p className="hero__text">
            {hero.text}
          </p>

          <div className="hero__rating">
            <div className="hero__avatars" aria-hidden="true">
              {AVATARS.map((a) => (
                <span
                  key={a.initials}
                  className="hero__avatar"
                  style={{ backgroundColor: a.color }}
                >
                  {a.initials}
                </span>
              ))}
            </div>
            <div className="hero__rating-body">
              <span className="hero__rating-label">{hero.rating}</span>
              <span className="hero__rating-stars">
                <Stars size={11} />
                <span className="hero__rating-score">4.9/5</span>
              </span>
            </div>
          </div>

          <PrimaryButton href="#plans" onClick={onCreateCapsule} icon={<ChevronRight />} className="hero__cta" shine>
            {hero.cta}
          </PrimaryButton>
        </div>

        <Image
          src={IMAGES.appPhone}
          alt={hero.imageAlt}
          width={164}
          height={227}
          priority
          className="hero__phone"
        />
      </div>
    </Section>
  );
}