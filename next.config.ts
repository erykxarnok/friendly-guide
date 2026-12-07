import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { buildStaticCsp, STATIC_PAGES } from "./lib/security/csp";

/**
 * Baseline security headers. The Content-Security-Policy of per-request pages carries a nonce, so it is set in proxy.ts;
 * the prebuilt info pages (STATIC_PAGES) get theirs here, because the CDN serves them without running any code.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The share cards read their Inter TTFs from disk; make sure they ship with those functions.
  outputFileTracingIncludes: {
    "/api/og/[handle]/[slug]": ["./lib/og/fonts/*.ttf"],
    "/api/card/[card]": ["./lib/og/fonts/*.ttf"],
  },
  reactStrictMode: true,
  // Board URLs are /@handle/slug. A folder starting with "@" is a parallel-route slot in the App Router, so the real
  // page lives at /b/handle/slug and this rewrite keeps the public URL.
  async rewrites() {
    return [{ source: "/@:handle([A-Za-z0-9_]{1,15})/:slug", destination: "/b/:handle/:slug" }];
  },
};

export default function config(phase: string): NextConfig {
  const staticCsp = buildStaticCsp({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    dev: phase === PHASE_DEVELOPMENT_SERVER,
  });
  return {
    ...nextConfig,
    async headers() {
      return [
        { source: "/:path*", headers: securityHeaders },
        ...STATIC_PAGES.map((source) => ({
          source,
          headers: [{ key: "Content-Security-Policy", value: staticCsp }],
        })),
      ];
    },
  };
}
