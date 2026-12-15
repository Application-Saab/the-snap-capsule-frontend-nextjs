import { useEffect, useRef, useState } from "react";
import GoogleSignInButton from "./GoogleSignInButton";
import AppleSignInButton, { APPLE_CLIENT_ID } from "./AppleSignInButton";
import OtpInput from "./OtpInput";
import { withVisitorId } from "../../lib/visitor";
import { trackEvent } from "../../lib/analytics";
import { fmt } from "../../lib/i18n";
import { useMessages } from "../../lib/locale";

const RESEND_FALLBACK_SECONDS = 60;
// The backend says how long its codes are (codeLength); 4 until it does.
const DEFAULT_CODE_LENGTH = 4;

/**
 * The Snap Capsule login card, two screens from the design:
 *   "Get Started"  – email → Get OTP, or Google, or Apple
 *   "Verification" – one box per digit of the emailed code → Continue
 * Shown inside the login popup (there is no separate /login page).
 *
 * @param headingId  id for the heading (the popup uses it as its label)
 * @param onSignedIn called with the signed-in user ({ id, email, name, ... })
 */
export default function LoginCard({ headingId = "login-heading", onSignedIn }) {
  const { login: t } = useMessages();
  const finish = (user) => {
    if (onSignedIn) onSignedIn(user || null);
  };
  const [step, setStep] = useState("email"); // email | code
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeLength, setCodeLength] = useState(DEFAULT_CODE_LENGTH);
  const [busy, setBusy] = useState(null); // null | "send" | "verify" | "google" | "apple"
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const codeInput = useRef(null);

  // Resend countdown.
  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  useEffect(() => {
    if (step === "code" && codeInput.current) codeInput.current.focus();
  }, [step]);

  // Calls the backend directly (same domain, /api/* → backend). On login the
  // backend sets the httpOnly session cookie; the token never reaches this page.
  // The visitor ID goes along so the backend links this browser to the account.
  async function post(url, body) {
    const res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(withVisitorId(body)),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  async function sendCode(event) {
    if (event) event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(t.invalidEmail);
      return;
    }
    const isResend = step === "code";
    setBusy("send");
    setError("");
    setInfo("");
    try {
      const { ok, data } = await post("/api/auth/email/request-otp", { email: trimmed });
      if (!ok) {
        if (data.retryAfter) setResendIn(Number(data.retryAfter));
        // Cooldown means a code was already sent: let the user enter it.
        if (data.code === "OTP_COOLDOWN") setStep("code");
        throw new Error(data.message || t.sendFailed);
      }
      setEmail(data.email || trimmed);
      setCode("");
      setCodeLength(Number(data.codeLength) || DEFAULT_CODE_LENGTH);
      setStep("code");
      setResendIn(Number(data.resendAfterSeconds) || RESEND_FALLBACK_SECONDS);
      if (isResend) {
        setInfo(t.newCodeSent);
        if (codeInput.current) codeInput.current.focus();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    if (code.length !== codeLength) {
      setError(fmt(t.enterCode, { length: codeLength }));
      return;
    }
    setBusy("verify");
    setError("");
    setInfo("");
    try {
      const { ok, data } = await post("/api/auth/email/verify-otp", { email, code });
      if (!ok) {
        if (data.code === "OTP_EXPIRED" || data.code === "OTP_TOO_MANY_ATTEMPTS") setResendIn(0);
        throw new Error(data.message || t.codeFailed);
      }
      trackEvent("login", { method: "email" });
      finish(data.user);
    } catch (err) {
      // Clear the boxes so the next try starts from the first one.
      setCode("");
      setError(err.message);
      setBusy(null);
      setTimeout(() => codeInput.current && codeInput.current.focus(), 0);
    }
  }

  // "Sign in with Apple": Apple's signed token (and the name, first time
  // only) goes to the backend, which checks it and signs the user in.
  async function handleAppleCredential({ idToken, firstName, lastName }) {
    setBusy("apple");
    setError("");
    setInfo("");
    try {
      const { ok, data } = await post("/api/auth/apple", { idToken, firstName, lastName });
      if (!ok) throw new Error(data.message || t.appleFailed);
      trackEvent("login", { method: "apple" });
      finish(data.user);
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  // Apple's window failed ("failed"), or wasn't ready yet ("unavailable").
  // Nothing to show when the user simply closed it.
  function handleAppleError(reason) {
    if (!reason) return;
    setInfo("");
    setError(reason === "unavailable" ? t.appleUnavailable : t.appleFailed);
  }

  // Apple (until APPLE_CLIENT_ID is set) and "more options" aren't available
  // yet: count the click in
  // Google Analytics (to see if people want them) and say so.
  function comingSoon(option) {
    trackEvent("login_option_click", { option });
    setError("");
    setInfo(option === "apple" ? t.appleSoon : t.moreSoon);
  }

  async function handleGoogleCredential(credential, viaOneTap = false) {
    setBusy("google");
    setError("");
    try {
      const { ok, data } = await post("/api/auth/google", { credential });
      if (!ok) throw new Error(data.message || t.googleFailed);
      trackEvent("login", { method: viaOneTap ? "google_one_tap" : "google" });
      finish(data.user);
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  const resendLabel =
    resendIn > 0
      ? fmt(t.resendIn, { time: `${Math.floor(resendIn / 60)}:${String(resendIn % 60).padStart(2, "0")}` })
      : t.resend;

  const status = (
    <div className="relative mt-3 min-h-[20px] text-center font-inter text-[13px]" role="status" aria-live="polite">
      {error ? <span className="text-danger">{error}</span> : null}
      {!error && info ? <span className="text-black/60">{info}</span> : null}
      {!error && (busy === "google" || busy === "apple") ? <span className="text-brand">{t.signingIn}</span> : null}
    </div>
  );

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#f4ecf6] via-[#faf6fb] to-white px-6 pb-6 pt-8 shadow-[0_10px_30px_rgba(151,83,140,0.10)]">
      <Swirl />
      <Sparkle className="left-5 top-[110px] h-4 w-4 text-brand/40" />
      <Sparkle className="left-[60px] top-[135px] h-5 w-5 text-brand/50" />
      <Sparkle className="right-6 top-[150px] h-4 w-4 text-[#f0a8c8]" />
      <Sparkle className="bottom-4 left-5 h-5 w-5 text-brand/30" />

      {step === "email" ? (
        <>
          <div className="relative text-center">
            <p className="font-inter text-[16px] font-medium text-[#6d6a9c]">{t.welcome}{" "}
              <span className="notranslate" translate="no">
                Snap Capsule
              </span>
            </p>
            <h1 id={headingId} className="mt-1 font-poppins text-[34px] font-bold leading-tight text-brand-ink">
              {t.getStarted}{" "}
              <span className="relative inline-block text-brand">
                {t.getStartedAccent}
                <Underline />
              </span>
            </h1>
            <p className="mt-3 font-inter text-[16px] text-[#6d6a9c]">{t.emailIntro}</p>
          </div>

          <form className="relative mt-6" onSubmit={sendCode} noValidate>
            <label htmlFor="login-email" className="sr-only">
              {t.emailLabel}
            </label>
            <input
              id="login-email"
              type="email"
              inputMode="email"
              placeholder={t.emailPlaceholder}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy !== null}
              className="h-[52px] w-full rounded-[12px] border border-black/10 bg-white px-4 font-inter text-[16px] text-black shadow-[0_2px_8px_rgba(0,0,0,0.06)] outline-none placeholder:text-black/40 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="submit"
              disabled={busy !== null}
              className="mt-5 flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-brand font-inter text-[18px] font-bold text-white shadow-[0_4px_10px_rgba(151,83,140,0.25)] transition hover:bg-[#82467a] disabled:opacity-60"
            >
              {busy === "send" ? t.sendingCode : <>{t.getOtp} <span aria-hidden>→</span></>}
            </button>
          </form>

          {status}

          <div className="relative mt-1 flex items-center gap-3 font-inter text-[13px] text-black/40" aria-hidden>
            <span className="h-px flex-1 bg-black/10" />
            {t.or}
            <span className="h-px flex-1 bg-black/10" />
          </div>

          <div className="relative mt-5 flex items-center justify-center gap-[50px]">
            <GoogleSignInButton
              oneTap
              onCredential={handleGoogleCredential}
              onClick={() => trackEvent("login_option_click", { option: "google" })}
              disabled={busy !== null}
            />
            {APPLE_CLIENT_ID ? (
              <AppleSignInButton
                label={t.appleContinue}
                onClick={() => trackEvent("login_option_click", { option: "apple" })}
                onCredential={handleAppleCredential}
                onError={handleAppleError}
                disabled={busy !== null}
              >
                <AppleMark />
              </AppleSignInButton>
            ) : (
              <ComingSoonCircle label={t.appleLabel} onClick={() => comingSoon("apple")}>
                <AppleMark />
              </ComingSoonCircle>
            )}
            <ComingSoonCircle label={t.moreLabel} onClick={() => comingSoon("more")}>
              <span className="flex gap-[3px]" aria-hidden>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="h-[6px] w-[6px] rounded-full bg-black/25" />
                ))}
              </span>
            </ComingSoonCircle>
          </div>
        </>
      ) : (
        <>
          <div className="relative text-center">
            <p className="font-inter text-[16px] font-medium text-[#6d6a9c]">{t.welcome}{" "}
              <span className="notranslate" translate="no">
                Snap Capsule
              </span>
            </p>
            <h1 id={headingId} className="mt-1 font-poppins text-[32px] font-bold leading-tight text-brand-ink">
              <span className="relative inline-block">
                {t.verification}
                <Underline />
              </span>
            </h1>
            <p className="mt-4 font-inter text-[15px] leading-[21px] text-[#6d6a9c]">
              {t.checkEmail}
              <br />
              {t.otpTo} <strong className="break-all font-semibold text-brand">{email}</strong>
            </p>
          </div>

          <form className="relative mt-6" onSubmit={verifyCode} noValidate>
            <OtpInput
              ref={codeInput}
              length={codeLength}
              value={code}
              onChange={(next) => {
                setCode(next);
                if (error) setError("");
              }}
              disabled={busy === "verify"}
              invalid={Boolean(error)}
            />
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => sendCode()}
                disabled={resendIn > 0 || busy !== null}
                className="font-inter text-[12px] font-medium text-black underline underline-offset-2 disabled:text-black/40 disabled:no-underline"
              >
                {busy === "send" ? t.sending : resendLabel}
              </button>
            </div>

            {status}

            <button
              type="submit"
              disabled={busy !== null || code.length !== codeLength}
              className="mt-2 flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-brand font-inter text-[18px] font-bold uppercase text-white shadow-[0_4px_10px_rgba(151,83,140,0.25)] transition hover:bg-[#82467a] disabled:opacity-60"
            >
              {busy === "verify" ? t.verifying : <>{t.continue} <span aria-hidden>→</span></>}
            </button>
          </form>
        </>
      )}

      <ul className="relative mt-6 flex items-center justify-center gap-3 font-inter text-[11px] text-brand">
        <TrustItem icon="shield">{t.secure}</TrustItem>
        <span className="h-3 w-px bg-brand/30" aria-hidden />
        <TrustItem icon="bolt">{t.fast}</TrustItem>
        <span className="h-3 w-px bg-brand/30" aria-hidden />
        <TrustItem icon="headset">{t.support}</TrustItem>
      </ul>
    </section>
  );
}

