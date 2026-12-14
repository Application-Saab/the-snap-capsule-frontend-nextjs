import Image from "next/image";
import { IMAGES } from "../data";
import { PrimaryButton, Section } from "../shared";
import "./CreateCapsuleCta.css";
import { useMessages } from "../../../lib/locale";

// onCreateCapsule opens the login popup; the href is the no-JavaScript fallback.
export default function CreateCapsuleCta({ onCreateCapsule }) {
  const { createCta } = useMessages();
  return (
    <Section>
      <div className="create-capsule">
        <Image
          src={IMAGES.createCapsuleBox}
          alt=""
          width={116}
          height={146}
          className="create-capsule__image"
        />
        <div className="create-capsule__body">
          <h2 className="create-capsule__title">{createCta.title}</h2>
          <p className="create-capsule__text">
            {createCta.text}
          </p>
          <PrimaryButton href="#plans" onClick={onCreateCapsule} className="create-capsule__cta" shine>
            {createCta.cta}
          </PrimaryButton>
        </div>
      </div>
    </Section>
  );
}