import Image from "next/image";
import Link from "next/link";
import SmartFeatures from "../landing/SmartFeatures";
import Comparison from "../landing/Comparison";
import TryDemo from "../landing/TryDemo";
import HowItWorks from "../landing/HowItWorks";
import { LocalServices } from "../landing/LocalSections";
import { PLANS } from "../landing/data";
import { useLocale, useMessages } from "../../lib/locale";
import { fmt } from "../../lib/i18n";

// The wedding page (/weddings), built from the Figma design "Section 1"
// (node 37:3, mobile 390px). Sections that already exist on the home page
// (smart features, services, comparison, how it works, try the demo) are
// reused with wedding text from locales/pages/weddings.json; the rest are
// here. The design is mobile only: wider screens use the same sections in
// more columns.
//
// Text: messages.weddings (locales/pages/weddings.json). Images and icons:
// public/weddings/.

const IMG = (name) => `/weddings/${name}.webp`;

// Shared layout: the design's 16px side padding on phones, a centred
// column on wider screens.
function Wrap({ id, bg = "bg-wed-ivory", className = "", children, wide = false }) {
  return (
    <section id={id} className={`scroll-mt-20 ${bg}`}>
      <div className={`mx-auto w-full px-4 py-8 lg:py-14 ${wide ? "max-w-[1080px]" : "max-w-[780px]"} ${className}`}>{children}</div>
    </section>
  );
}

function H2({ children, center = false, className = "" }) {
  return (
    <h2
      className={`font-poppins text-[28px] font-semibold leading-[34px] tracking-[-0.15px] text-brand-ink lg:text-[36px] lg:leading-[44px] ${
        center ? "text-center" : ""
      } ${className}`}
    >
      {children}
    </h2>
  );
}

const Body = ({ children, className = "" }) => (
  <p className={`font-inter text-[15px] leading-6 text-wed-text ${className}`}>{children}</p>
);

const Chip = ({ children, tone = "neutral" }) => (
  <li className={`rounded-full px-2 py-1 font-inter text-[13px] leading-5 text-brand-ink ${tone === "pink" ? "bg-wed-blush" : "bg-wed-chip"}`}>
    {children}
  </li>
);

