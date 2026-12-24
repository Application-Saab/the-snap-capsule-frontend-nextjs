import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import Seo from "../../Seo";
import CreateCapsuleModal from "../../capsule/CreateCapsuleModal";

import Header from "../Header";
import Hero from "../Hero";
import SmartFeatures from "../SmartFeatures";
import ShareQr from "../ShareQr";
import Comparison from "../Comparison";
import Plans from "../Plans";
import GuestJoin from "../GuestJoin";
import TryDemo from "../TryDemo";
import HowItWorks from "../HowItWorks";
import CreateCapsuleCta from "../CreateCapsuleCta";
import Occasions from "../Occasions";
import AboutCapsule from "../AboutCapsule";
import Faq from "../Faq";
import Footer from "../Footer";
import MarketBanner from "../MarketBanner";
import WeddingSections from "../../weddings/WeddingSections";
import { LocalComparison, LocalFunctions, LocalServices } from "../LocalSections";
import { absoluteUrl } from "../../../lib/site";
import { marketAlternates } from "../../../lib/markets";
import { trackEvent } from "../../../lib/analytics";
import { galleryPath } from "../../../lib/capsule";


// Landing page built from the Figma landing page design,
// frame 10750:5359. Section order matches the design top to bottom.
// One template for every market page ("/", /in, /us, /gb, /ae): props come
// from landingPageProps (lib/landing.js). page="weddings" renders the
// wedding page (/weddings, components/weddings) with the same header,
// footer and Create Capsule popup.
export default function LandingPage({ market, messages, suggested, jsonLd, robots, user, page = null }) {
  const isWeddings = page === "weddings";
  const router = useRouter();
  // Signed-in user from getServerSideProps, if any (signing in is not needed to create a capsule).
  const [currentUser, setCurrentUser] = useState(user);
  // Create Capsule popup: { open, customerId }. No sign-in step: it opens
  // straight on the event name and date.
  const [capsuleModal, setCapsuleModal] = useState({ open: false, customerId: null });
  const [notice, setNotice] = useState("");

  // "Create Capsule" / "Create Now": open the event details at once. A user
  // who happens to be signed in (known from the server) is sent as the owner.
  const openCreateCapsule = useCallback(
    (event) => {
      if (event) event.preventDefault();
      setCapsuleModal({ open: true, customerId: currentUser ? currentUser.id : null });
    },
    [currentUser],
  );

  // "Choose Annual Plan" and "Try Free Demo" open the same popup as "Create
  // Capsule". GA records which one.
  const openFrom = useCallback(
    (cta) => (event) => {
      trackEvent("cta_click", { cta });
      openCreateCapsule(event);
    },
    [openCreateCapsule],
  );

  // Links from the guides (/guides/...) end in ?start=capsule&from=<guide>:
  // open the popup straight away, count the click, and tidy the address.
  useEffect(() => {
    if (!router.isReady || router.query.start !== "capsule") return;
    trackEvent("cta_click", { cta: "guide", guide: String(router.query.from || "") });
    openCreateCapsule();
    const { start, from, ...rest } = router.query; // eslint-disable-line no-unused-vars
    delete rest.market;
    router.replace({ pathname: router.asPath.split("?")[0], query: rest }, undefined, { shallow: true, scroll: false });
  }, [router.isReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Sign out" in the header: the backend cleared the session cookie; show
  // the page signed-out.
  const handleSignedOut = useCallback(() => {
    setCurrentUser(null);
    setCapsuleModal({ open: false, customerId: null });
    setNotice("");
  }, []);

  const closeCapsuleModal = useCallback(() => setCapsuleModal((m) => ({ ...m, open: false })), []);
  // After creating, open the capsule's weblink gallery page on this site.
  const handleCapsuleCreated = useCallback(
    (capsule) => {
      setCapsuleModal((m) => ({ ...m, open: false }));
      router.push(galleryPath(capsule.id));
    },
    [router],
  );

  // <html lang> comes from the server; keep it right after switching
  // markets inside the site too.
  useEffect(() => {
    document.documentElement.lang = market.lang;
  }, [market.lang]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <>
      <Seo
        path={isWeddings ? "/weddings" : market.path}
        title={market.short && !isWeddings ? `${messages.meta.title} ${market.short}` : messages.meta.title}
        description={messages.meta.description}
        robots={robots}
        jsonLd={jsonLd}
        alternates={isWeddings ? [] : marketAlternates(absoluteUrl)}
        ogLocale={market.ogLocale}
        imageAlt={messages.meta.imageAlt}
        {...(isWeddings ? { image: "/weddings/og-weddings.jpg" } : {})}
      />
      <Header user={currentUser} onSignedOut={handleSignedOut} />
      <MarketBanner current={market} suggested={suggested} />
      <main className={`overflow-x-hidden mb-10 ${isWeddings ? "bg-wed-ivory pb-14 lg:pb-0" : "bg-white"}`}>
        {isWeddings ? (
          <WeddingSections onCreateCapsule={openCreateCapsule} openFrom={openFrom} />
        ) : (
          <>
        <Hero onCreateCapsule={openCreateCapsule} />
        <SmartFeatures/>
        <LocalServices />
        <ShareQr />
        <LocalFunctions />
        <Comparison />
        <LocalComparison />
        <Plans onChoosePlan={openFrom} />
        <LocalComparison name="versus" />
        <GuestJoin />
        <TryDemo onTryDemo={openFrom("try_demo")} />
        <HowItWorks/>
        <CreateCapsuleCta onCreateCapsule={openCreateCapsule} />
        <Occasions />
        <AboutCapsule />
        <Faq />
          </>
        )}
      </main>
      <Footer />
      <CreateCapsuleModal
        open={capsuleModal.open}
        customerId={capsuleModal.customerId}
        onClose={closeCapsuleModal}
        onCreated={handleCapsuleCreated}
      />
      <p
        role="status"
        aria-live="polite"
        className={`fixed inset-x-0 bottom-6 z-40 mx-auto w-fit max-w-[90%] rounded-full bg-brand-ink px-5 py-2.5 text-center font-inter text-[14px] font-medium text-white shadow-lg transition-opacity ${
          notice ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {notice}
      </p>
    </>
  );
}
