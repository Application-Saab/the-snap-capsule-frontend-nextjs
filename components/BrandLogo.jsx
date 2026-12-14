import Image from "next/image";
import Link from "next/link";
import { useLocale } from "../lib/locale";

// The Snap Capsule logo (public/logo.webp, transparent background), linking
// to the current market's home page (/, /in, /us…). Used in the site headers.
export default function BrandLogo({ className = "" }) {
  const { market } = useLocale();
  return (
    <Link href={market.path} aria-label="Snap Capsule home" className={`notranslate shrink-0 ${className}`} translate="no">
      <Image
        src="/logo.webp"
        alt="Snap Capsule"
        width={335}
        height={208}
        quality={90}
        sizes="84px"
        priority
        className="h-[52px] w-auto"
      />
    </Link>
  );
}
