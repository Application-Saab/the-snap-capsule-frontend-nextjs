import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "../../lib/locale";

// Apple Services ID (Apple Developer → Identifiers → Services IDs), e.g.
// com.thesnapcapsule.web. Empty = Apple sign-in not set up: the button shows
// "coming soon" instead (see LoginCard).
export const APPLE_CLIENT_ID = process.env.NEXT_PUBLIC_APPLE_CLIENT_ID || "";
// Must be one of the "Return URLs" registered on that Services ID. Apple's
// popup reports back to this page; nothing is loaded from this address.
const REDIRECT_URI = process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI || "";

// Apple's sign-in window in the page's language.
const APPLE_LOCALES = { en: "en_US", de: "de_DE", fr: "fr_FR", es: "es_ES", it: "it_IT", ja: "ja_JP" };
const appleScript = (language) =>
  `https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/${APPLE_LOCALES[language] || "en_US"}/appleid.auth.js`;

const randomState = () => {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};

/**
 * Round Apple button for the login popup ("Sign in with Apple", popup mode).
 *
 * Flow: when shown, it asks our backend for a one-time nonce
 * (GET /api/auth/apple/nonce, also kept in an httpOnly cookie) and prepares
 * Apple's script with it. A tap opens Apple's window straight away: Face ID /
 * Touch ID on Apple devices, Apple's sign-in page elsewhere. Browsers only
 * allow a popup opened directly by a tap, which is why the nonce is fetched
 * beforehand. Apple then returns a signed ID token (and, the first time only,
 * the user's name), passed to `onCredential({ idToken, firstName, lastName })`.
 * The backend checks the token and its nonce.
 *
 * `onError(message?)`: Apple or the network failed (no message: the user just
 * closed Apple's window, nothing to show).
 */
export default function AppleSignInButton({ label, onClick, onCredential, onError, disabled = false, children }) {
  const { market } = useLocale();
  const [ready, setReady] = useState(false);
  const pending = useRef(null); // { state } of the prepared sign-in
  const callbacks = useRef({ onCredential, onError });
  callbacks.current = { onCredential, onError };

  // Gets a fresh nonce and hands it to Apple's script. Runs when the button
  // appears and again after every attempt (a nonce works once).
  // One at a time: the backend's cookie holds only the latest nonce, so two
  // overlapping requests could leave Apple with a different nonce than the
  // cookie (script load and mount both call this). A call made while one is
  // running reuses it.
  const inFlight = useRef(null);
  const prepare = useCallback(() => {
    if (!inFlight.current) {
      inFlight.current = fetchNonceAndInit().finally(() => {
        inFlight.current = null;
      });
    }
    return inFlight.current;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchNonceAndInit() {
    setReady(false);
    if (!window.AppleID || !window.AppleID.auth) return;
    try {
      const res = await fetch("/api/auth/apple/nonce", { credentials: "same-origin", cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.nonce) throw new Error(data.message || "nonce");
      const state = randomState();
      window.AppleID.auth.init({
        clientId: APPLE_CLIENT_ID,
        scope: "name email",
        redirectURI: REDIRECT_URI || `${window.location.origin}/`,
        state,
        nonce: data.nonce,
        usePopup: true,
      });
      pending.current = { state };
      setReady(true);
    } catch {
      pending.current = null;
    }
  }

  useEffect(() => {
    if (window.AppleID && window.AppleID.auth) prepare();
  }, [prepare]);

  async function handleClick() {
    if (onClick) onClick();
    if (disabled) return;
    if (!ready || !pending.current) {
      // Script or nonce not ready (slow network, or the backend refused).
      if (callbacks.current.onError) callbacks.current.onError("unavailable");
      prepare();
      return;
    }
    const { state } = pending.current;
    pending.current = null;
    setReady(false);
    try {
      // Called directly in the tap, so the browser allows Apple's window.
      const response = await window.AppleID.auth.signIn();
      const auth = response && response.authorization;
      if (!auth || !auth.id_token || auth.state !== state) throw new Error("mismatch");
      const name = (response.user && response.user.name) || {};
      await callbacks.current.onCredential({
        idToken: auth.id_token,
        firstName: name.firstName || undefined,
        lastName: name.lastName || undefined,
      });
    } catch (err) {
      const reason = err && (err.error || err.message);
      // Closing Apple's window isn't an error worth showing.
      const cancelled = reason === "popup_closed_by_user" || reason === "user_cancelled_authorize";
      if (callbacks.current.onError) callbacks.current.onError(cancelled ? undefined : "failed");
    } finally {
      prepare();
    }
  }

  return (
    <>
      <Script src={appleScript(market && market.language)} strategy="afterInteractive" onLoad={prepare} onReady={prepare} />
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={handleClick}
        disabled={disabled}
        className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition hover:shadow-[0_4px_16px_rgba(0,0,0,0.14)] disabled:opacity-60"
      >
        {children}
      </button>
    </>
  );
}
