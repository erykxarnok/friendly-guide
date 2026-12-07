# StealMySpot design system ("Pastel Bento")

The visual contract for every page: the owner's V2 redesign (November 2026), a mobile-first web app in soft pastel bento
cards. It replaced "Coral Spark" (cream page, one coral pill, light only), which is in git history. Source of truth in
code: `app/globals.css` (tokens, Tailwind 4 `@theme`, the dark overrides, utilities), `components/ui/*` and
`components/layout/*`.

## Character

A soft grey canvas, white cards and pastel bento cards: sage mint, lilac lavender and butter yellow, with soft peach for
the last 3 minutes of a board. ONE action colour: the dark charcoal pill with a white label (a white pill with a charcoal
label in dark mode). The logo's violet is the accent for small text, links and the #1 rank; emerald marks trust (verified,
paid, refunded) and the live dot. Light mode is the default; Obsidian dark mode uses deep jewel pastels. Never invented
activity: rows, names and amounts are always the board's real bids, and avatars are real X pictures or initials.

## The app column

Every page sits in ONE 480px column (`app-shell`): edge to edge on phones; from 544px a rounded (32px) card with a hairline
and a soft shadow, floating on a lavender-to-mint mist (radial gradients, the only gradients on the site). No fake phone
chrome, no status bar, no greeting.

## Colour tokens

Every text pairing is WCAG AA in both modes (axe-core runs both in the browser tests). Where the brief's hex is under AA for
small text, the brief's hex is kept for fills and the nearest passing shade is used for TEXT.

| Token                             | Light                             | Dark                              | Use                                                                                    |
| --------------------------------- | --------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| `canvas`                          | `#f6f7fa`                         | `#0b0c10`                         | The page                                                                               |
| `paper`                           | `#ffffff`                         | `#161820`                         | White cards, rows, fields, the bid bar                                                 |
| `panel` / `panel-alt`             | `#f0f1f6` / `#e6e8ef`             | `#1e2029` / `#272a35`             | Inset surfaces, hover                                                                  |
| `panel-line` / `line-strong`      | ink at 8% / 16%                   | white at 8% / 18%                 | Hairlines / hover and dashed open spots                                                |
| `field-line`                      | `#878a99` (3.4:1)                 | `#737788` (4:1)                   | Every input's edge (WCAG 1.4.11)                                                       |
| `mint` / `lavender` / `butter`    | `#d3e6e1` `#dfd3f6` `#fdeba8`     | `#1a2b28` `#231d33` `#2e2717`     | The bento cards                                                                        |
| `mint-line`                       | `#bcd7cf`                         | `#29443e`                         | The mint tile's hairline (footer)                                                      |
| `peach` / `peach-text`            | `#fce0d8` / `#a42d1b`             | `#321d1a` / `#ff8f7a`             | The last 3 minutes; error blocks                                                       |
| `lavender-soft` / `lavender-line` | `#efe9fd` / `#d2c2f3`             | `#1e1a2b` / `#3a2f55`             | The #1 row, chosen options, tier pills                                                 |
| `brand` / `on-brand`              | `#181920` / white (17.5:1)        | `#f5f6fa` / `#111218`             | The action pill and its label                                                          |
| `brand-text`                      | `#5d0ce6` (5.5:1+)                | `#b9a2ff`                         | Violet accent text, #1 rank, links                                                     |
| `success` / `-soft` / `-line`     | `#065f46` / `#e3f6ec` / `#b7e4cb` | `#34d399` / `#12291f` / `#1f4d38` | Trust pills: Verified on X, Refunded, Paid out                                         |
| `live`                            | `#10b981`                         | `#34d399`                         | The live dot only                                                                      |
| `ink` / `ink-muted` / `mist`      | `#181920` / `#4a4c5a` / `#565968` | `#f5f6fa` / `#c4c7d4` / `#9a9eb0` | Text / body / meta. The brief's `#646778` is 3.9:1 on lavender, so `mist` is `#565968` |
| `logo-ink`                        | `#0f1016`                         | white                             | The logo's "steal" and "spot"                                                          |

