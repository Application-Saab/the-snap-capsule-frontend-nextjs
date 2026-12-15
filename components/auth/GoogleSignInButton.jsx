import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMessages } from "../../lib/locale";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Google Identity Services script (also preloaded by the landing page).
export const GSI_SRC = "https://accounts.google.com/gsi/client";

// Google's library is set up once per page (setting it up again can close an
// open account chooser). Its answer goes to whichever button is on screen.
let initialized = false;
let onGoogleResponse = null;

/**
 * Google's official round "G" sign-in button (Google Identity Services).
 * When the user approves, Google calls back with an ID token, which is
 * passed to `onCredential(token, viaOneTap)`. `onClick` runs when the button
 * is clicked (the button is in Google's frame, so this uses Google's
 * click_listener).
 *
 * With `oneTap`, Google's account chooser ("One Tap") also opens by itself
 * as soon as the button is shown: the visitor's Google accounts signed in
 * to this browser are listed and one tap signs them in, without typing an
 * email. It's shown by the browser (FedCM), so it appears even though the
 * login popup is on top. Google decides when it's shown: not when no Google
 * account is signed in to the browser, and for a while after the visitor
 * closes it (the browser's cool-down). The round button always works.
 */
export default function GoogleSignInButton({ onCredential, onClick, disabled = false, oneTap = false }) {
  const { login: t } = useMessages();
  const holder = useRef(null);
  const callbackRef = useRef(onCredential);
  const clickRef = useRef(onClick);
  const [failed, setFailed] = useState(false);
  const prompted = useRef(false);

  callbackRef.current = onCredential;
  clickRef.current = onClick;

  const render = useCallback(() => {
    const gis = typeof window !== "undefined" && window.google && window.google.accounts && window.google.accounts.id;
    if (!gis || !holder.current || !CLIENT_ID) return;
    // select_by says how the account was picked: "btn…" for the round
    // button, anything else ("fedcm", "user", "auto"…) for One Tap.
    onGoogleResponse = (response) =>
      callbackRef.current(response.credential, !String(response.select_by || "").startsWith("btn"));
    if (!initialized) {
      initialized = true;
      gis.initialize({
        client_id: CLIENT_ID,
        callback: (response) => onGoogleResponse && onGoogleResponse(response),
        ux_mode: "popup",
        context: "signin",
        itp_support: true,
        use_fedcm_for_prompt: true,
        cancel_on_tap_outside: false,
      });
    }
    holder.current.innerHTML = "";
    gis.renderButton(holder.current, {
      type: "icon",
      shape: "circle",
      theme: "outline",
      size: "large",
      click_listener: () => {
        if (clickRef.current) clickRef.current();
      },
    });
    // render() runs several times (script load, React effect); show One Tap once.
    if (oneTap && !prompted.current) {
      prompted.current = true;
      gis.prompt();
    }
  }, [oneTap]);

  // The script may already be loaded when navigating back to this page.
  useEffect(() => {
    render();
  }, [render]);

  // Close the account chooser when the login popup closes.
  useEffect(
    () => () => {
      const gis = typeof window !== "undefined" && window.google && window.google.accounts && window.google.accounts.id;
      if (prompted.current && gis) gis.cancel();
    },
    [],
  );

  if (!CLIENT_ID) {
    return <CircleShell title={t.googleNotConfigured} muted onClick={onClick} />;
  }

  return (
    <>
      <Script
        src={GSI_SRC}
        strategy="afterInteractive"
        onLoad={render}
        onReady={render}
        onError={() => setFailed(true)}
      />
      <span
        className={`relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
        title={failed ? t.googleLoadFailed : t.googleContinue}
      >
        {/* Our own "G" stays underneath the whole time. Google's button is an
            iframe that takes a moment to load after renderButton(); until it
            has drawn, it's transparent and this "G" shows through, then
            Google's button covers it. Removing it on `ready` left an empty
            white circle for about a second (the "blinking"). */}
        <GoogleMark className="pointer-events-none absolute h-6 w-6" />
        <span ref={holder} aria-label={t.googleContinue} className="relative" />
      </span>
    </>
  );
}

function CircleShell({ title, muted, onClick }) {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <span
      onClick={onClick}
      className={`flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] ${
        muted ? "opacity-50" : ""
      }`}
      title={title}
      aria-label={title}
    >
      <GoogleMark className="h-6 w-6" />
    </span>
  );
}

// Static Google "G", shown while the official button loads.
function GoogleMark({ className = "" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
