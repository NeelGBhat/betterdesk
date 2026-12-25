import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

// Inline scripts are allowed because the framework emits them; everything else is limited to this site.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  ...(process.env.VERCEL_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Pages from the earlier cleaning-contractor site. They point to the closest page on this one.
    const gone = (source: string, destination: string) => ({ source, destination, permanent: false });
    return [
      gone("/product", "/how-it-works"),
      gone("/product/:path*", "/how-it-works"),
      gone("/scout", "/how-it-works"),
      gone("/presence", "/how-it-works"),
      gone("/desk", "/how-it-works"),
      gone("/platform", "/how-it-works"),
      gone("/integrations", "/how-it-works"),
      gone("/roi", "/pricing"),
      gone("/solutions", "/industries/wholesale-nurseries"),
      gone("/solutions/:path*", "/industries/wholesale-nurseries"),
      gone("/resources", "/"),
      gone("/resources/:path*", "/"),
      gone("/app", "/demo"),
      gone("/app/:path*", "/demo"),
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Photo names carry a content hash, so a changed photo always has a new address.
      { source: "/photos/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/art/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};

export default nextConfig;
