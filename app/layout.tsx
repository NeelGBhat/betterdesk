import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveals } from "@/components/Reveals";
import { INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/site";

/** Two families, served from here. Newsreader is the printed headline, cut to one weight, its large sizes and the characters a headline needs. Instrument Sans is everything
    a person has to read closely or check. Both have a plain, empty zero. Licences are next to the files.
    The stand-ins, in globals.css, keep every line in its place while these two arrive. */
const print = localFont({ src: "./fonts/newsreader-560.woff2", weight: "560", variable: "--font-print", display: "swap", adjustFontFallback: false, fallback: ["Print Stand-in"] });
const ui = localFont({ src: "./fonts/instrument-sans.woff2", weight: "400 700", variable: "--font-ui", display: "swap", adjustFontFallback: false, fallback: ["Plain Stand-in"] });

const description =
  "BetterDesk reads each emailed order, matches it to your item codes and gets it ready for your system. Your team approves every one. A new service for small wholesalers.";

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: { default: "BetterDesk: stop retyping emailed orders", template: "%s | BetterDesk" },
  description,
  applicationName: SITE_NAME,
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", siteName: SITE_NAME, title: "Stop retyping emailed orders.", description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#FFF9EE", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${print.variable} ${ui.variable}`}>
      <body id="top">
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <a href="#main" className="skip btn">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <Reveals />
      </body>
    </html>
  );
}
