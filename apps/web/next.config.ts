import type { NextConfig } from "next";

const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? "http://localhost:4000";

// SEO-03: only the live site is indexable; test copies and /admin never are.
const INDEXABLE = process.env.SITE_INDEXABLE === "true";
const NOINDEX = { key: "X-Robots-Tag", value: "noindex, nofollow" };

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: INDEXABLE ? SECURITY_HEADERS : [...SECURITY_HEADERS, NOINDEX] },
      // Reset and invite links carry a token in the address, so send no referrer.
      { source: "/admin/:path*", headers: [NOINDEX, { key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    // Browsers reach the API at /api on the same origin (API-02); in dev this
    // proxies to the separate Express process instead of needing CORS.
    return [{ source: "/api/:path*", destination: `${API_INTERNAL_URL}/api/:path*` }];
  },
};

export default nextConfig;
