import BrandLogo from "../BrandLogo";
import MarketSwitcher from "../MarketSwitcher";
import { NAV_HREFS } from "./data";
import { useMessages } from "../../lib/locale";
import { MenuIcon } from "./icons";

// The three-line (hamburger) menu is hidden for now. Set to true to show it
// again; its links are NAV_HREFS in ./data.js (labels: header.nav in locales/*.json).
const SHOW_MENU = false;

// Logo + country selector (+ hamburger menu when SHOW_MENU). The menu opens
// with a native <details> element so it works without client-side JavaScript.
export default function Header() {
  const { header } = useMessages();
  return (
    <header className="sticky top-0 z-30 bg-white shadow-header">
      <div className="mx-auto flex h-[66px] w-full max-w-[780px] items-center justify-between px-4">
        <BrandLogo />

        <div className="flex items-center gap-1">
          <MarketSwitcher />
          {SHOW_MENU ? (
            <details className="group relative">
              <summary
                className="flex h-10 w-10 cursor-pointer items-center justify-center text-brand"
                aria-label={header.openMenu}
              >
                <MenuIcon />
              </summary>
              <nav
                className="absolute right-0 top-12 w-52 overflow-hidden rounded-xl border border-black/5 bg-white py-2 shadow-lg"
                aria-label={header.mainNav}
              >
                {NAV_HREFS.map((href, i) => (
                  <a
                    key={href}
                    href={href}
                    className="block px-4 py-2.5 font-inter text-sm font-medium text-brand-ink hover:bg-brand/5"
                  >
                    {header.nav[i]}
                  </a>
                ))}
              </nav>
            </details>
          ) : null}
        </div>
      </div>
    </header>
  );
}
