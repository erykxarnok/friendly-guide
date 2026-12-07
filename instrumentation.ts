/**
 * Next.js instrumentation: every unhandled server error (route handlers, server components, server actions) is
 * captured as a structured, redacted log line, and a MAINNET process refuses to start with an unsafe configuration.
 */
export async function register(): Promise<void> {
  // Not at build time (no env there) and not in the edge runtime.
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { assertStartupSafety } = await import("@/lib/solana/guard");
  // Devnet passes. Mainnet throws, listing what is wrong (names and public addresses only, never a secret), when the
  // cluster gate, the pinned mint, the expected escrow wallet, the secrets or the payout limits are not right. The
  // checks that need the RPC (genesis hash, mint account, SOL balance) run before every money-moving request.
  assertStartupSafety();
}

export async function onRequestError(
  error: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string },
): Promise<void> {
  const { captureError } = await import("@/lib/observability/logger");
  captureError(error, {
    path: request.path,
    method: request.method,
    route: context.routePath,
    routeType: context.routeType,
  });
}
