import Seo from "../components/Seo";
import BrandLogo from "../components/BrandLogo";
import AccountMenu from "../components/auth/AccountMenu";
import CapsuleHome from "../components/capsule/CapsuleHome";
import { backendUrl, clearedSessionCookie, fetchCurrentUser, getSessionToken } from "../lib/auth";
import { marketFromCookie } from "../lib/geo";
import { marketProps } from "../lib/markets";

// /weblink-gallery?galleryId=<folder _id>: the Event Capsule page the
// backend's webLink points to. Server-rendered for the signed-in owner.
export async function getServerSideProps({ req, res, query }) {
  const galleryId = typeof query.galleryId === "string" ? query.galleryId : "";
  if (!galleryId) return { notFound: true };

  const token = getSessionToken(req);
  if (!token) return { redirect: { destination: "/", permanent: false } };

  // The signed-in user, for the account menu (loaded alongside the capsule).
  const userPromise = fetchCurrentUser(token);
  let backendRes;
  try {
    backendRes = await fetch(backendUrl(`/api/internal/event-capsule/${encodeURIComponent(galleryId)}`), {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error("Couldn't reach the backend to load the capsule.");
  }
  if (backendRes.status === 401) {
    res.setHeader("Set-Cookie", clearedSessionCookie());
    return { redirect: { destination: "/", permanent: false } };
  }
  if (backendRes.status === 404) return { notFound: true };
  const data = await backendRes.json().catch(() => ({}));
  if (!backendRes.ok || data.error || !data.data) {
    throw new Error(`Couldn't load capsule ${galleryId} (status ${backendRes.status})`);
  }

  res.setHeader("Cache-Control", "private, no-store");
  const capsule = data.data;
  // Dates follow the market the visitor picked (default: international).
  const market = marketFromCookie(req);
  return {
    props: {
      user: await userPromise,
      market: market ? marketProps(market) : null,
      capsule: {
        id: capsule.folderId,
        name: capsule.eventName,
        eventDate: capsule.eventDate,
        shortCode: capsule.shortCode || null,
      },
    },
  };
}

export default function WeblinkGalleryPage({ capsule, user }) {
  return (
    <>
      <Seo title={`${capsule.name} — Snap Capsule`} path="/weblink-gallery" robots="noindex, nofollow" />
      <div className="min-h-screen bg-white">
        <header className="sticky top-0 z-30 bg-white shadow-header">
          <div className="mx-auto flex h-[66px] w-full max-w-[780px] items-center justify-between px-4">
            <BrandLogo />
            {/* After "Sign out" this page can't be shown: go to the home page. */}
            <AccountMenu user={user} onSignedOut={() => window.location.assign("/")} />
          </div>
        </header>
        <main>
          <CapsuleHome capsule={capsule} />
        </main>
      </div>
    </>
  );
}
