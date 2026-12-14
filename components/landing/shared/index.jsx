import Link from "next/link";
import { ArrowRight } from "../icons";
import "./shared.css";
import { useMessages } from "../../../lib/locale";

export function Section({ id, className = "", inner = "", children }) {
  return (
    <section id={id} className={`scroll-mt-20 ${className}`}>
      <div className={`mx-auto w-full max-w-[780px] ${inner}`}>{children}</div>
    </section>
  );
}


export function SectionHeading({
  title,
  subtitle,
  subtitleClass = "",
  className = "",
}) {
  return (
    <div className={`section-heading ${className}`.trim()}>
      <h2 className="section-heading__title">{title}</h2>
      {subtitle ? (
        <p className={`section-heading__subtitle ${subtitleClass}`.trim()}>
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export default SectionHeading;

// `shine`: a light streak sweeps across the button every 1.5 s (same effect
// as the "Create Invite" button on horaservices.com/wonderland). Used on the
// Create Capsule buttons.
export function PrimaryButton({ href = "#", onClick, children, className = "", icon = <ArrowRight />, shine = false }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-[6px] bg-brand font-inter font-semibold text-white transition hover:bg-[#82467a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${shine ? "btn-shine" : ""} ${className}`}
    >
      <span>{children}</span>
      {icon}
    </Link>
  );
}

export function ViewAllDetails({ href = "#how-it-works", className = "" }) {
  const { common } = useMessages();
  return (
    <div className={`flex flex-col items-center gap-[5px] px-[8px] text-center font-inter text-[12px] font-medium ${className}`}>
      <p className="leading-[13px] text-black/80 min-[380px]:whitespace-nowrap">
        {common.viewAllText}
      </p>
      <Link href={href} className="leading-[13px] text-brand hover:underline">
        {common.viewAllLink}
      </Link>
    </div>
  );
}