## Typography

The platform's own face, nothing to download: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text",
system-ui` (Segoe UI and Roboto elsewhere). Headings (`font-display`) are weight 800 at -0.03em. Every amount, countdown
and count uses `num` (tabular figures). Addresses and URLs use `font-mono` (the system monospace). The only uppercase is
the 11px `micro` label (LIVE AUCTION, CREATOR PANEL). Sentence case everywhere else. The share cards (`/api/og`,
`/api/card`) keep their own static Inter TTFs (`lib/og/fonts/`).

## Shape, depth and spacing

- Bento cards 28px (`rounded-2xl`, the `bento` utility), nested cards and rows 20px (`rounded-xl`), buttons, chips and
  badges full pills. Soft, low shadows; no glow.
- 16px phone gutter, 14px between cards.
- Icons: inline SVG, 1.7px stroke, never emoji.

## Interaction states and accessibility (required on every control)

- Every button, link pill, chip and icon button is at least 44px tall; links in running text are exempt (WCAG 2.5.8).
- Hover changes colour; press moves 1px; focus is a 2px `brand-text` outline with 2px offset; disabled is `panel` with muted
  text. Icon-only controls carry an `aria-label`; the countdown is `role="timer"`.
- The browser tests run axe-core (WCAG 2.1 A/AA) on every page, phone and desktop, in light AND dark mode.

## Theme

`lib/theme.ts`: light by default; the header's round toggle saves `sms_theme` in localStorage and sets `data-theme="dark"`
on `<html>`. An inline script in `app/layout.tsx` (with the CSP nonce) applies a saved choice before the first paint, so
there is no flash. `:root[data-theme="dark"]` in `globals.css` redefines the same token names.

## Screens

- **Header:** 60px, sticky, on the solid canvas (no backdrop blur: it would be redrawn on every scrolled frame): the logo (home) on the left; the theme toggle and the charcoal
  "+ Launch" pill on the right (on `/launch`, a quiet emerald "Zero-login" pill instead; it is not a link). There is no bottom tab bar anywhere.
- **Logo (`components/layout/BrandLogo.tsx`):** one inline SVG traced from the owner's wordmark: "steal" and "spot" in
  `logo-ink`, the yellow `#FCD306` pill behind a black "my", two orange `#FD6E05` sparks, the violet `#6003EE` disc with a
  white starburst. The header defines it as a symbol; the footer, the home hero and About reuse it.
