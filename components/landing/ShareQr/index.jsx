import Image from "next/image";
import { IMAGES } from "../data";
import "./ShareQr.css";
import { useMessages } from "../../../lib/locale";

// Full-bleed photo on phones like the design; capped at 560px and centred
// inside the 780px page container on wider screens.
export default function ShareQr() {
  const { shareQr } = useMessages();
  return (

      <div className="share-qr__container">
        <div className="share-qr__head">
          <h2 className="share-qr__title">{shareQr.title}</h2>
          <p className="share-qr__text">
            {shareQr.text}
          </p>
        </div>
        <div className="share-qr__photo">
          <Image
            src={IMAGES.qrPhoto}
            alt={shareQr.imageAlt}
            width={393}
            height={391}
            sizes="(min-width: 560px) 560px, 100vw"
            className="share-qr__image"
          />
        </div>
      </div>
    
  );
}