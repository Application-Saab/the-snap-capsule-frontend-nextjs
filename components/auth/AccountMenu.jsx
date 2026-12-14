import { useEffect, useRef, useState } from "react";
import { useMessages } from "../../lib/locale";
import { signOut } from "../../lib/session";

/**
 * Header button for a signed-in user: their picture (or first letter), and a
 * small menu showing who is signed in plus "Sign out". Renders nothing when
 * no one is signed in. `onSignedOut` runs after the session is cleared.
 */
export default function AccountMenu({ user, onSignedOut }) {
  const { account: t } = useMessages();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const ref = useRef(null);

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  const label = user.name || user.email || "";
  const initial = (label.trim()[0] || "?").toUpperCase();

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    setBusy(false);
    setOpen(false);
    if (onSignedOut) onSignedOut();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.menu}
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-brand/20 bg-brand/10 font-inter text-[15px] font-semibold text-brand transition hover:border-brand/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
      >
        {user.avatarUrl && !imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatarUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          initial
        )}
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 z-40 w-64 overflow-hidden rounded-xl border border-black/5 bg-white py-2 shadow-lg"
        >
          <div className="border-b border-black/5 px-4 pb-2.5 pt-1.5">
            <p className="font-inter text-[11px] text-black/50">{t.signedInAs}</p>
            {user.name ? <p className="truncate font-inter text-sm font-semibold text-brand-ink">{user.name}</p> : null}
            {user.email ? <p className="truncate font-inter text-[13px] text-black/70">{user.email}</p> : null}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={busy}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left font-inter text-sm font-medium text-brand-ink hover:bg-brand/5 disabled:opacity-60"
          >
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 4H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3M13 14l4-4-4-4M17 10H8" />
            </svg>
            {busy ? t.signingOut : t.signOut}
          </button>
        </div>
      ) : null}
    </div>
  );
}
