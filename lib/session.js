// Browser-side sign-out. The backend clears the httpOnly session cookie
// (POST /api/auth/logout, same domain); page JavaScript can't remove it itself.
import { trackEvent } from "./analytics";

export async function signOut() {
  try {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  } catch {
    // Offline or backend down: the cookie stays, but the page still shows
    // signed-out; the next page load will show the real state.
  }
  // Google: don't pick the same account automatically on the next visit.
  try {
    const gis = window.google && window.google.accounts && window.google.accounts.id;
    if (gis) gis.disableAutoSelect();
  } catch {
    // Google's script not loaded: nothing to do.
  }
  trackEvent("logout");
}
