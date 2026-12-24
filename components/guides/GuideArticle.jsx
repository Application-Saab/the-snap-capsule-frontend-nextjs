import Link from "next/link";
import { useRouter } from "next/router";
import { useCallback, useState } from "react";
import Header from "../landing/Header";
import Footer from "../landing/Footer";
import Seo from "../Seo";
import CreateCapsuleModal from "../capsule/CreateCapsuleModal";
import { galleryPath } from "../../lib/capsule";
import { trackEvent } from "../../lib/analytics";
import GuideCard from "./GuideCard";
import { formatGuideDate } from "./dates";
import "./guide.css";

// "Create Capsule" / "Try free demo" from a guide: opens the event name popup
// right here, on the guide (no sign-in, no trip to the home page), and counts
// the click in Google Analytics. The href is the no-JavaScript fallback.
function CtaButton({ onClick, children, secondary = false }) {
  return (
    <a
      href="/"
      onClick={onClick}
      className={
        secondary
          ? "inline-flex items-center rounded-[8px] border border-brand/30 px-5 py-3 font-inter text-[14px] font-semibold text-brand hover:bg-brand/5"
          : "btn-shine inline-flex items-center justify-center gap-2 rounded-[8px] bg-brand px-5 py-3 font-poppins text-[14px] font-semibold text-white"
      }
    >
      <span>{children}</span>
      {secondary ? null : <span aria-hidden>›</span>}
    </a>
  );
}

// One guide page (/guides/<slug>): heading, short answer, contents, article,
// call to action, FAQ and related guides. Content: content/guides/<slug>.md.
export default function GuideArticle({ guide, related, jsonLd, robots }) {
  const router = useRouter();
  const [popupOpen, setPopupOpen] = useState(false);
  const openCreate = useCallback(
    (event) => {
      event.preventDefault();
      trackEvent("cta_click", { cta: "guide", guide: guide.slug });
      setPopupOpen(true);
    },
    [guide.slug],
  );
  // After creating, open the capsule's weblink gallery page.
  const handleCreated = useCallback(
    (capsule) => {
      setPopupOpen(false);
      router.push(galleryPath(capsule.id));
    },
    [router],
  );

  return (
    <>
      <Seo
        robots={robots}
        title={guide.seoTitle}
        description={guide.description}
        path={guide.path}
        type="article"
        imageAlt={guide.title}
        jsonLd={jsonLd}
      />
      <Header />
      <main className="mx-auto w-full max-w-[780px] px-4 pb-12 pt-4">
        <nav aria-label="Breadcrumb" className="font-inter text-[12.5px] text-black/50">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-brand">Snap Capsule</Link></li>
            <li aria-hidden>›</li>
            <li><Link href="/guides" className="hover:text-brand">Guides</Link></li>
            <li aria-hidden>›</li>
            <li aria-current="page" className="text-black/70">{guide.title}</li>
          </ol>
        </nav>

        <p className="mt-4 inline-block rounded-full bg-brand/10 px-3 py-1 font-inter text-[12px] font-semibold text-brand">
          {guide.category} · {guide.readingMinutes} min read · Updated <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time>
        </p>
        <h1 className="mt-3 font-poppins text-[26px] font-bold leading-[1.2] text-brand-ink sm:text-[34px]">{guide.title}</h1>

        <div className="mt-4 rounded-[14px] border-l-4 border-brand bg-[#fbf8fd] p-4">
          <p className="font-inter text-[15px] leading-[1.65] text-brand-ink">
            <strong>Short answer:</strong> {guide.shortAnswer}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <CtaButton onClick={openCreate}>Create your capsule</CtaButton>
          <CtaButton onClick={openCreate} secondary>Try free demo</CtaButton>
        </div>

        {guide.headings.length > 2 ? (
          <nav aria-label="Contents" className="mt-8 rounded-[14px] border border-[#eee6f3] p-4">
            <p className="font-inter text-[12px] font-semibold uppercase tracking-wide text-black/50">In this guide</p>
            <ol className="mt-2 space-y-1.5">
              {guide.headings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="font-inter text-[14px] font-medium text-brand-ink hover:text-brand">{h.text}</a>
                </li>
              ))}
              {guide.faq.length ? (
                <li><a href="#faq" className="font-inter text-[14px] font-medium text-brand-ink hover:text-brand">Frequently asked questions</a></li>
              ) : null}
            </ol>
          </nav>
        ) : null}

        {/* Article HTML is made at build time from our own Markdown files. */}
        <article className="guide-body mt-4" dangerouslySetInnerHTML={{ __html: guide.bodyHtml }} />

        <div className="mt-10 rounded-[16px] bg-gradient-to-br from-brand to-[#6d3a68] p-5 text-white">
          <p className="font-poppins text-[19px] font-bold">Ready to collect every photo?</p>
          <p className="mt-1 font-inter text-[14px] text-white/85">Create a private Event Capsule in a minute. Free demo, no credit card.</p>
          <a href="/" onClick={openCreate} className="mt-3 inline-flex rounded-[8px] bg-white px-4 py-2.5 font-poppins text-[14px] font-semibold text-brand">
            Create Capsule ›
          </a>
        </div>

        {guide.faq.length ? (
          <section id="faq" className="guide-faq mt-10 scroll-mt-24">
            <h2 className="font-poppins text-[21px] font-bold text-brand-ink">Frequently asked questions</h2>
            <div className="mt-3 divide-y divide-[#eee6f3] rounded-[14px] border border-[#eee6f3]">
              {guide.faq.map((f, i) => (
                <details key={f.question} open={i === 0} className="p-4">
                  <summary className="flex items-start justify-between gap-3 font-inter text-[15px] font-semibold text-brand-ink">
                    <h3 className="font-inter text-[15px] font-semibold">{f.question}</h3>
                    <span className="guide-faq-sign mt-[1px] text-[20px] leading-none text-brand transition-transform" aria-hidden>+</span>
                  </summary>
                  <div className="guide-body mt-2 text-[14.5px]" dangerouslySetInnerHTML={{ __html: f.answerHtml }} />
                </details>
              ))}
            </div>
          </section>
        ) : null}

        {related.length ? (
          <section className="mt-10">
            <h2 className="font-poppins text-[21px] font-bold text-brand-ink">Related guides</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {related.map((g) => (
                <li key={g.slug}><GuideCard guide={g} compact /></li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <Footer />
      <CreateCapsuleModal open={popupOpen} onClose={() => setPopupOpen(false)} onCreated={handleCreated} />
    </>
  );
}
