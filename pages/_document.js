import { Html, Head, Main, NextScript } from "next/document";

// <html lang> follows the page's market (en-IN on /in, en-GB on /gb…).
export default function Document({ __NEXT_DATA__ }) {
  const pageProps = (__NEXT_DATA__ && __NEXT_DATA__.props && __NEXT_DATA__.props.pageProps) || {};
  const lang = (pageProps.market && pageProps.market.lang) || "en";
  return (
    <Html lang={lang}>
      <Head>
        {/* Browser tab and search-result icon (the camera lens from the logo). */}
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
