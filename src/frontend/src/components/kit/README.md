# Estates kit — vendored Ventra landmark components

Vendored from `families/business/_ventra-next/shared/` **v1.3.0** (2026-07-17, Phase D).
This is a **fork-adapt** vendor, NOT the canonical `sync-shared.mjs` lock: estateflow keeps its own
51-file `components/ui/` shadcn set and its in-place full-OKLCH tokens (the buyer storefront depends
on both; token-preset convergence is deferred — see `HANDOFF.md`). Converging to a real
`shared-lock.json` later means: re-sync from shared, replay the deviations below or upstream them.

## Files & provenance

| File here | Shared source | Deviation |
|---|---|---|
| `AppSidebar.tsx` | `components/AppSidebar.tsx` | byte-identical |
| `PageHeader.tsx` | `components/PageHeader.tsx` | **`useAskVentra` (VentraSurface, not vendored) → optional `onSearch?` prop; search trigger renders only when provided** |
| `Brief.tsx` | `components/Brief.tsx` | import → `@/components/kit/SmartActionChips` |
| `SmartActionChips.tsx` | `components/SmartActionChips.tsx` | byte-identical |
| `StatBar.tsx` | `components/StatBar.tsx` | byte-identical |
| `CollectionView.tsx` | `components/CollectionView.tsx` | imports → `@/components/kit/{EmptyState,FilterTabs}` (estateflow's own `ui/EmptyState` has a different API) |
| `ListRow.tsx` `Money.tsx` `StatusPill.tsx` `Avatar.tsx` `SparkLine.tsx` `StackedBar.tsx` `Donut.tsx` | `components/*` | byte-identical |
| `EmptyState.tsx` | `ui/EmptyState.tsx` | import `./button` → `@/components/ui/button` |
| `FilterTabs.tsx` | `ui/FilterTabs.tsx` | byte-identical (`scrollbar-thin` class no-ops — no plugin here; cosmetic) |
| `../../lib/format.ts` | `lib/format.ts` | byte-identical; app calls `setAppCurrency("USD")` at console boot |

## Token support (added app-side, not from the shared preset)

- Tailwind `extend`: `fontFamily.body`, `borderRadius.{control,card,pill}`, `colors.{money,accent-tint,accent-deep,destructive.deep,success.deep}`.
- Alpha-modified token keys remapped to bare-triplet vars (`oklch(var(--x-t) / <alpha-value>)`) —
  estateflow's full-oklch vars silently drop Tailwind `/N` modifiers otherwise. See `index.css` "kit triplets" block.
- Never edit these components in-app for app features; app-specific composition lives in
  `layouts/ConsoleLayout.tsx`, `components/console/`, and the pages.
