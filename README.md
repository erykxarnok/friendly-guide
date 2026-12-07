# StealMySpot

**Timed Top-N access boards, paid in USDC on Solana.**

A creator opens a board with a limited number of spots (1 to 100) for something people want access to: a 1:1 call, a
portfolio review, a sponsor slot, a meetup seat. Bidders pay USDC into an escrow wallet. When the timer runs out, the top
N bidders win the spots, and everyone else gets their money back in full.

> **Project status: devnet / test mode only. Not production-ready.**
> The payment flow (deposits, refunds and payouts) has been tested against a **simulated Solana RPC node and a local
> PostgreSQL / Supabase database**. It has not processed real money and has not been deployed with real-money settlement.
> See [Project status](#project-status) for details.

---

## The problem

Creators with limited time (an hour of calls a week, five review slots, one sponsor spot) usually price that time by
guessing, or hand it out first come, first served. Both leave value on the table, and both make the buyer trust the
creator with their money up front.

StealMySpot turns scarce access into a short, transparent auction:

- **Price discovery:** demand sets the price instead of a guess.
- **No risk for losing bidders:** if you are knocked out of the top N, your payment is refunded 100%.
- **No accounts:** no sign-up, no login and no wallet connection. A bidder pays from any Solana wallet app through a
  Solana Pay QR code or link.

## How a board works

1. **Create.** A creator sets the title, number of spots (1–100), floor price (at least $1), duration (1 hour to 30
   days), what each rank range wins (tiers), and a private reward that winners unlock.
2. **Verify.** The board gets a verification code (e.g. `SMS-K7QX`). The creator posts it publicly on X; the server
   checks the post's author against the claimed handle. Only verified boards accept bids or appear publicly.
3. **Bid.** The bidder gets a checkout with a server-set price and pays USDC into the escrow wallet. The deposit is
   detected on chain (webhook plus a scanning job), verified from the chain's own record, and placed in one database
   transaction under a row lock.
4. **Steal or lock.** There are two modes:
   - **Steal:** the highest N bids hold the spots. A new bid must beat the last spot by a minimum increment (15% by
     default). Whoever is pushed out is refunded in full. Late bids extend the close (soft close, 3 minutes by default).
   - **Fixed:** the first N payers lock a spot.
5. **Close and settle.** When the timer ends, winners unlock the creator's private reward on their private claim link.
   After a payout hold (72 hours by default, during which a bidder can report a problem), the winning bids are paid out
   in one transaction: 90% to the creator and 10% platform fee (configurable per board).

Each bidder gets a private **claim link** (receipt, refund proof, reward). Each creator gets a private **creator link**.
Both are unguessable bearer tokens; there are no passwords.

## Features (verified in the code)

**Product**

- Steal and fixed modes, 1–100 spots, reward tiers by rank range, soft close
- Creator verification through a public X post, with no X API key (embed data, with oEmbed as fallback)
- Optional bidder X profile shown on the board, with proof of ownership
- Private reward unlock for winners, and an optional free consolation perk for refunded bidders
- "Report a problem" during the payout hold
- Live board updates via Supabase Realtime
- Generated share images (Open Graph cards) for each board
- SEO: sitemap, robots, structured data, `llms.txt`, and IndexNow announcements

**Payments and safety**

- Solana Pay transaction requests for USDC (SPL token `transferChecked`)
- Every money decision runs inside a PostgreSQL function with row locks, so concurrent deposits cannot double-place
- Automatic full refunds for outbid, late or ineligible deposits; ambiguous cases are held for manual review instead of guessed
- Deposits, refunds and payouts are only treated as done at `finalized` commitment
- The escrow signer only signs a strict allowlist of instructions (compute budget, memo, token-account creation, USDC
  `transferChecked` from escrow); anything else is refused
- Emergency pause, scheduled reconciliation of the escrow balance against the ledger, hourly/daily payout limits,
  per-board liability caps, and operational alerts
- Startup guards: mainnet stays refused unless explicitly enabled and fully configured (pinned USDC mint, expected
  escrow address, second RPC provider, payout limits, long secrets)

**Security**

- Row Level Security on every table; the browser can only read selected public columns of verified boards
- All writes go through server API routes; the Supabase service-role key and the escrow key are server-only
- Job and webhook routes fail closed and compare their bearer secrets in constant time
- Per-IP rate limiting on the board, checkout, claim and lookup routes, a Content Security Policy, an allowlisted outbound fetch, and log redaction of
  secrets and tokens

## Tech stack

| Layer     | Technology                                                                     |
| --------- | ------------------------------------------------------------------------------ |
| Framework | Next.js 16 (App Router), React 19, TypeScript (strict)                         |
| Styling   | Tailwind CSS 4                                                                 |
| Data      | Supabase (PostgreSQL, Row Level Security, Realtime)                            |
| Payments  | Solana (`@solana/web3.js`, `@solana/spl-token`), Solana Pay, USDC              |
| Chain I/O | Solana RPC (primary plus optional failover), Helius webhooks                   |
| Testing   | Vitest (unit and PostgreSQL integration), Playwright (phone and desktop flows) |
| Tooling   | pnpm, ESLint, Prettier, GitHub Actions CI                                      |

## Architecture

```
Browser (Next.js pages, no login)
   │  reads public columns via the anon key (RLS)      ┌──────────────────────────┐
   │  writes only through API routes ───────────────▶ │ Next.js API routes       │
   │                                                   │  /api/boards/*           │
   │  Solana Pay QR ──▶ bidder's wallet app            │  /api/pay/*              │
   │                         │ USDC transfer           │  /api/claim/*            │
   ▼                         ▼                         │  /api/webhooks/helius    │
Supabase Realtime     Escrow wallet (Solana) ◀──────── │  /api/cron/* (scheduled) │
   ▲                         │ refunds / payouts       └────────────┬─────────────┘
   │                         │ (escrow signer)                      │ service-role key
   └──────────────── PostgreSQL (schema.sql: tables, RLS, ──────────┘
                     money logic in SQL functions)
```

| Path                        | Contents                                                                    |
| --------------------------- | --------------------------------------------------------------------------- |
| `app/(site)/`               | Pages: home, launch flow, board, claim link, creator link, FAQ, legal pages |
| `app/api/`                  | API routes: boards, payments, claims, X lookup, webhook, scheduled jobs     |
| `components/`               | UI components (board, checkout, launch flow, claim, layout)                 |
| `lib/boards/`               | Board engine, pricing, settlement, reconciliation, pause, monitoring        |
| `lib/solana/`               | RPC with failover, deposit parsing, refunds, settlement, escrow signer      |
| `lib/security/`, `lib/api/` | Rate limiting, CSP, secret checks, HTTP helpers                             |
| `supabase/schema.sql`       | The complete database schema for a fresh database                           |
| `supabase/patches/`         | Numbered, transactional upgrade patches with rollbacks                      |
| `supabase/backup/`          | Read-only logical backup and restore-test scripts                           |
| `tests/`                    | Unit, integration, end-to-end and fixture files                             |

The scheduled jobs (`scan`, `refunds`, `close`, `reconcile`, `monitor`) are plain authenticated endpoints called every
minute by an external scheduler or by `pg_cron` (`supabase/scheduler.sql`). There is no `vercel.json` cron.

## Getting started

### Prerequisites

- Node.js 22+ and pnpm 10
- A Supabase project (or the local Supabase stack)
- PostgreSQL 15+ locally for the database tests
- A Solana **devnet** wallet for the escrow (generated with `solana-keygen new`), funded with a little devnet SOL

### Install

```bash
pnpm install
cp .env.example .env.local    # then fill in your own values; never commit them
pnpm dev                      # http://localhost:3000
```

### Environment variables

`.env.example` lists and documents every variable. The main ones (placeholders only):

| Variable                        | Scope  | Example / description                                     |
| ------------------------------- | ------ | --------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`           | public | `http://localhost:3000`                                   |
| `NEXT_PUBLIC_SUPABASE_URL`      | public | `https://<your-project-ref>.supabase.co`                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | `<your-supabase-anon-key>`                                |
| `NEXT_PUBLIC_SOLANA_CLUSTER`    | public | `devnet` (the default)                                    |
| `SUPABASE_SERVICE_ROLE_KEY`     | server | `<your-service-role-key>` (bypasses RLS; never expose)    |
| `SOLANA_RPC_URL`                | server | `https://api.devnet.solana.com`                           |
| `ESCROW_PRIVATE_KEY`            | server | `<devnet-escrow-keypair>` (base58 or JSON byte array)     |
| `PLATFORM_TREASURY_WALLET`      | server | `<treasury-public-address>` (must differ from the escrow) |
| `CRON_SECRET`                   | server | `<random-string-32+-chars>` for the scheduled job routes  |
| `HELIUS_WEBHOOK_SECRET`         | server | `<random-string-32+-chars>` for the deposit webhook       |

Variables without the `NEXT_PUBLIC_` prefix are server-only. Mainnet settings (`ALLOW_MAINNET`, `SOLANA_RPC_URL_VERIFY`,
`ESCROW_EXPECTED_PUBKEY`, payout limits) exist in the code but are **not** part of the supported setup for this project.

### Database setup

- **New database:** run `supabase/schema.sql` once (Supabase SQL editor, or
  `psql -v ON_ERROR_STOP=1 -f supabase/schema.sql`). It already contains patches 0001–0011.
- **Existing database:** apply the numbered files in `supabase/patches/` in order. Each patch is one transaction, is
  safe to run twice, is recorded in `public.schema_patches`, and has a matching `.down.sql` rollback. See
  `supabase/patches/README.md`.
- Optional helpers: `supabase/preflight.sql` (read-only check before applying), `supabase/verify-after-apply.sql`
  (read-only check after), and `supabase/scheduler.sql` (per-minute jobs via `pg_cron` and `pg_net`, with the secret
  stored in Supabase Vault).

### Scheduled jobs and webhook

Call `GET /api/cron/{scan,refunds,close,reconcile,monitor}` every minute with
`Authorization: Bearer <CRON_SECRET>`. To get deposits detected within seconds, point a Helius webhook for the escrow
address at `POST /api/webhooks/helius` with its `Authorization` header set to `<HELIUS_WEBHOOK_SECRET>`. Without the
webhook, the `scan` job still finds deposits.

## Testing

| Command                 | What it runs                                                                       | Needs                        |
| ----------------------- | ---------------------------------------------------------------------------------- | ---------------------------- |
| `pnpm typecheck`        | TypeScript                                                                         | —                            |
| `pnpm lint`             | ESLint                                                                             | —                            |
| `pnpm format:check`     | Prettier                                                                           | —                            |
| `pnpm test:unit`        | Unit tests (pricing, escrow signing policy, guardrails, SEO, validation, ...)      | —                            |
| `pnpm test:integration` | Money engine against a real PostgreSQL: concurrency, refunds, finality, migrations | PostgreSQL 15+               |
| `pnpm test:schema`      | Applies `schema.sql` to a throwaway database and runs SQL checks                   | PostgreSQL 15+               |
| `pnpm check`            | Typecheck + lint + format + all Vitest tests                                       | PostgreSQL 15+               |
| `pnpm test:e2e-api`     | Full money lifecycle: real server, local Supabase, **simulated Solana RPC**        | Docker, Supabase CLI, `psql` |
| `pnpm test:e2e-flow`    | Playwright phone and desktop flows against the same stack                          | Docker, Supabase CLI, `psql` |
| `pnpm build`            | Production build                                                                   | —                            |

The database tests read `TEST_DATABASE_ADMIN_URL` (default `postgres://postgres:postgres@127.0.0.1:5432/postgres`,
a local throwaway database). CI (`.github/workflows/ci.yml`) runs typecheck, lint, format, all Vitest tests, the schema
check and the build against a PostgreSQL 16 service.

## Project status

- **Devnet / test mode only.** The app defaults to Solana devnet. Mainnet requires explicit configuration and is not
  supported for this project.
- **Payments are not production-ready.** Deposits, refunds and payouts have been tested against a **simulated Solana
  RPC node** and a **local PostgreSQL / Supabase database**. No real-money settlement has taken place.
- **Still open before any real-money use:** an extended run on real devnet with real Helius webhooks, hardware-backed or
  multisig key custody, and legal and regulatory review.
- **Known design limitations:**
  - All bids sit in one hot escrow wallet whose key is a server secret.
  - Waiting for `finalized` commitment adds roughly 15–30 seconds before refunds and payouts are complete.
  - The escrow needs a little SOL for fees and account rent.
  - X verification relies on X's public embed and oEmbed data, which can change.
  - Some edge cases are held for a person to review instead of being resolved automatically.

## Design

The visual system ("Pastel Bento": tokens, typography, components, motion) is documented in
[`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md). The tokens live in `app/globals.css`.