// 1. Hero: full-width photo with the heading on top, then a sample capsule card.
function Hero({ onCreateCapsule }) {
  const { weddings } = useMessages();
  const t = weddings.hero;
  return (
    <section className="bg-wed-ivory">
      <div className="relative isolate flex min-h-[480px] flex-col justify-end overflow-hidden pt-12 lg:min-h-[600px]">
        <Image src={IMG("hero")} alt={t.imageAlt} fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-black/30 to-black/15" aria-hidden />
        <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-4 px-4 py-8 lg:py-14">
          <p className="flex w-fit items-center gap-1 rounded-full bg-white/95 px-4 py-1 font-inter text-[13px] font-medium leading-[18px] tracking-[0.2px] text-wed-plum">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/weddings/sparkle.svg" alt="" width={15} height={15} />
            {t.eyebrow}
          </p>
          {/* Line breaks as in the design on phones; the text flows on wider screens. */}
          <h1 className="max-w-[640px] font-poppins text-[32px] font-semibold leading-[38px] tracking-[-0.25px] text-white lg:text-[52px] lg:leading-[60px]">
            {t.titleLines
              ? t.titleLines.map((line, i) => (
                  <span key={line}>
                    {i ? <br className="sm:hidden" /> : null}
                    {i ? " " : ""}
                    {line}
                  </span>
                ))
              : t.title}
          </h1>
          <p className="max-w-[560px] font-inter text-[15px] leading-6 text-white/90 lg:text-[17px] lg:leading-7">{t.text}</p>
          <div className="pt-1 lg:max-w-[360px]">
            <a
              href="#create"
              onClick={onCreateCapsule}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[7px] bg-brand py-3 font-poppins text-[15px] font-semibold tracking-[0.1px] text-white transition hover:bg-[#82467a]"
            >
              {t.cta}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/weddings/chevron-right.svg" alt="" width={7} height={13} />
            </a>
          </div>
          <p className="text-center font-inter text-[13px] leading-5 text-white/85 lg:max-w-[360px]">{t.note}</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1080px] p-4">
        <div className="flex flex-col gap-1 rounded-[20px] border border-wed-line bg-white p-[17px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.05)] lg:max-w-[520px]">
          <div className="flex items-center justify-between gap-2">
            <p className="font-poppins text-[22px] font-semibold leading-7 text-brand-ink">{t.cardTitle}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/weddings/icon-qr.svg" alt="" width={24} height={24} className="shrink-0" />
          </div>
          <div className="flex gap-1">
            {["ceremony", "reception", "getting-ready"].map((name, i) => (
              <div key={name} className="relative h-16 flex-1 overflow-hidden rounded-[6px] lg:h-24">
                <Image src={IMG(name)} alt={t.cardPhotos[i]} fill sizes="(min-width: 1024px) 170px, 33vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// 2. Four short benefits with icons.
function Benefits() {
  const { weddings } = useMessages();
  const icons = ["icon-globe", "icon-qr", "icon-selfie", "icon-heart"];
  return (
    <section className="border-y border-wed-line/60 bg-wed-sand">
      <ul className="mx-auto grid w-full max-w-[1080px] gap-2 px-4 py-[25px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {weddings.benefits.map((text, i) => (
          <li key={text} className="flex items-start gap-2 font-inter text-[15px] leading-6 text-brand-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/weddings/${icons[i]}.svg`} alt="" width={24} height={24} className="shrink-0" />
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}

// 4. Selfie search, with a sample "My Photos" card.
function SelfieSearch() {
  const { weddings } = useMessages();
  const t = weddings.selfie;
  return (
    <Wrap id="selfie-search" bg="bg-wed-sand" wide className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
      <div className="flex flex-col gap-4">
        <H2>{t.title}</H2>
        <Body>{t.text}</Body>
      </div>
      <div className="mt-4 flex flex-col gap-2 rounded-[24px] border border-wed-line bg-white p-[17px] lg:mt-0">
        <div className="flex items-center gap-2">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-full border-2 border-wed-plum">
            <Image src={IMG("engagement-party")} alt={t.selfieAlt} fill sizes="48px" className="object-cover" />
          </div>
          <div>
            <p className="font-inter text-[16px] font-semibold leading-6 text-brand-ink">{t.cardTitle}</p>
            <p className="font-inter text-[13px] leading-5 text-wed-text">{t.cardText}</p>
          </div>
        </div>
        <div className="flex gap-1">
          {["getting-ready", "ceremony", "after-party"].map((name, i) => (
            <div key={name} className="relative h-20 flex-1 overflow-hidden rounded-[6px] lg:h-32">
              <Image src={IMG(name)} alt={t.matchAlts[i]} fill sizes="(min-width: 1024px) 160px, 33vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </Wrap>
  );
}

// 5. QR code templates, where to place the code, and ways to share the link.
function ShareQr() {
  const { weddings } = useMessages();
  const t = weddings.share;
  const images = ["welcome-sign", "table-card", "place-card"];
  return (
    <Wrap id="share-qr" wide>
      <div className="flex flex-col gap-4">
        <H2>{t.title}</H2>
        <Body className="max-w-[640px]">{t.text}</Body>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:gap-4">
        {t.templates.map((tpl, i) => (
          <article key={tpl.name} className="overflow-hidden rounded-[20px] border border-wed-line/60 bg-white p-px">
            <div className="relative h-44 w-full lg:h-56">
              <Image src={IMG(images[i])} alt={tpl.alt} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
            </div>
            <h3 className="p-2 font-inter text-[16px] font-semibold leading-6 text-brand-ink">{tpl.name}</h3>
          </article>
        ))}
      </div>
      <p className="sr-only">{t.placesLabel}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {t.places.map((p) => (
          <Chip key={p}>{p}</Chip>
        ))}
      </ul>
      <p className="sr-only">{t.channelsLabel}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {t.channels.map((c) => (
          <Chip key={c} tone="pink">
            {c}
          </Chip>
        ))}
      </ul>
    </Wrap>
  );
}

// 6. A photo card for every event of the wedding.
function WeddingEvents() {
  const { weddings } = useMessages();
  const t = weddings.events;
  return (
    <Wrap id="wedding-events" bg="bg-wed-sand" wide>
      <div className="flex flex-col gap-4">
        <H2>{t.title}</H2>
        <Body className="max-w-[640px]">{t.text}</Body>
      </div>
      <ul className="mt-4 grid grid-cols-2 items-start gap-2 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3">
        {t.items.map((item) => (
          <li key={item.name} className="overflow-hidden rounded-[20px] border border-wed-line/60 bg-white p-px">
            <div className="relative h-24 w-full lg:h-28">
              <Image src={IMG(item.image)} alt={item.alt} fill sizes="(min-width: 1024px) 200px, 50vw" className="object-cover" />
            </div>
            <p className="p-1 font-inter text-[13px] font-medium leading-[18px] tracking-[0.2px] text-brand-ink">{item.name}</p>
          </li>
        ))}
      </ul>
    </Wrap>
  );
}

// 9. The two plans, priced in the visitor's currency (components/landing/data.js).
function WeddingPlans({ onChoosePlan }) {
  const { messages, formatPrice } = useLocale();
  const t = messages.weddings.plans;
  return (
    <Wrap id="plans">
      <H2 center>{t.title}</H2>
      <p className="mx-auto mt-4 max-w-[340px] text-center font-inter text-[13px] leading-5 text-wed-text sm:max-w-none">{t.subtitle}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {PLANS.map((plan, i) => {
          const copy = t.items[i];
          const popular = i === 1;
          return (
            <article
              key={copy.variant}
              className={`flex flex-col gap-2 rounded-[24px] bg-white ${popular ? "border-2 border-brand p-[26px]" : "border border-wed-line p-[25px]"}`}
            >
              {popular ? (
                <p className="w-fit rounded-full bg-wed-plum px-2 py-1 font-inter text-[11px] font-semibold uppercase leading-4 tracking-[0.8px] text-white">
                  {t.popular}
                </p>
              ) : null}
              <h3 className="font-poppins text-[22px] font-semibold leading-7 text-brand-ink">
                {copy.name}
                <br />
                {copy.variant}
              </h3>
              <p className="flex items-baseline gap-1">
                <span className="font-poppins text-[28px] font-semibold leading-[34px] tracking-[-0.15px] text-brand">{formatPrice(plan.prices)}</span>
                <span className="font-inter text-[13px] leading-5 text-wed-text">{t.perYear}</span>
              </p>
              <p className="font-inter text-[13px] leading-5 text-wed-text">{copy.features}</p>
              <a
                href="#create"
                onClick={onChoosePlan(popular ? "plan_photos_videos" : "plan_photos")}
                className={`mt-auto flex min-h-[44px] items-center justify-center rounded-[7px] py-[13px] text-center font-inter text-[13px] font-medium leading-[18px] tracking-[0.2px] transition ${
                  popular ? "bg-brand text-white hover:bg-[#82467a]" : "border border-wed-line bg-wed-chip text-brand-ink hover:bg-[#e9e3da]"
                }`}
              >
                {t.cta}
              </a>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-center font-inter text-[13px] leading-5 text-wed-text">{t.note}</p>
    </Wrap>
  );
}

// 10. Snap Capsule vs typical guest photo sharing sites, as stacked rows.
function Versus() {
  const { messages, formatPrice } = useLocale();
  const t = messages.weddings.versus;
  const price = formatPrice(PLANS[0].prices);
  return (
    <Wrap id="versus" bg="bg-wed-sand">
      <H2 center className="mx-auto max-w-[360px] sm:max-w-none">
        {t.title}
      </H2>
      <dl className="mt-4 overflow-hidden rounded-[24px] border border-wed-line bg-white">
        {t.rows.map((row, i) => (
          <div key={row.label} className={`flex flex-col gap-1 p-4 ${i ? "border-t border-wed-line" : ""}`}>
            <dt className="font-inter text-[16px] font-semibold leading-6 text-brand-ink">{row.label}</dt>
            <dd className="font-inter text-[13px] leading-5 text-wed-text">
              {t.others}: {row.others}
            </dd>
            <dd className="font-inter text-[13px] font-medium leading-5 text-brand">
              {t.us}: {fmt(row.us, { price })}
            </dd>
          </div>
        ))}
      </dl>
    </Wrap>
  );
}

// 12–15. Guests' eyes, weddings around the world, what Snap Capsule is,
// and other celebrations.
function Story() {
  const { weddings } = useMessages();
  const { story, world, about, celebrations } = weddings;
  return (
    <section className="bg-wed-sand">
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-8 px-4 py-8 lg:gap-16 lg:py-14">
        <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="flex flex-col gap-2">
            <H2>{story.title}</H2>
            <Body>{story.text}</Body>
          </div>
          <div className="relative h-56 w-full overflow-hidden rounded-[20px] lg:h-80">
            <Image src={IMG("getting-ready")} alt={story.imageAlt} fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover object-[50%_30%]" />
          </div>
        </div>
        <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="flex flex-col gap-2 lg:order-2">
            <H2>{world.title}</H2>
            <Body>{world.text}</Body>
          </div>
          <div className="relative h-48 w-full overflow-hidden rounded-[20px] lg:order-1 lg:h-80">
            <Image src={IMG("destination")} alt={world.imageAlt} fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" />
          </div>
        </div>
        <div id="about" className="flex flex-col gap-2">
          <H2 className="max-w-[720px]">{about.title}</H2>
          <Body className="max-w-[760px]">{about.text}</Body>
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            {about.points.map((p) => (
              <div key={p.title} className="rounded-[20px] bg-white p-4">
                <h3 className="font-inter text-[16px] font-semibold leading-6 text-brand-ink">{p.title}</h3>
                <p className="font-inter text-[13px] leading-5 text-wed-text">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <H2>{celebrations.title}</H2>
          <Body>{celebrations.text}</Body>
          <ul className="flex flex-wrap gap-x-2 gap-y-3">
            {celebrations.items.map((item, i) => (
              <li
                key={item}
                className={`rounded-full px-4 py-1 font-inter text-[11px] font-semibold leading-4 tracking-[0.8px] text-brand-ink ${
                  i === 0 ? "bg-wed-blush" : "bg-wed-chip"
                }`}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// 16. FAQ: one card, a divider between questions. The same questions are
// published as FAQPage structured data (lib/structuredData.js).
function WeddingFaq() {
  const { faq } = useMessages();
  return (
    <Wrap id="faq">
      <H2>{faq.title}</H2>
      <div className="mt-4 rounded-[24px] border border-wed-line bg-white px-4">
        {faq.items.map((f, i) => (
          <details key={f.q} className={`group ${i ? "border-t border-wed-line/70" : ""}`} open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-inter text-[16px] font-semibold leading-6 text-brand-ink [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 8l5 5 5-5" />
              </svg>
            </summary>
            <p className="pb-4 font-inter text-[13px] leading-5 text-wed-text">{f.a}</p>
          </details>
        ))}
      </div>
    </Wrap>
  );
}

// Links to the wedding guides and comparison pages (internal links for
// search engines and readers).
function Learn() {
  const { weddings } = useMessages();
  const t = weddings.learn;
  return (
    <Wrap id="guides" className="pt-0 lg:pt-0">
      <h2 className="font-poppins text-[20px] font-semibold leading-7 text-brand-ink">{t.title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {t.links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block rounded-full border border-wed-line bg-white px-3 py-1.5 font-inter text-[13px] text-brand-ink transition hover:border-brand hover:text-brand">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </Wrap>
  );
}

// 17. Final call to action.
function FinalCta({ onTryDemo, onCreateCapsule }) {
  const { weddings } = useMessages();
  const t = weddings.finalCta;
  return (
    <Wrap id="create" bg="bg-wed-sand" className="flex flex-col gap-2 text-center">
      <H2 center className="mx-auto max-w-[360px] sm:max-w-none">
        {t.title}
      </H2>
      <Body className="mx-auto max-w-[400px]">{t.text}</Body>
      <div className="mx-auto mt-1 flex w-full max-w-[420px] flex-col gap-2">
        <a href="#create" onClick={onTryDemo} className="flex min-h-12 items-center justify-center rounded-[7px] bg-brand font-inter text-[15px] font-medium tracking-[0.1px] text-white transition hover:bg-[#82467a]">
          {t.primary}
        </a>
        <a
          href="#create"
          onClick={onCreateCapsule}
          className="flex min-h-12 items-center justify-center rounded-[7px] border border-wed-line bg-white font-inter text-[15px] font-medium tracking-[0.1px] text-brand-ink transition hover:border-brand"
        >
          {t.secondary}
        </a>
      </div>
    </Wrap>
  );
}

// Sticky "Try Free Demo" bar at the bottom of the screen on phones.
function StickyCta({ onTryDemo }) {
  const { weddings } = useMessages();
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-wed-line bg-wed-ivory/95 px-2 pb-2 pt-[9px] backdrop-blur lg:hidden">
      <a
        href="#create"
        onClick={onTryDemo}
        className="flex min-h-[44px] items-center justify-center rounded-[7px] bg-brand font-inter text-[15px] font-medium tracking-[0.1px] text-white shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]"
      >
        {weddings.sticky}
      </a>
    </div>
  );
}

export default function WeddingSections({ onCreateCapsule, openFrom }) {
  return (
    <>
      <Hero onCreateCapsule={onCreateCapsule} />
      <Benefits />
      <SmartFeatures />
      <LocalServices />
      <SelfieSearch />
      <ShareQr />
      <WeddingEvents />
      <Comparison />
      <HowItWorks />
      <WeddingPlans onChoosePlan={openFrom} />
      <Versus />
      <TryDemo onTryDemo={openFrom("try_demo")} />
      <Story />
      <WeddingFaq />
      <Learn />
      <FinalCta onTryDemo={openFrom("try_demo")} onCreateCapsule={onCreateCapsule} />
      <StickyCta onTryDemo={openFrom("sticky_demo")} />
    </>
  );
}
