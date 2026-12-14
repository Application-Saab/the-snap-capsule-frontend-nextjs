import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/roboto/600-italic.css";
import "../app/globals.css";
import { useEffect } from "react";
import Script from "next/script";
import { LocaleProvider } from "../lib/locale";
import { registerVisitor } from "../lib/visitor";
import { GA_ID, gaInitScript } from "../lib/analytics";

export default function App({ Component, pageProps }) {
  // Save this browser's visitor ID once when the site opens (lib/visitor.js).
  useEffect(() => {
    registerVisitor();
  }, []);
  // LocaleProvider: the page's market (lib/markets.js) and text (locales/*.json).
  return (
    <LocaleProvider market={pageProps.market} messages={pageProps.messages}>
      {/* Google Analytics 4 (lib/analytics.js); off when there's no Measurement ID. */}
      {GA_ID ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {gaInitScript(GA_ID)}
          </Script>
        </>
      ) : null}
      <Component {...pageProps} />
    </LocaleProvider>
  );
}
