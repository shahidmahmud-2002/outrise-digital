import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  experimental: { optimizePackageImports: ["lucide-react", "motion", "recharts"], serverActions: { bodySizeLimit: "6mb" } },
  async redirects() {
    return [{ source: "/careers/sales-and-support-executive", destination: "/careers/business-development-client-relationship-executive", permanent: true },
      { source: "/opengraph-image", destination: "/images/brand/social-card.png", permanent: true }];
  },
  async headers() {
    const framePolicy = (ancestors: string) => ({
      key: "Content-Security-Policy",
      value: `base-uri 'self'; object-src 'none'; frame-ancestors ${ancestors}; form-action 'self'`,
    });
    const denyFrames = [{ key: "X-Frame-Options", value: "DENY" }, framePolicy("'none'")];
    const publicFrames = process.env.OUTRISE_SITES_BUILD === "1"
      ? [framePolicy("'self' https://chatgpt.com")]
      : denyFrames;
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      ...publicFrames,
    ];
    return [
      { source: "/:path*", headers: security },
      { source: "/admin/:path*", headers: [...denyFrames, { key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
      { source: "/api/:path*", headers: [...denyFrames, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default config;
