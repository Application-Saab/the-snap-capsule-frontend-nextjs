// Google Analytics 4 (gtag.js) for thesnapcapsule.com.
//
// Page views are recorded automatically by GA4's Enhanced measurement,
// including pages opened inside the site (it listens to browser history
// changes), so only our own events are sent from here:
//   login            { method: "google" | "email" }
//   create_capsule   (a new Event Capsule was created)
//   market_change    { market: "gb", from: "switcher" | "banner" }
//   cta_click        { cta: "plan_photos" | "plan_photos_videos" | "try_demo" }
//   logout           (signed out from the account menu)
// Never send personal data (email, name, IDs) to Google Analytics.
//
// Measurement ID: NEXT_PUBLIC_GA_ID (read at build time). Production builds
// default to Snap Capsule's ID; development sends nothing unless it's set.
// Set NEXT_PUBLIC_GA_ID= (empty) to turn Analytics off.

const DEFAULT_GA_ID = "G-NXVQFLLPZ2";

export const GA_ID =
  process.env.NEXT_PUBLIC_GA_ID ?? (process.env.NODE_ENV === "production" ? DEFAULT_GA_ID : "");

/** The inline script that starts gtag.js (loaded once, in pages/_app.js). */
export const gaInitScript = (id) => `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${id}');
`;

/** Sends a GA4 event. Does nothing when Analytics is off; never throws. */
export function trackEvent(name, params = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  try {
    if (typeof window.gtag !== "function") {
      // gtag.js hasn't started yet: queue the event the same way gtag does.
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer.push(arguments);
      };
    }
    window.gtag("event", name, params);
  } catch {
    // Analytics must never break the page.
  }
}
