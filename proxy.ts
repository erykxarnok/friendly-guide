import { NextResponse, type NextRequest } from "next/server";
import { buildCsp } from "@/lib/security/csp";

/**
 * Sets a per-request Content-Security-Policy with a fresh nonce on every page rendered per request (`force-dynamic`, or
 * `connection()` in the root not-found). Next.js reads the nonce from the request's CSP header while rendering and puts
 * it on its own scripts. API routes are not pages and are skipped, and so are the prebuilt info
 * pages (STATIC_PAGES in lib/security/csp.ts: /faq, /about, /terms, /privacy, /launch), which the CDN serves with the
 * header from next.config.ts. The matcher must be a literal, so tests/unit/guardrails.test.ts checks it names exactly
 * STATIC_PAGES. See lib/security/csp.ts for what each policy allows.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const https =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https";
  const csp = buildCsp({
    nonce,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    dev: process.env.NODE_ENV !== "production",
    https,
  });
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("content-security-policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source:
        "/((?!(?:faq|about|terms|privacy|launch)/?$)(?!api|_next/static|_next/image|icon.png|apple-icon.png|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|llms.txt|llms-full.txt|indexnow-key.txt|brand/|illustrations/).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
