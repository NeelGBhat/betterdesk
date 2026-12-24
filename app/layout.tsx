import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/site";

const text = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-text", display: "swap" });
const code = localFont({ src: "./fonts/MartianMono-Variable.woff2", variable: "--font-code", display: "swap", weight: "100 800" });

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

export const viewport: Viewport = { themeColor: "#f8f7f2", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${code.variable}`}>
      <body>
        <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
