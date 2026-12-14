import Image from "next/image";
import { GUEST_STEPS } from "../data";
import { ImagePlaceholder } from "../icons";
import { Section, ViewAllDetails } from "../shared";
import "./GuestJoin.css";
import { useMessages } from "../../../lib/locale";

export default function GuestJoin() {
  const { guestJoin, common } = useMessages();
  return (
    <Section className="guest-join">
      <div className="guest-join__inner">
        <div className="guest-join__head">
          <h2 className="guest-join__title">{guestJoin.title}</h2>
          <p className="guest-join__subtitle">
            {guestJoin.subtitle}
          </p>
        </div>

        {/* "rail" purani global class hai (scrollbar wagairah), isliye rakhi hai */}
        <ol className="rail guest-join__rail">
          {GUEST_STEPS.map((step, i) => {
            const s = { ...step, ...guestJoin.steps[i] };
            return (
            <li key={i} className="guest-join__step">
              {s.image ? (
                <Image
                  src={s.image}
                  alt=""
                  width={114}
                  height={81}
                  className="guest-join__image"
                />
              ) : (
                <ImagePlaceholder
                  label={common.imagePending}
                  className="guest-join__placeholder"
                />
              )}
              <h3 className="guest-join__step-title">{s.title}</h3>
              <p className="guest-join__step-text">{s.text}</p>
            </li>
            );
          })}
        </ol>

        <div className="guest-join__dots" aria-hidden>
          <span className="guest-join__dot guest-join__dot--active" />
          <span className="guest-join__dot" />
          <span className="guest-join__dot" />
          <span className="guest-join__dot" />
          <span className="guest-join__dot" />
        </div>

        <ViewAllDetails className="guest-join__view-all" />
      </div>
    </Section>
  );
}