This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## How the website talks to the backend (same as Hora)

```
Browser  ──  https://thesnapcapsule.com/api/*  ──▶  Express backend (snap-capsule-backend)
              (web server on the live site; next.config rewrite locally)
Next.js server-rendered pages ──  BACKEND_URL  ──▶  same backend (on the server: http://localhost:5001)
```

- Like Hora, the **browser calls the backend directly** at `/api/...` on the website's own domain. This app has **no `/api` routes of its own**.
- Unlike Hora (token in `localStorage`), the login is an **httpOnly cookie `sc_session` set by the backend**. Page JavaScript can't read it, and the browser sends it with every `/api` request.
- **Server-rendered pages** (`/` for the signed-in user, `/weblink-gallery` for the capsule) read that cookie and call the backend at `BACKEND_URL`.
- **`next.config.ts`** rewrites `/api/:path*` to `BACKEND_URL`, so local development works exactly like the live site. On the live server the web server sends `/api/*` to the backend first.
- **The backend's `CORS_ORIGINS`** must include the website's address (`http://localhost:3000` locally, `https://thesnapcapsule.com` live). The backend refuses logins and other POSTs from any other site.

Create `.env.local` with:

```
# Google OAuth Web client ID (public)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=238383179178-dn4hei0qsd1t5ge037bghbispjr0gsoj.apps.googleusercontent.com
# Where the Express backend runs (server-only): 5000 locally, 5001 on the live server
BACKEND_URL=http://localhost:5000
```

Restart `npm run dev` after changing it, since the rewrite is read at startup. On the live server, rebuild (`npm run build`) after changing `BACKEND_URL`. The backend must be running; locally it prints the email code in its terminal when SMTP isn't set up. For Google, the site's address (e.g. `http://localhost:3000`) must be in the OAuth client's Authorised JavaScript origins.

## Guides (`/guides`)

SEO guide pages in English, one per search topic, for every English-speaking country (not copied per country, to avoid duplicate pages):

| Page | Main searches |
|---|---|
| `/guides/wedding-photo-qr-code` | qr code for wedding photos, wedding photo qr code, wedding photo upload qr code |
| `/guides/wedding-photo-sharing-website` | wedding photo sharing website / app, share wedding photos with guests, wedding guest photo album |
| `/guides/collect-wedding-photos-from-guests` | collect wedding photos from guests, collect photos from guests |
| `/guides/face-recognition-photo-sharing` | AI / face recognition photo sharing, selfie based photo sharing, AI event photo gallery |

- **Content:** one Markdown file per guide in `content/guides/` (how to write one: `content/guides/README.md`). Pages are built at `npm run build` (static, fast).
- **Each page:** title/description for Google, short answer box, contents, article, call to action, FAQ (tap to open), related guides, breadcrumb; JSON-LD `Article`, `BreadcrumbList` and `FAQPage`.
- **`/guides`** lists all guides (newest first); both are in the sitemap, dated by each guide's `updated`.
- **Buttons** go to `/?start=capsule&from=<guide>`: the visitor lands on their own country page with the Create Capsule popup open, and GA records `cta_click {cta: "guide", guide}`.
- Every page's footer links to `/guides` ("Photo sharing guides", translated, marked as English on other languages).

## Login (email code + Google)

"Create Capsule" and "Create Now" open a login popup (there is no `/login` page). Users sign in with a 4-digit code sent to their email, or with Google. The popup calls the backend's `POST /api/auth/email/request-otp`, `POST /api/auth/email/verify-otp` and `POST /api/auth/google`. On success the backend sets the session cookie and returns the user.

## Create Event Capsule

1. The user clicks **Create Capsule** (or **Create Now**) and signs in in the popup, if they aren't already. The home page knows from the server whether they're signed in.
2. The popup shows **"Let's Create Your Capsule"**: **Event Name** (2–80 characters) and **Event Date** (`YYYY-MM-DD`).
3. **Create Event Capsule** posts straight to the backend:

```
POST /api/internal/create-event-capsule        (signed in by the sc_session cookie)
{ "eventName": "Rahul's Wedding", "eventDate": "2026-12-05", "customerId": "<signed-in user's id>" }

→ 201 { "error": false, "data": { "folderId", "eventName", "eventDate", "shortCode", "status", "webLink" } }
```

4. On success the user is taken to **`/weblink-gallery?galleryId=<folderId>`**, the page the backend's `webLink` points to. It's server-rendered: it loads the capsule from `GET {BACKEND_URL}/api/internal/event-capsule/<galleryId>` and shows the event name, date, actions and the photo area.

`/weblink-gallery` is for the signed-in owner for now: signed-out visitors go to the home page, and other users' capsules show 404. Photo uploads, albums, sharing and QR show "coming soon".

## Country pages (markets)

One page per country market, plus the default English page at `/`, all from **one template** (`components/landing/LandingPage`) and **one list** (`lib/markets.js`):

| Address | Market | Page language | Currency | hreflang |
|---|---|---|---|---|
| `/` | English (default, shown as "English" in the selector) | English | INR | `x-default`, `en` |
| `/in` | India | English | INR | `en-IN` |
| `/us` | United States | English | USD | `en-US` |
| `/gb` | United Kingdom | English | GBP (incl. VAT) | `en-GB` |
| `/au` | Australia | English | AUD (incl. GST) | `en-AU` |
| `/ca` | Canada | English | CAD | `en-CA` |
| `/ae` | United Arab Emirates | English | AED | `en-AE` |
| `/de` | Deutschland | German | EUR (inkl. MwSt.) | `de-DE`, `de` |
| `/fr` | France | French | EUR (TTC) | `fr-FR`, `fr` |
| `/es` | España | Spanish | EUR (IVA incluido) | `es-ES`, `es` |
| `/it` | Italia | Italian | EUR (IVA inclusa) | `it-IT`, `it` |
| `/jp` | 日本 | Japanese | JPY (税込) | `ja-JP`, `ja` |

`/` is the default: English with ₹ prices. It also carries `x-default` and `en`, so searchers from any country without its own page land there.

- **Prices:** each plan's `prices` in `components/landing/data.js`, one number per currency (INR, USD, GBP, EUR, AUD, CAD, AED, JPY). Every country page shows its own currency; a currency missing there falls back to INR. Change a number and rebuild.
- **SEO:** every market page has its own canonical URL, `<html lang>`, Open Graph locale, product structured data in its currency, and `hreflang` links to all the others (also in `/sitemap.xml`). The footer links every market, so crawlers find them all.
- **Choosing a market:** the header's country selector links to each page. The choice is saved in the `sc_market` cookie, and `/` then opens that page directly.
- **Country suggestion, no automatic redirect:** `/` is the global English page and never redirects by IP address. When the visitor's country (found from the IP with the offline `geoip-country` list; the IP isn't stored) has its own page, a small banner offers it ("Visiting from the US? …"); search engines never see the banner. A country picked in the menu or the banner (`sc_market` cookie) is remembered, and opening `/` then goes to that country's page. The same banner shows on any other country's page opened directly (e.g. a shared `/de` link from India). An IP redirect from `/` was removed in Dec 2026: Googlebot crawls mostly from the US, so Google treated `/` as the main page and did not index `/us` ("Duplicate, Google chose different canonical than user").
- **Dates** follow the market (5 December 2026 / December 5, 2026). The capsule page uses the saved market.
- **Adding a market:** add an entry to `MARKETS` in `lib/markets.js`, its flag in `public/flags/`, and its currency to each plan's `prices`. A market in a new language needs a `locales/<language>.json` first (see below): an English page marked as German hurts SEO.

### Page text and translations

All landing-page and popup text lives in `locales/`, one file per language: `en.json` (the source), `de.json`, `fr.json`, `es.json`, `it.json`, `ja.json`. Images, links and prices stay in `components/landing/data.js`, and lists in both files are in the same order.