// Apple logo for the Apple sign-in button.
function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 text-[#1677ff]" aria-hidden>
      <path
        fill="currentColor"
        d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.75.73 1.05 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.47-.03-.01-2.27-.87-2.29-3.51zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.64-1.05 1.67-.92 2.66.97.08 1.96-.49 2.56-1.21z"
      />
    </svg>
  );
}

// Not available yet, but clickable so the click can be counted (a disabled
// button doesn't report clicks); the label says "coming soon".
function ComingSoonCircle({ label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white opacity-60 shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition hover:opacity-80"
    >
      {children}
    </button>
  );
}

function TrustItem({ icon, children }) {
  const paths = {
    shield: (
      <>
        <path d="M8 1.5l5.5 2v4.2c0 3.3-2.3 5.7-5.5 6.8-3.2-1.1-5.5-3.5-5.5-6.8V3.5z" />
        <path d="M5.5 8l1.7 1.7L10.6 6.3" />
      </>
    ),
    bolt: <path d="M9.5 1.5L3 9.5h5l-1 5 6.5-8h-5z" />,
    headset: (
      <>
        <path d="M2.5 9V8a5.5 5.5 0 0 1 11 0v1" />
        <rect x="2" y="9" width="3" height="4" rx="1" />
        <rect x="11" y="9" width="3" height="4" rx="1" />
      </>
    ),
  };
  return (
    <li className="flex items-center gap-1">
      <svg viewBox="0 0 16 16" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {paths[icon]}
      </svg>
      {children}
    </li>
  );
}

function Sparkle({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={`pointer-events-none absolute ${className}`} aria-hidden>
      <path fill="currentColor" d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0z" />
    </svg>
  );
}

function Underline() {
  return (
    <svg viewBox="0 0 160 14" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-[10px] w-full text-brand" aria-hidden>
      <path d="M3 10c40-7 100-9 154-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Swirl() {
  return (
    <svg viewBox="0 0 200 120" className="pointer-events-none absolute -left-6 -top-4 h-[120px] w-[200px] text-brand/10" aria-hidden>
      <path d="M0 90C40 40 90 20 200 10" fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="round" />
      <path d="M0 60C50 20 110 5 190 0" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}
