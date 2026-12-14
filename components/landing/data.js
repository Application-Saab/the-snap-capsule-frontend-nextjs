// Images, icons and prices for the landing page (Figma landing page design,
// frame 10750:5359, mobile 393px). Images live in /public/landing.
// All TEXT is in locales/<language>.json; lists here line up with the lists
// there by position (the 1st image goes with the 1st title, and so on).

const img = (name, ext = "png") => `/landing/${name}.${ext}`;

// Menu links; labels are header.nav in locales/*.json (same order).
export const NAV_HREFS = ["#features", "#how-it-works", "#plans", "#demo", "#faq"];

// smartFeatures.items in locales/*.json
export const SMART_FEATURES = [
  { image: img("feature-private-locker", "webp") },
  { image: img("feature-galleries", "webp") },
  { image: img("feature-like-share", "webp") },
  { image: img("feature-face-recognition", "webp") },
  { image: img("feature-albums", "webp") },
  { image: img("feature-add-photos", "webp") },
];

// plans.items in locales/*.json (name, variant, features, button).
export const PLANS = [
  {
    // Price per currency (yearly). Each country page (lib/markets.js) shows
    // the price in its own currency; a currency missing here falls back to INR.
    // Set 2026-12-14 as rounded price points, roughly $2.99 / $4.99 abroad.
    // Change any number here and rebuild; nothing else needs editing.
    //       India    USA       UK        Euro (DE/FR/ES/IT)  Australia  Canada     UAE         Japan
    prices: { INR: 199, USD: 2.99, GBP: 2.49, EUR: 2.99, AUD: 4.49, CAD: 3.99, AED: 10.99, JPY: 450 },
    period: "year",
  },
  {
    prices: { INR: 399, USD: 4.99, GBP: 3.99, EUR: 4.99, AUD: 7.49, CAD: 6.99, AED: 18.99, JPY: 750 },
    period: "year",
  },
];

// Cards 3–5 have no image yet: they sit outside the Figma frame's visible
// area and could not be exported. Drop the files into /public/landing with
// these names and set `image` to show them.
// guestJoin.steps in locales/*.json
export const GUEST_STEPS = [
  { image: img("guest-invite", "webp") },
  { image: img("guest-profile", "webp") },
  { image: img("guest-moment", "webp") },
  { image: img("guest-like-comment", "webp") },
  { image: img("guest-memories", "webp") },
];

// tryDemo.perks in locales/*.json
export const DEMO_PERKS = [
  { icon: "bolt", side: "right", top: 120 },
  { icon: "shield", side: "left", top: 155 },
  { icon: "clock", side: "right", top: 210 },
  { icon: "cursor", side: "left", top: 240 },
];

// howItWorks.steps in locales/*.json
export const HOW_IT_WORKS = [
  { image: img("how-create", "webp"), bg: "#f6f2fe" },
  { image: img("how-add-photos", "webp"), bg: "#fdf8f3" },
  { image: img("how-share-link", "webp"), bg: "#f5f3fe" },
  { image: img("how-ai", "webp"), bg: "#f1f5fe" },
  { image: img("how-enjoy", "webp"), bg: "#fdf2fa" },
  { image: img("how-scan-qr", "webp"), bg: "#fff7ec" },
];

// occasions.items in locales/*.json
export const OCCASIONS = [
  { image: img("occ-birthday", "webp") },
  { image: img("occ-wedding", "webp") },
  { image: img("occ-corporate", "webp") },
  { image: img("occ-trip", "webp") },
  { image: img("occ-babyshower", "webp") },
];

// "What is Snap Capsule?" section: about.points in locales/*.json (icons in the same order).
export const ABOUT_ICONS = ["qr", "face", "lock", "globe"];

export const IMAGES = {
  appPhone: img("app-phone","webp"),
  heroAvatars: img("hero-avatars"),
  qrPhoto: img("qr-share-photo","webp"),
  qrSteps: img("qr-share-steps"),
  oldWayFolder: img("old-way-folder","webp"),
  capsuleFolder: img("capsule-folder","webp"),
  createCapsuleBox: img("create-capsule-box","webp"),
};

export const AVATARS = [
  { initials: "A", color: "#F4A261" },
  { initials: "R", color: "#2A9D8F" },
  { initials: "S", color: "#E76F51" },
  { initials: "M", color: "#8E7DBE" },
];