// Server-only helpers: which market a request belongs to.
//
// The visitor's country comes from their IP address, looked up in an offline
// list bundled with the site (geoip-country, MaxMind GeoLite2 data; refresh it
// with `npm update geoip-country` every month or two). No outside service is
// called and the IP isn't stored. Behind the web server the real IP is in
// X-Forwarded-For.
import geoip from "geoip-country";
import { MARKET_COOKIE, findMarket, marketForCountry } from "./markets";

function clientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const first = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "";
  return first || (req.socket && req.socket.remoteAddress) || "";
}

/** ISO country code for the request ("IN", "DE"…), or null. */
export function countryFromRequest(req) {
  try {
    const found = geoip.lookup(clientIp(req).replace(/^::ffff:/, ""));
    return found ? found.country : null;
  } catch {
    return null;
  }
}

/** The market the visitor picked before (sc_market cookie), or null. */
export function marketFromCookie(req) {
  const match = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${MARKET_COOKIE}=([^;]*)`));
  return match ? findMarket(decodeURIComponent(match[1])) : null;
}

// Search engine crawlers never get the banner: it's about the visitor's
// location, not the page, so it shouldn't be indexed.
const CRAWLER = /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|embedly|preview/i;

/**
 * The market page to suggest in the banner: the visitor's own country when
 * it has a page and it isn't the page they're on, and they haven't picked a
 * market themselves. Null otherwise.
 */
export function suggestedMarket(req, currentMarket) {
  if (marketFromCookie(req) || CRAWLER.test(req.headers["user-agent"] || "")) return null;
  const market = marketForCountry(countryFromRequest(req));
  return market && market.id !== currentMarket.id ? market : null;
}
