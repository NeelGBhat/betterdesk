import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveals } from "@/components/Reveals";
import { INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/site";

/** Apple devices show their own system face and never use this one. Everyone else gets Inter, with its display cut at large sizes. */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", axes: ["opsz"] });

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

export const viewport: Viewport = { themeColor: "#000000", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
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