- **Footer:** two bento cards, 10px apart, on every page: a lilac lavender card (the logo, the tagline "Zero-login creator
  spot auctions settled in USDC on Solana." and the charcoal "Launch a board" pill with the lavender offset-ring arrow);
  then a white card (two link columns under micro labels, "Info": FAQ, About us; "Legal": Terms & Conditions, Privacy
  Policy; the mint trust pill with the pulsing live dot, "USDC on Solana · 100% auto-refund if outbid"; and the disclaimer
  "We never ask you to connect a wallet. Creators deliver their own rewards. Not financial advice."); then the 11px
  copyright, centred and quiet. It makes room for a live board's floating bid bar.
- **Home:** the lilac lavender hero card (USDC on Solana pill, the logo, a podium-and-coin illustration, a white panel with
  "Own the spot. Outbid to steal.", one line, the "Launch a board" pill and the offset-ring arrow to the live boards); "Live
  boards right now" with a real count, a search box (title or @creator) and the boards as pastel cards cycling mint,
  lavender, butter (peach in the last 3 minutes): the countdown pill, "#1 bid" or "From" price pill, the creator's X link
  with "Verified", the title (the card's link), spots filled, a line-art crown watermark. With no live board: a calm card
  and the recently closed ones. Then the four rules as pastel tiles and three steps in a mint card.
- **Board:** a utility bar (back, the board's address as a copy pill, Share); the title, description, the creator chip (X
  picture, name, @handle, linking to X) and "Verified on X"; two stat cards (mint: #1 spot or floor price in USDC on Solana
  and its holder; white: spots and min steal); the emerald trust strip ("Paid in USDC on Solana", "100% auto-refund if
  outbid"; no wallet address or Solscan link on public pages); the butter countdown card (peach in the last 3 minutes, the
  "Anti-snipe +3m" badge); the white standings card (#1 on lavender-soft with a violet crown, open spots dashed); the Reward
  Unlock card (lavender) when settling or closed; recent refunds (mint); "What you win" (lavender, white tier cards). While
  live, a floating rounded bid bar sits inside the column: "Or go higher" pills, then the charcoal pill with the exact
  price ("Steal spot #3 · 97.75 USDC", "Claim open spot · 10 USDC") under "Paid in USDC on Solana".
- **Checkout:** a bottom sheet on phones (grabber, rounded top), a centred card from 640px, over a dark blurred scrim. The
  QR stays on white in both modes. No wallet connect, ever.
- **Receipt:** "Payment received on Solana", "You hold spot #N", the Solscan deposit pill, the violet private claim link
  vault with its one-tap Copy, then the charcoal "Brag on X" / "Share on X" button.
- **Launch:** the h1 "Launch a board" and one line; a white 3-step progress card (1. Offer, 2. Rules, 3. Payout: each step
  turns emerald when its fields are filled); "Quick starters", one swipeable row of pill chips (Blank plus six presets, a
  pastel icon disc each) with a "Why it works" lavender-soft tip under a chosen preset; the live card preview, tinted by the
  category (Community, Tools & Code: mint; Spotlight, Drops & Rare: lavender; Access & Calls, Services: butter) with the
  category's line icon as a watermark, labelled and showing only what was typed. Then four bento cards: the offer (white:
  title with a /64 counter, category pills, description), the private reward vault (lavender: the private reward, optional
  "Different rewards by rank", the consolation perk), spots, pricing & timer (mint: mode segment, spot picks 1/5/10/25/50/100
  plus a stepper capped at 100, price picks $5 to $100 plus a custom field, the steal raise, durations 12h to 7d with the
  local closing time, the "Always on" anti-snipe switch), host identity & payout (white: X handle with an x.com pill and the
  live X preview, the payout wallet with a Base58 check, the "90% to you · 10% platform fee · $0 to launch" strip). Then the
  white launch bar (charcoal "Launch board free" pill and the offset-ring arrow) and the trust line. A failed submit scrolls
  to the first field with an error. The category stays in the browser (no column). The created sheet (a bottom sheet on
  phones): "Board created. One tweet to go live", the lavender "save your creator link" card (peach password note, the link
  masked until Reveal, Copy), the white verify card (post preview, "Post verification tweet on X", paste the link); once
  verified, "You're live" with a short confetti burst, the board link, "Open live board", "Share on X" and "Launch another
  board".
- **Claim and creator links:** the same bento cards (claim: white status card, mint perk, the white "Prove @x is you"
  card for an unproved X username, and for a winner during the 72-hour payout hold the white "Didn't get what you won?"
  card with "Report a problem", then a butter "Your report" card; creator: lavender share, mint payout with the scheduled
  time and any winner reports on peach, white rankings, butter refunds). Private, `noindex`.
- **Info pages:** a back pill, the lavender header card (the logo on About), one white card per section; FAQ answers are
  rows that open in lavender.

## Motion

Quiet and quick: the hero enters once (about 0.6 s, most of it in the first 200 ms), the coin floats a few pixels, a ring
ripples out of the live dot, hover and press answer every control (90 ms press). Nothing moves on scroll. Every loop runs on
the compositor (transform and opacity on its own element), so a still page costs the phone nothing. Countdowns tick together on
the whole second. The light / dark toggle changes every colour at once in a 200 ms cross-fade. A tapped link opens a page that
was prefetched, so it appears at once; the thin violet bar at the top shows only when a page takes longer than 120 ms. Under
`prefers-reduced-motion` everything rests.

## Voice

Short, plain, sentence-case lines; honest about money. Numbers come from the database and the pricing rules, never
invented.