- **Changing or adding text:** edit `en.json`, then make the same change in each other file, keeping the keys, the order of list items, and placeholders such as `{country}` or `{length}` exactly as they are. "Snap Capsule" and "Event Capsule" are never translated.
- **Country text:** a country page can replace parts of its language's text and add its own sections in `locales/markets/<market id>.json` (USA: `locales/markets/us.json` for `/us`; register it in `MARKET_TEXT` in `lib/messages.server.js`). It's laid over the language file, so anything it doesn't mention stays the same; lists such as `faq.items` are replaced whole. Its own sections live under `local` and only render where present (`components/landing/LocalSections.jsx`: `local.functions` → "One capsule for every event", `local.comparison` → the comparison table). Other pages are unaffected. The country's FAQ also feeds that page's FAQ structured data. **`us.json` mentions the US prices ($2.99 / $4.99) in its description and FAQ: update them there too if prices change.**
- **Check before every commit:** `npm run i18n:check` lists any missing or extra key (and, for country files, any key that isn't in `en.json`), a list with a different length, empty text or a changed placeholder.
- **A text not translated yet** shows in English on that page (each language is merged over English), so the page never breaks, but translate it before release.
- Only the page's own language is sent to the browser. Components read text with `useMessages()` from `lib/locale.js`; `fmt(text, { name })` in `lib/i18n.js` fills placeholders. The weblink gallery page stays in English for now.
- Title Case in the hero and plan names is English-only CSS (`:lang(en)`); other languages use the case written in their file.
- **Country data:** `geoip-country` uses MaxMind's GeoLite2 data ("This product includes GeoLite2 data created by MaxMind, available from https://www.maxmind.com"). Refresh it with `npm update geoip-country` every month or two.

## Google Analytics

GA4 (Measurement ID `G-NXVQFLLPZ2`) is loaded in `pages/_app.js` via `lib/analytics.js`.

- **Page views:** recorded automatically by GA4 Enhanced measurement, including pages opened inside the site.
- **Events:**

  | Event | When | Parameters |
  |---|---|---|
  | `login` | email-code or Google login succeeds | `method`: `email` / `google` (round button) / `google_one_tap` (account chooser that opens with the popup) |
  | `card_click` | a (non-clickable) card is clicked in "Smart Features" or "Perfect For Every Occasion" | `section`: `smart_features` / `occasions`; `card`: the card title (e.g. `Face Recognition`, `Birthday Party`) |
  | `create_capsule` | a **new** Event Capsule is created (not when the same event already existed) | none |
  | `market_change` | a country is picked in the header selector or the country banner | `market` (e.g. `gb`), `from`: `switcher` / `banner` |
  | `cta_click` | "Choose Annual Plan" or "Try Free Demo" is clicked (opens the sign-in / Create Capsule popup) | `cta`: `plan_photos` / `plan_photos_videos` / `try_demo` |
  | `logout` | "Sign out" in the account menu | – |
  | `login_option_click` | a sign-in button in the login popup is clicked | `option`: `google` / `apple` / `more` (Apple and "more" show "coming soon") |

- **Setting:** `NEXT_PUBLIC_GA_ID`, read at build time. Production builds use `G-NXVQFLLPZ2` when it isn't set. Development (`npm run dev`) sends nothing unless it's set. Set `NEXT_PUBLIC_GA_ID=` (empty) to turn Analytics off.
- Never send personal data (email, name, IDs) to Google Analytics.
- Check it in Analytics → **Reports → Realtime** or **Admin → DebugView**.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Wedding page (`/weddings`)

One global English page for wedding photo sharing, built from the Figma design "Section 1" (mobile, 390px).

- Route: `pages/weddings.js`; props: `lib/weddings.server.js`; sections: `components/weddings/WeddingSections.jsx` (rendered by the shared `LandingPage` with `page="weddings"`, so the header, footer and Create Capsule popup are the same as the home page).
- Text: `locales/pages/weddings.json` (English only), laid over `locales/en.json`. It also gives the reused home-page sections (smart features, services, comparison, FAQ) their wedding wording.
- Prices follow the visitor's country (saved choice, else IP), else US dollars; search engines see USD.
- Images: `public/weddings/` (WebP).
- In the sitemap (`OTHER_PAGES` in `pages/sitemap.xml.js`): update its `lastmod` when the page text changes.
