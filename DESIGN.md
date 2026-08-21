# Ventra Estates — Design

> Real estate / brokerage app in the **Ventra** business suite. On-canon Ventra family look
> (cool canvas, white cards, gold = money) with a per-app **terracotta** accent. Two surfaces on
> one backend: a public **storefront** and an authed **console**.

_Last aligned 2026-07-16 (Phase A). Supersedes the retired "White & Navy Blue" spec — that palette is
**no longer valid**; the app was repainted to the terracotta canon on 2026-07-07._

---

## Palette — terracotta accent on the Ventra light canon

| Token | Value | Use |
|-------|-------|-----|
| `--background` | `#f8f9fb` (cool canvas) | Page surface |
| `--card` | `#ffffff` | Cards / surfaces (never same colour as canvas) |
| `--primary` / `--ring` / `--chart-1` | **terracotta `#a5664d`** (`oklch(0.55 0.078 44)`) | Accent, active nav, primary buttons, CTAs |
| `--sidebar-accent` | soft terracotta `#f4ebe6` | Active nav fill (solid, alpha-free) |
| `--sidebar-accent-foreground` | deep terracotta `#6f3f2c` | Active nav text |
| `--accent` (hover) | **neutral** | Hover ≠ active — hover is neutral `bg-secondary`, active is soft terracotta |
| `--gold` / `--warning` | canon money-gold `#d99a2b` | **Money only** — prices. Never wallpaper. |
| `--success` / `--destructive` | green / red | Price drops / sold + errors |

Terracotta is muted so it never fights money-gold. **Gold is reserved for prices** (grid-card price,
detail hero + action-panel price, value estimate) — not for accents or icons.

## Type

Display **Plus Jakarta Sans** · sans **Inter** · mono **JetBrains Mono** · serif **Fraunces**
(loaded via the Google Fonts `@import` in `index.css`; mapped in `tailwind.config.js`).

## Token architecture (important)

Tokens are **full `oklch()` values re-valued in place** in `src/frontend/src/index.css` `:root`
(~70 raw `var(--token)` / `color-mix` usages depend on this). This deliberately does **not** use the
shared Ventra bare-triplet file (`business/shared/design-tokens.css`) yet — converging onto the shared
preset + drift-lock is a later pass (refactor the raw usages to Tailwind classes / `oklch()`-wrap first).
Because `--primary` is full-oklch, never rely on a `/opacity` modifier over it — use solid tokens.

---

## Two surfaces

- **Storefront** (`PublicLayout`) — public, no sidebar: Home, Explore/search, PropertyDetail, Compare,
  Sell, Tools, Agents. Mobile has a bottom tab bar + hamburger menu. Hero nav is transparent over the
  hero, switches to `bg-card` on scroll (the one intentional transparent header, storefront-only).
- **Console** (`DashboardLayout`) — authed AppSidebar shell for agent/admin (and the buyer dashboard):
  **light** rail, "Search listings" pinned at top, role badge, nav. Active nav = solid soft-terracotta
  (`bg-sidebar-accent` / `text-sidebar-accent-foreground`); hover = neutral `bg-secondary`.

## Design target (Phase D — not yet built)

The console is being rebuilt to the **wayfinding board** `docs/estates-wayfinding-board.html`
(mockup = spec): 7 operator-console landmarks — Briefing · **Visual catalog** ⭐ · Pipeline ·
**Schedule** ⭐ (net-new) · Directory · Ledger · Calm forms — reusing the shared `_ventra-next/shared/`
kit (AppSidebar / CollectionView / ListRow / Money) recolored terracotta. Known open shell work:
adopt the shared AppSidebar (currently a local `<aside>`), drop the global console header (move
notifications + account into the rail), add mobile console nav, reconcile the `.dark` block (still blue).

---

## Rules & anti-patterns

- **Money is gold, and only money is gold** — never use gold as a general accent.
- **Active ≠ hover** in the rail; active fill is solid soft-terracotta, alpha-free.
- **No translucent `/N` fills on dark surfaces** — use opaque `color-mix`, not `bg-white/10`.
- **No card the same colour as the canvas**; no transparent header (except the storefront hero).
- No hardcoded hex in components — use tokens. No horizontal scroll on mobile.
- Stat cards show **real backend data** — no fabricated values (see the Phase-A truth pass: fake agent
  ratings/reviews and the no-op sell wizard were removed).
- Dark mode is **not yet reconciled** (app is light-first; the `.dark` block still carries the old blue
  identity — fix in Phase D).
