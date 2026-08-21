# Ventra Estates (EstateFlow) — HANDOFF

## 🧠 2026-07-23 (LATEST — read THIS first) — LAUNCHPAD CANON ADOPTED: navy repaint + smart layer (engines · manifest · setup-ease) + Wave 1.5b backend · gates green · 🔴 browser walk owed (5-server cap) · 🔴 deploy still blocked on CLI auth

`Status: navy repaint + backend smart layer + setup wizard + watchdog strip BUILT + committed · tree clean · gates green (mops ✓ · tsc 0 · biome clean · vitest 21/21 · vite build 0) · NOT owner-verified · Blocked-on: 🔴 browser walk needs a free dev-server slot (5-cap held by other chats) THEN 🔴 caffeine auth login (owner) for deploy · Next: walk at 1280+375 light+dark → deploy+claim ONE sitting → Waves 2–7 landmarks.`
Project ID: `019cdf5f-f562-72dc-b213-17096377ba13` · Latest draft: https://written-violet-cl9-draft.caffeine.xyz
**Draft state: `expired` — there is NO live URL.**

### What this session adopted (owner directive: "integrate ideas/philosophy and standards from launchpad")

Estates was a named propagation target for all four Ventra pillars (VENTRA.md §5b/§5c,
DESIGN-PHILOSOPHY §3e/§4b, LANDMARK-SYSTEM §7). Owner decisions taken via question round:
**① repaint terracotta→navy now** (canon re-rule 2026-07-19) · **② smart layer BEFORE landmark
waves 2–7** · **③ setup asks "Sales / Lettings / Both" — Both is first-class** (owner: "can they
not do both"), answers set defaults only.

- **Navy accent `#31426b`** = `oklch(0.385 0.074 266)`, tint `#eaeef8` (`0.95 0.014 266`), deep
  `#243251` (`0.32 0.06 266`), dark lifted primary `oklch(0.68 0.07 266)` (6.1:1 on dark canvas).
  All in-place in `index.css` light+dark, every `--x-t` bare triplet kept in lockstep. Conversions
  derived by computation (script, not eyeballed) and recorded in VENTRA.md §3C (the owed TBD cell).
- **Backend smart layer** (`main.mo` +247 lines, ALL additive, EOP-safe; `mops build` ✓):
  `AgencyConfig` `?` stable var + get/set (set = admin-gated) · `deployStamp()` (**"2026-07-22a"** —
  bump on any frontend-only deploy, IC0537 rule) · `getOffersForAgent()` (kills the traps-on-non-owner
  fan-out) · `tourSlots` side map + `setTourSlot`/`getTourSlotsForAgent` (agent-entered viewing times —
  the fabricated "12:00 AM" clock times on Viewings are DEAD, no slot = no time shown) ·
  **`getWatchdogFlags()`** WATCH engine (`#listingStale` vs the segment's own median DOM, ≥3-comparable
  floor with a counted abstention; `#viewingsNoOffer` ≥3 confirmed viewings + 0 offers, framed as a
  pricing question; every threshold carries `// THRESHOLD-RATIONALE:`) · **`describeCapabilities()`**
  23 entries **with `step : ?LadderStep` from day one** (Deferred-#2 recipe — Estates does not repeat
  Launchpad's debt) · `getListingStats`/`getAllListingStats` now agent-gated (view counts = operator
  intel; zero page consumers were anonymous). Seed + demo `createdAt` staggered deterministically so
  DOM has honest variance (seeds: `(id*17)%97+3` days back; demo claims: 5–86 days).
- **Frontend**: `SetupWizard` (console/, fork-adapted stepper — claim phase deliberately omitted,
  Estates' ownership = II first-login) renders ONLY for an admin on an unconfigured instance;
  each option states what it sets; `lib/agency.ts` = the answer→defaults resolver + candid round-trip
  (8 vitest). **Cascade**: new-listing form pre-fills listing type from the default, only when
  untouched; area label follows `measurementUnit`; currency feeds `setAppCurrency` once config loads.
  `WatchdogStrip` on the dashboard (≤3 rows, verb-first, durable localStorage dismissal, silence
  renders NOTHING, abstentions surfaced as "N not judged — too few comparables"); `lib/engines.ts` =
  1:1 TS threshold mirror LOCKED by 13 vitest. Hooks: `useAgencyConfig`/`useSetAgencyConfig`/
  `useWatchdogFlags`/`useTourSlots`/`useSetTourSlot`; `useAgentOffers` now one backend call.
  Bindgen re-run — new methods are in `backend.ts`/`.d.ts` (non-empty, checked).
- **Probe**: `src/frontend/scripts/verify-onchain.mjs` (CRM pattern — liveness via `deployStamp`,
  gated reads expect-TRAP, `ENGINE_STEPS` manifest assertion). Needs a live draft to run — engines are
  **BUILT, not yet SHAPE-PROVEN**.
- **PWA/icons — NOT this lane's work, and one honest correction.** The `public/` icon pack is the
  **owner-locked FINAL8 door-lever mark**, wired by the Ventra brand lane (its `beb6501`/`674314e`,
  same shared checkout, same morning). ⚠ **This session briefly MODIFIED that locked mark**: reading
  its ink bbox as off-centre (centre x=40%), it applied a `translate(10 0)` + re-rendered the PNGs —
  before discovering the glyph is the FINAL8 lock ("byte-identical, MUST stay") and restoring all
  files byte-identical from `brand/glyphs/dist/estateflow/`. The brand lane's `674314e` restore
  attributes the divergence to "iCloud file-provider contention" — **the real cause was this
  session's edit.** Net state: `public/` == canonical FINAL8 pack, verified by md5. Observation left
  for the BRANDING lane (owner call, not an app-side fix): the door-lever glyph's ink bbox centre
  measures x≈40%, which is what tripped this session; if that reads as a defect it belongs in the
  6-item proportion-guard worklist, never in an app tree.

### ⚠ Traps hit this session (both repo-wide patterns)

1. **node_modules was silently corrupted** (`node24-caffeine-build-corrupts-node-modules` class):
   `node_modules/.pnpm` missing, `@biomejs/biome/bin` EMPTY while `pnpm install` said "Already up to
   date". npx/pnpm-exec both died MODULE_NOT_FOUND. Fix = `rm -rf node_modules` (both workspace
   levels) + fresh `pnpm --config.verify-deps-before-run=false install`.
2. **`mops build` M0237**: this moc dialect makes `sort`'s compare implicit — `xs.sort(Nat.compare)`
   is a TYPE ERROR; write `xs.sort()`.

### 🔴 What is OWED (in order)

1. **Browser walk** (blocked at build time: all 5 dev-server slots held by other chats). Dev recipe
   unchanged: `src/frontend/.env.local` `VITE_DEV_MODE=true`, dev role Admin → wizard, role Agent →
   console. Walk: navy computed (not eyeballed) light+dark 1280+375 · storefront stays light ·
   wizard round-trips Sales/Lettings/Both (dev mode persists to localStorage `__estateflow_dev_agency_config`) ·
   new-listing pre-fill · WatchdogStrip absent when silent. ⚠ Dev mode has NO canister, so flags/slots
   surfaces only prove empty-state honesty — engine output needs the live draft.
2. **Deploy** — still 🔴 owner `caffeine auth login` (single global slot, MoonBOB). Then deploy+claim
   = ONE SITTING (drafts expire ~daily). First deploy after this session carries a real wasm delta, so
   no stamp bump needed THIS time.
3. **Probe** against the live draft → engines become SHAPE-PROVEN; run
   `node scripts/verify-onchain.mjs --draft=<url>` from `src/frontend`.
4. **Waves 2–7 landmarks** (Deals pipeline → Viewings schedule ⭐ → Clients directory → Insights
   ledger → Dashboard briefing → Settings calm forms) — the Phase-D plan stands; the smart layer they
   consume now exists. Wave 7's `AgencySettings` backend item is DONE (it's `AgencyConfig`).

### Discipline note (recorded, not a problem)

Setup-ease canon says "prove in Launchpad first"; Launchpad's SD1/SD2 are still spec-only. The owner
directed Estates adoption now, so **Estates carries the suite's first LIVE answer→defaults resolver** —
when the Launchpad lane builds SD1/SD2, compare against `estateflow/src/frontend/src/lib/agency.ts`.

---

## 🚧 2026-07-19 — ✅ WAVE-1 WALK DONE (finally) · Wave 1.5a SHIPPED · seed/id bug fixed · 🔴 DEPLOY BLOCKED on CLI auth

`Status: seed+id fix (85822ab) + Wave 1.5a shared infra (6748146) COMMITTED · tree clean · gates green (tsc 0 · biome clean · vite 0 · mops ✓) · ✅ Wave-1 visual walk COMPLETE for everything not needing backend data · Phase D Waves 2–7 designed + owner-approved (plan ~/.claude/plans/twinkly-gathering-dewdrop.md) · Blocked-on: 🔴 caffeine CLI auth EXPIRED → owner runs "caffeine auth login" (browser) · Next: auth login → revive → owner claims → Wave 1.5b backend → W2 Deals.`
Project ID: `019cdf5f-f562-72dc-b213-17096377ba13` · Latest draft: https://written-violet-cl9-draft.caffeine.xyz
**Draft state: `expired`, `Updated: 2026-07-16` — there is NO live URL.**

### ✅ THE WAVE-1 WALK IS NO LONGER OWED (2026-07-19)

Three sessions owed this. It was unblocked by discovering the walk never needed
a backend: `VITE_DEV_MODE=true` (now in a gitignored `src/frontend/.env.local`) +
dev role **Agent** trips `AgentGuard`'s dev bypass, so the console shell renders
without any canister. Data surfaces show honest empty states; the shell, tokens
and layout are all verifiable.

**Verified in-browser at 1280 + 375, light + dark:**
- ⭐ `bg-primary/10` computes `oklch(0.55 0.078 44 / 0.1)` — **real 0.1 alpha, not
  solid terracotta.** This was Wave 1's single highest-risk change (the
  bare-triplet remap, app-wide reach) and it is now proven, not assumed.
- Solid `bg-primary` unchanged → solid usages compute identically.
- `text-money` = `oklch(0.5 0.1 76)` ≈ `#8f6209` dark gold (not bright `#d99a2b`, not blue).
- Dark mode = terracotta, not the old blue; `dark` class removed on unmount, so
  the storefront stays light (verified `htmlClass: ""` after leaving the console).
- **Storefront regression PASS** — `/` renders its hero correctly, no dark leak.
- Mobile 375: `body.scrollWidth === 375`, no horizontal overflow; drawer opens
  with full nav + account footer.
- Rail collapse: icons only, no shift, active pill preserved.
- Non-agent at `/agent`: rail **never mounts** (guard sits outside the shell).

**Still unwalked (needs backend data):** the photo-card grid with real listings,
flag pills from real status, the stats hairline, and the gold price *in situ*.
Do these right after the revive + claim.

_Dev-only cosmetic, not a defect: the 36px dev toolbar overlaps the storefront's
fixed header. `IS_DEV_MODE` is false in production._

### 🔴 THE BLOCKER — DIAGNOSED: the CLI auth session EXPIRED mid-session

**🔴 FIRST ACTION NEXT SESSION = `caffeine auth login` (needs the owner — it opens a browser login).**
Then re-run the revive; nothing else about the deploy is known to be wrong.

`caffeine preview --project <dir>` printed `Pushing prebuilt project 019cdf5f-…` and then **exited 1
with no error output at all** (reproduced 3×). The cause was not the upload logic — **the CLI was
swallowing an auth failure**:
- At session start `caffeine auth status` → `Logged in as MoonBOB (edunitedapps@posteo.net)`.
- After the failures, the same command → **`Not logged in`**, and `caffeine projects list` /
  `projects show` → `Error: Not logged in. Run "caffeine auth login"`.
- So the token lapsed *during* the session. Note `caffeine projects show` **did** succeed earlier, which
  is how the draft state was read — the expiry happened between those calls.

⚠️ **`auth status` is not trustworthy as a pre-flight check** — it reported a healthy login while real
API calls were already failing. Verify with a genuine call (`caffeine projects list`) before deploying.
⚠️ Recall the single global auth slot ([[caffeine-cli-single-global-auth-slot]], acct MoonBOB) — a
concurrent session logging in as another account can also knock this out.

Ruled out along the way (all healthy, don't re-investigate): `caffeine build` alone → exit 0 and
`mops build` ✓, so the build is fine; sizes are far under the 50 MB cap (`dist` 11M,
`src/frontend/public` 7.4M, root `public/` 0B) so this is NOT the size-limit gotcha; `DEBUG=1`/`VERBOSE=1`
change nothing and no verbose flag exists.

### ✅ Landed this session

**`85822ab` — backend seed + listing-id integrity (the only code change).** Two live defects in the same
six lines of `postupgrade`:
1. **Seeding never ran on a fresh install.** `postupgrade` does not fire on initial install, so a revived
   (= freshly installed) canister came up with **zero listings** — which is exactly why Phase A's revive
   reported "data empty" and listings only appeared after Phase B's *upgrade*. **This is why the revive
   had to be fixed BEFORE deploying**: `claimDemoListings()` claims *unowned seed listings*, so on an
   unseeded canister it would claim nothing and the walk would show an empty console.
2. **`nextPropertyId` was never written back.** `seedPropertyListings` was handed an inline object
   literal, so its 40 increments landed on a throwaway; the counter stayed at `1` while ids 1..40 were
   live. The first listing an agent created allocated id `1` and `Map.add`-**upserted over seed listing
   #1** — replacing `listedBy` too, so one agent's first listing could **silently take over another
   agent's claimed listing**, orphaning its tours/offers/inquiries. Severity: HIGH, and it fires on
   exactly the claim-then-create path the owner walk would have taken.

Fix = `ensureSeeded()` called from **both** `postupgrade` and an actor-level statement (install path),
id state hoisted to a named binding and read back, plus a monotone **idempotent watermark repair**
(`nextPropertyId := max(live key)+1` when it trails) so already-deployed canisters self-heal. Additive
only — no stable var removed, no stored record reshaped. `mops build` ✓.

Also (untracked, gitignored): `src/frontend/.env.local` = `VITE_DEV_MODE=true`, which is what makes the
dev role-switcher appear so `/agent/*` is walkable locally. `.env.local` added to `.gitignore`.

### 🧭 Why the Wave-1 walk stayed owed — the real reason

Not the recorded one (preview cap + disconnected Chrome; both were clear this session).
**`src/frontend/env.json` is all `"undefined"`** → every agent route throws in `AgentGuard`
(`CANISTER_ID_BACKEND is not set`) and the whole app renders blank. There is **no `dfx`**, so no local
replica is possible. The walk therefore *requires* a live draft — which is what the blocker above gates.

### 📋 Waves 2–7 are fully designed (plan: `~/.claude/plans/twinkly-gathering-dewdrop.md`)

Owner-approved this session. The headline finding: **the locked board asks for data the backend cannot
honestly supply, in five of the six remaining waves.** Decision rule agreed: *earn the data where it
accrues immediately and the board's signature form depends on it; build the honest variant wherever the
earned data would render empty for months.*

- **W3 Viewings ⭐ = earn it.** ⚠️ The current page **fabricates times today**: `formatTime()` at
  `AgentShowingsPage.tsx:47` runs `new Date("2026-07-20")` (UTC midnight) and renders a confident
  invented clock time per viewing — a live Phase-A-class defect. Fix = additive `tourSlots : Map<Nat,
  TourSlot>` keyed by tour id (never a field on `TourRequest` — that is a reshape) + `setTourSlot` /
  `clearTourSlot` / `getTourSlotsByAgent`. **Tier 3a is agent-side only (zero storefront edits)**: the
  confirm action becomes "Confirm at [time]". Untimed requests stay in the right rail, which is how the
  board already draws them. *(Tier 3b — upgrading the buyer's existing coarse morning/afternoon/evening
  select to half-hour options, one storefront file — awaits owner sign-off.)*
- **W2 Deals:** expiry → **ageing vs `offerResponseTargetHours`** (a field on the new `AgencySettings`).
  Same red edge, real numbers. Omit `surveys/legals/chain delay` (no conveyancing model).
- **W4 Clients:** the board's right cell is **one figure whose label varies per row** — Hot → `Offer`
  (real); Sellers → **`Listed` N days** from `createdAt` (renders identically to "Instructed 42 days").
  **Budget left blank** — only source is private `SavedSearch.priceRange`; a consent question, not a
  layout one. ⚠️ `getSellerLeads` returns **all** leads globally, not agent-scoped — label it an honest
  shared inbox.
- **W5 Insights:** £/sqft real; **sparkline fully real** from `priceHistory`. Relabel "Sold / listed" →
  "Listed / status"; footnote that prices are asking prices. Omit sold prices + "12-mo median".
- **W6 Dashboard:** **"Avg. days to offer" is REAL** (`offer.timestamp − listing.createdAt`) — the board
  says *to offer*, not to sale. **Fall-through is genuinely underivable** (`withdrawOffer` traps unless
  `#pending`, so a withdrawn offer provably was never accepted) → substitute a real declined/withdrawn
  ratio, never labelled "fall-through".
- **Phase-E candidates:** `saleRecords` (unlocks a true CMA) · `statusEvents` (unlocks true fall-through,
  time-in-stage, instruction dates). Cheap now, expensive to have not started — value accrues with time.

### 🧱 Wave 1.5 — shared fixes to land BEFORE W2 (or they multiply ×5)

*Organising idea: pages should not be able to invent cache keys, money formats, or tone mappings.*
**1.5a (frontend):** new `hooks/useConsoleData.ts` canonical data layer (kills the `InquiriesPage` N+1 at
the source — it is sequential `await`-in-`for` today) · consolidate `lib/queryKeys.ts` (drift is wide:
`ConsoleLayout` reads the profile under raw `["console","profile",p]` vs the dashboard's
`queryKeys.user.profile(p)`; dashboard inquiries use a raw key so **marking read never refreshes the rail
badge**) · `kit/Money.tsx` gains `maximumFractionDigits` (it drops what `formatMoney` already supports,
so it *cannot* render the board's `$685,000`) + new `components/console/Price.tsx` · new
`components/console/tone.ts` — **the board's red means "act now", not "bad"**; rule for W2–W7 is
*red = a deadline or a decline, nothing else* · retrofit `AgentListingsPage` · **CMA bug patches**:
`subjectOptions` filters on status only, never `listedBy`, so **every agent can pick every other agent's
listings as a CMA subject**, and its inline print block starts with `body > * { display: none }` which
hides `#root` — **printing renders a blank page**.
**1.5b (backend, one commit + one `pnpm bindgen`):** `getOffersForAgent()` (⚠ `getOffersForProperty`
is owner-gated and **traps** on non-owner, so a `Promise.all` fan-out blanks the whole pipeline) ·
`tourSlots` · `AgencySettings` incl. `offerResponseTargetHours` · `claimDemoListings` extension (seed
slots + one open-house event + **staggered `createdAt`**, since SeedData stamps every listing `now` and
days-on-market renders degenerately ~0 everywhere).

⚠️ **`git config` on this machine returns `John <Smith>`** (machine identity, *not* another account —
see the `git-author-john-is-machine-identity` note). Commit with
`git -c user.name="Michael" -c user.email="elvion@posteo.com"`.

---

## 🏗 2026-07-17 — BOARD LOCKED by owner → PHASE D WAVE 1 BANKED (kit + console shell + Listings visual catalog)

`Status: Phase D Wave 1 COMMITTED (f5c6436 kit+tokens · 496e969 shell+routing · b5aa189 Listings catalog; tree clean) · gates green (tsc 0 · biome clean · vite build 0) · ⚠ NOT deployed, NOT browser-walked · Blocked-on: nothing hard — next session verifies visually then builds Wave 2 · Next: Wave-1 visual walk (runbook below) → Waves 2–7 per ~/.claude/plans/proud-dancing-hartmanis.md.`

Project ID: `019cdf5f-f562-72dc-b213-17096377ba13` · Latest draft: **#198 deployed** · **Draft URL: https://written-violet-cl9-draft.caffeine.xyz**
Verified: served JS bundle hash == local `dist` (`index-DH6asGrf.js`) so the draft runs this build; `draftState: deployed`. Draft #198 ships the full session: terracotta repaint, light console rail, gold prices (detail + **grid card price**), the **sell wizard**, the **mobile bottom tab bar**, the **mobile header fix**, and **smart briefs + action chips on BOTH the buyer (`UserDashboardPage`) and operator/agent (`AgentDashboardPage`) dashboards** (data-driven advisory lead + contextual chips; buyer verified on `/dashboard`, agent build-verified — auth-gated). Draft canister re-seeds on install, so the storefront populates there.

**THE GATE CLEARED: the owner LOCKED the wayfinding board as-is (2026-07-17, mockup=spec).** The 7
frames in `docs/estates-wayfinding-board.html` are now the binding Phase D spec. Build order (owner-
approved plan `~/.claude/plans/proud-dancing-hartmanis.md` — full wave detail, constraints, honest-data
rules): W1 kit+shell+Listings ✅ · W2 Deals pipeline · W3 Viewings schedule (net-new) · W4 Clients
directory (`/agent/clients`) · W5 Insights ledger · W6 Dashboard briefing (keep the Phase-B "Load sample
data" banner) · W7 Settings calm-forms + additive `AgencySettings` backend (the only backend change).

**What Wave 1 is (all committed):**
- **Kit = fork-adapt vendor** of `_ventra-next/shared` v1.3.0 into `src/frontend/src/components/kit/`
  (NOT `sync-shared.mjs` — the storefront keeps its own 51-file `ui/` + in-place tokens; provenance +
  the 3 logged deviations in `components/kit/README.md`). No `_ventra-next/shared` files touched.
- **⚠ TOKEN CHANGE WITH APP-WIDE REACH:** estateflow's full-oklch vars silently DROPPED Tailwind alpha
  modifiers (`bg-primary/10` etc. generated NO css — ~250 dead classes verified in the old dist). Kit
  tokens (`primary/ring/muted/muted-foreground/success/destructive/warning` + new `money`,
  `*-deep`) are now bare-triplet-remapped (`oklch(var(--x-t) / <alpha>)`, `index.css` "Kit tokens"
  block) so those classes come ALIVE as their intended tints. Solid usages compute identically. The
  **storefront visual regression walk is still owed** (`/`, `/listings`, a detail page, `/dashboard`).
  Keep every `--x-t` triplet in lockstep with its full var, light AND dark.
- **`.dark` re-valued blue → terracotta** (primary/ring/sidebar/gold + kit tokens). First consumer =
  the console rail's theme toggle; ConsoleLayout removes the `dark` class on unmount so the storefront
  never renders dark.
- **Shell:** `layouts/ConsoleLayout.tsx` (AppSidebar rail, board nav labels Dashboard·Listings·Deals·
  Viewings·Clients·Insights, notifications IN the rail via `components/console/RailNotifications.tsx`,
  account footer, mobile drawer + md:hidden top bar). Routing: `agent-guard` re-parented to root,
  8 agent routes under `console-layout`; `DashboardLayout` untouched for user/tools/admin routes;
  `EditListingPage` route-id updated. AgentGuard gained an **IS_DEV_MODE-only role bypass** (DCE'd in
  prod) so the console is walkable locally while the draft is expired.
- **Listings = Visual catalog** (board frame 2): photo-card grid, flag pills from real status, gold
  no-decimal price, real stats hairline (days-on-market amber >60d, offers/enquiries), derived crumb,
  FilterTabs. Data layer + mutations kept verbatim.

**▶ WAVE-1 VISUAL WALK (owed — do this FIRST next session):** this session could not finish it — the
preview-server cap was exhausted by 5 other chats AND the Chrome extension was disconnected; a headless-
Chrome probe only reached the guard spinner. Runbook: `VITE_DEV_MODE=true pnpm --dir families/business/
estateflow/src/frontend --config.verify-deps-before-run=false exec vite --port 5335 --strictPort` → dev
toolbar → role **Agent** → `/agent/listings`. ⚠ Known nit to check first: even with the dev bypass the
guard spinner still waits on `useActor().isFetching`, and the backend draft is EXPIRED — if
"Checking access…" never clears locally, loosen the spinner condition for the dev-bypass path (and/or
revive the draft). Check at 1280+375, light+dark: rail collapse (no icon shift) · drawer · a
`bg-primary/10` element shows real alpha (≈0.1, not solid terracotta) · price ≈ dark gold `#8f6209`
(not bright `#d99a2b`, not blue) · storefront regression pages listed above · non-agent at `/agent`
redirects without flashing the rail.

---

## ✅ 2026-07-16 — PHASE A "TRUTH & TRUST" SHIPPED (banked, gates green) · plan-driven review → fixes

`Status: Phases A + B of the full-review plan DONE + committed + a Sell-hero button fix (7 commits on main, HEAD 349f3d7) · gates green (tsc 0 · biome 0 · vite build 0 · mops build ✓) · ⚠ draft EXPIRED again (HTTP 400 — Caffeine drafts are ephemeral until claimed) · Blocked-on: owner II claim (ends the expiry treadmill) · Next: Phase D board-locked landmark rebuild.`

**⚠ Handoff note (2026-07-16 session close):** all work is COMMITTED (tree clean, HEAD `349f3d7`) and gates
are green — nothing uncommitted to bank. The draft was deployed + byte-verified three times this session
(Phase A, Phase B, the button fix) but has **EXPIRED again** (HTTP 400) — unclaimed Caffeine drafts lapse
within hours, so **there is no live URL right now.** Revive with
`caffeine preview --build --project "$HOME/Desktop/caffeine-apps/families/business/estateflow"` (acct MoonBOB;
revival = FRESH install → the backend canister ROTATES, data starts empty, resolve via `/env.json`). **The
durable fix is the OWNER claiming the draft** (first II login = admin → promote), which is what ends the
revive-expire treadmill — a new Claude account cannot do this. Don't repeatedly re-deploy; revive once when
someone is ready to actually walk it. Latest local `dist` bundle was `index-KGfAnEgw.js` (a revive rebuilds fresh).

**Fast-follow fix (2026-07-16):** the Sell hero's "Apply as an Agent" button was invisible (white-on-white —
outline variant kept its light bg while text was set near-white). Fixed to a proper ghost button
(`bg-transparent` + light border + white text; opaque light fill on hover). Commit `349f3d7`, browser-verified.


**PHASE B — "make the console demo-real" (2026-07-16, DEPLOYED).** The console was empty on a fresh
install (seed listings ship `listedBy=null` + no seeded activity). Added an opt-in, idempotent backend
`claimDemoListings()` (agent/admin-gated) that assigns up to 10 unowned seed listings to the caller and
generates sample tours (mix pending/confirmed), offers, and inquiries from 3 fixed synthetic demo buyers
(+ buyer profiles so names render) with notifications — populating all the console surfaces. Frontend: a
clearly-labelled "Load sample data" banner on the empty agent dashboard (`AgentDashboardPage`) that calls
it and refetches. **Additive — no new stable vars**, so the deploy was a **clean in-place upgrade**
(canister `bdllx-…` unchanged, the 35 seed listings persisted). Commits `f5df478` (backend+bindings) ·
`72d85dd` (frontend). Served `index-28F95_AU.js` == dist (byte-verified); `claimDemoListings` + "Load
sample data" confirmed in the served bundle. 🔴 **Owner: after II claim, the agent dashboard shows "Load
sample data" → one click fills Listings/Deals/Schedule/Clients/Inquiries + the bell.**



A full 4-dimension review (frontend · backend · design · gaps) fed a phased plan
(`~/.claude/plans/snappy-skipping-knuth.md`). **Phase A — the trust/correctness fixes that were
independent of the wayfinding-board lock — is shipped:**

- **A1 — Sell wizard now captures real leads.** It silently discarded every seller lead (submit was a
  local `setSubmitted(true)`). Added a Contact step + wired it to a new additive backend
  `submitSellerLead` (new `SellerLead` stable map; `getSellerLeads`/`updateSellerLeadStatus` are
  agent/admin-gated). `ListYourHomeWizard.tsx`, `main.mo`, `Types.mo`.
- **A2 — Removed fabricated agent ratings/reviews** (⭐4.x, review counts, response rates, templated
  bios, fake transaction history + testimonials — all invented from a principal hash) shown to the
  public. Added a public `getAgentDirectory` (real identity + live listing counts) and rewired
  `AgentsPage`/`AgentProfilePage` to it — which **also fixed both pages being broken for non-admins**
  (they called admin-only `getAllUsers`). Also killed a fabricated "4.8★" stat on `SellPage`.
- **A3 — Backend auth holes closed:** `saveAdvancedCriteria` owner-scoped + its two getters caller-bound
  (were fully public); `submitAgentApplication` rejects anonymous; `checkNewListingAlerts` admin-only.
- **A4 — Open House create** no longer shows success on backend failure (same toast in try+catch),
  drops the silent `|| 1n` property default, refetches on success.
- **A5 — dead console "Search" button** → real link to listings search.
- **A6 — suspension has teeth:** `saveCallerUserProfile` preserves `isSuspended` + blocks self-promotion
  to `#agent`/`#admin` (role is now trustworthy); `assertNotSuspended` guards create/inquiry/tour/offer/message.
- **A7 — hygiene:** deleted 6 dead files (`mocks/backend.ts`, `data/devUsers.ts`, `data/neighborhoodData.ts`,
  `hooks/useUserRole.ts`, `AgentProfileCard.tsx`, `FinancialToolsPage.tsx`) + a stray `=` file; removed the
  orphan `/tools-legacy` route; dropped dead Figtree/Cabinet `@font-face`; **rewrote the stale `DESIGN.md`**
  (it still preached the retired white-and-navy palette) to the terracotta canon; school-district names now
  carry a "sample data" caveat.

Commits: `f4b3f5d` (backend + bindings) · `067f857` (frontend truth/trust) · `d98371c` (hygiene). All backend
changes are **additive** (new stable vars / optional fields only — no reshape), so revive = fresh install,
safe. Bindings regenerated via `caffeine-bindgen` from the fresh `backend.did`.

**NEXT (per the plan):** Phase B is now DONE (see the Phase B block above) and Phase C (revive/verify) folded
in — the draft is live + byte-verified. Remaining: **Phase D** — the board-locked landmark rebuild (Listings
visual-catalog first). ⚠ The wayfinding-board block below is the design spec for Phase D.

**DEPLOYED + byte-verified (2026-07-16):** revived the expired draft via `caffeine preview --build` (acct
MoonBOB) → draft state `deployed`, https://written-violet-cl9-draft.caffeine.xyz (HTTP 200). Served bundle
`index-BsYf15_A.js` **== local `dist`** (byte-verified); served JS confirms the truth pass is live (old
fabrication strings `BIO_TEMPLATES`/`deterministicNum`/"Average agent rating"/"Client Testimonials" = 0
occurrences; new `getAgentDirectory`/`submitSellerLead`/"Verified agent" present). ⚠ Expiry-revival =
**fresh install** → backend canister ROTATED to **`bdllx-dyaaa-aaaab-qcksa-cai`** (resolve via `/env.json`,
never hard-code; data starts empty — safe, additive stable vars). 🔴 **Owner: first II login on this draft
becomes admin — walk the sell wizard (a `SellerLead` is stored → visible via `getSellerLeads` once an agent
exists) + `/agents` (real, empty until an agent is approved). Drafts EXPIRE — claim/promote before then.**

Verify locally: launch cfg `estateflow-fe` :5335 (added to root `.claude/launch.json`); the storefront +
sell wizard render (backend calls need the deployed canister).

---

## 🗺 2026-07-15 — WAYFINDING BOARD BUILT for the operator console · 🔴 gate = owner lock · then build to it (Phase D design spec)

`Status: docs/estates-wayfinding-board.html BUILT (7 operator-console landmark frames, terracotta, mockup=spec, committed 2187da1) · app CODE unchanged · ⚠ draft #198 EXPIRED (HTTP 400, verified 2026-07-15 — revive before any demo) · Blocked-on: owner lock of the board · Next: build the console surfaces to it (adopt the shared _ventra-next kit + terracotta), Visual catalog (Listings) first.`

**Ventra Estates is getting the "Landmark" wayfinding treatment** — the design system just proven end-to-end
on Ventra Launchpad OS (all 7 admin pages rebuilt to distinct landmark forms + deployed). The reusable system
is `../_ventra-next/LANDMARK-SYSTEM.md`; Estates' content→landmark map is its **§7**. First deliverable DONE:
**`docs/estates-wayfinding-board.html`** — a squint strip + 7 full 1280×860 frames of the **agent console**,
in the owner-approved l1-gallery model (only the Dashboard keeps KPI furniture; every other page folds figures
into the toolbar + a thin strip and its landmark owns the width). Terracotta accent (`#a5664d`), gold for money.

**The 7 operator-console landmarks (mapped 1:1 onto the real content model):**
- **Dashboard** (`/agent`) → **Briefing** — KPI cards + needs-you queue + pipeline snapshot.
- **Listings** (`/agent/listings`) → **Visual catalog** ⭐ — property image grid (the signature; PropertyListing.photos).
- **Deals** (offers) → **Pipeline** — Enquiry → Viewing booked → Offer in → Under offer → Completed (Offer/TourRequest states).
- **Viewings** (`/agent/showings`) → **SCHEDULE** ⭐ **the NET-NEW form** the system gains here — a day timeline of
  viewings (TourRequest) + week strip + requests panel.
- **Clients** (`/agent/inquiries` + contacts) → **Directory** — buyers/sellers grouped Hot / Sellers / Recently active.
- **Insights** (`/agent/cma`) → **Ledger** — CMA: suggested-asking masthead + price trend + comps table.
- **Settings** → **Calm forms** — agency · listing portals · team.

**View it:** launch config `estates-board` (`npx serve` on `docs/`, :5486) → open `estates-wayfinding-board.html`;
or `open docs/estates-wayfinding-board.html`. ⚠ Long scroll-boards paint-pause under a backgrounded automation
tab (the squint strip + DOM-verify confirm all 7 frames; per-frame screenshots are flaky mid-scroll).

**NEXT (build, not started — owner locks the board first):** build each console surface to its frame, reusing
the **shared `_ventra-next/shared/` kit** (adopt its `PageHeader`/`CollectionView`/`ListRow`/atoms + AppSidebar,
recolored terracotta — per the Estates NORTH-STAR "adopt the shared Ventra shell with a per-app accent"; Phase-2
token refactor to the shared preset is on the HANDOFF below). Impact-first: **Listings (visual catalog)** → Deals
(pipeline) → Viewings (the net-new Schedule) → Clients (directory) → Insights (ledger) → Dashboard → Settings.
Then the same depth-ladder rigor (L2 tables + L3 detail on the collection surfaces). The buyer-facing storefront
surfaces (Explore/PropertyDetail/Compare/Sell/Tools) are a SEPARATE marketplace track, not this console rebuild.

**Handoff note (2026-07-15 session close):** tree is CLEAN — nothing uncommitted in code. The only new finding
this session: **draft #198 is now EXPIRED** (HTTP 400 at written-violet-cl9-draft.caffeine.xyz), so there is **no
live URL to click** until it's revived (`caffeine preview --build --project "$HOME/Desktop/caffeine-apps/families/business/estateflow"`
from the estateflow folder; the "what unblocked the first publish" recipe below still applies — obsolete
`migration.mo` already removed, pnpm allowBuilds already set, big root `public/` already moved out). Standing gate
is unchanged: **owner locks the wayfinding board, then build Listings (visual catalog) first**, reusing the shared
`_ventra-next/shared/` kit recolored terracotta. Everything the next account needs is in this file + the board HTML.

---

## ✅ 2026-07-07 — terracotta canon repaint DEPLOYED (superseded as top-of-mind by the wayfinding board above)

Status: 🟢 **DEPLOYED to draft (2026-07-07)** — terracotta canon: repaint + light console rail + gold prices, LIVE on the draft.
Money-gold sweep = deliberate restraint: gold on the prominent consumer prices (grid card, detail hero + action-panel); dashboard stats are counts (neutral), and dense agent/admin/CMA table prices left neutral so gold stays "reserved for money" (not wallpaper).
Next: relocate the console header (notifications + account) into the rail to drop the global header; feature surfaces to the mockups; visual QA of the live draft (needs a browser — extension was offline this session).

## Deploy notes (what unblocked the first publish, 2026-07-07)
The draft was **expired** (dormant since 2026-06-07). Reviving via `caffeine preview --build` hit three blockers, all fixed:
1. **Stable-compat** — the deployed canister shape already matched current Types (notifications incl. `#savedSearchMatch`, `alertHistory` present), so the old `migration.mo` was obsolete and tried to discard live data (M0169). Removed the `(with migration = …)` wiring from `main.mo` → clean identity upgrade (`migration.mo` left unused).
2. **pnpm `allowBuilds` placeholder** — `pnpm-workspace.yaml` had unfilled `set this to true or false`; set `@biomejs/biome`/`esbuild`/`sharp` → `true`.
3. **Upload > 50 MB** — root `public/` held 62 MB of unreferenced Caffeine generation images + an unused 5.4 MB `image-1.png`; moved both to `scratchpad/estateflow-asset-backup/` (reversible). Upload then landed (504 = the "succeeds anyway" case; poll `projects show` for `deployed`).
Local dev/preview needs `--config.verify-deps-before-run=false` (see `.claude/launch.json` estateflow-fe :5333).

> Self-contained state for a fresh Claude session. Pairs with `NORTH-STAR.md` (what it is) + `AGENTS.md`
> (build/deploy). Plan: `~/.claude/plans/glistening-tickling-raven.md`. Last updated 2026-07-07.

## Design direction (locked 2026-07-07 with Michael)
- **Per-app accent = TERRACOTTA `#a5664d`** (soft `#f4ebe6` / deep `#6f3f2c`). Distinct from the four
  cores (OS slate-blue, Market plum, Books pine, CRM dusty-rose); muted so it never fights money-gold
  `#d99a2b`. Chosen from a live mockup compare (terracotta / deep-teal / warm-stone / sage).
- **Two surfaces on one backend:** STOREFRONT (public, no sidebar — browse/search/detail/sell) +
  CONSOLE (authed `AppSidebar` shell). Approved terracotta mockups are the visual spec (session 2026-07-07):
  console dashboard, storefront grid, property detail, sell flow, mobile storefront.

## Token-source decision (resolves the VENTRA.md fork)
EstateFlow has **~70 raw `var(--token)` usages** built on FULL-`oklch()` tokens (e.g.
`color-mix(in oklch, var(--primary) 10%, transparent)`). Canon's shared file
(`business/shared/design-tokens.css`) uses BARE OKLCH triplets + an `oklch()`-wrapping preset —
swapping to it would break all 70. So Phase 1 = **re-value EstateFlow's in-place tokens** to the exact
Ventra canon palette + terracotta. Vendored-shared-file + drift-lock convergence is a DEFERRED
follow-up (refactor those 70 raw usages to Tailwind classes / oklch-wrap first).

## Done — Phase 1 repaint + light console rail
- `src/frontend/src/index.css` `:root` re-valued → canon cool canvas `#f8f9fb`, white cards, terracotta
  `--primary`/`--ring`/`--chart-1`, NEUTRAL `--accent` hover (active ≠ hover), canon money-gold
  `--gold`/`--warning`, canon hairline `--border`. Font `@import` → Plus Jakarta + Inter + JetBrains + Fraunces.
- `tailwind.config.js` fontFamily → display Plus Jakarta / sans Inter / mono JetBrains / serif Fraunces.
- **Console rail → LIGHT canon** (`DashboardLayout.tsx` + `--sidebar*` tokens): light rail, "Search"
  pinned at top, role badge + active nav = **solid soft-terracotta** (`bg-sidebar-accent` /
  `text-sidebar-accent-foreground`) — deliberately alpha-free so it never depends on a `/opacity`
  modifier over the full-`oklch()` `--primary`. Hover = neutral `bg-secondary`.
- **Property detail money → gold** (`PropertyDetailsPage.tsx`): hero price + action-panel price now
  `text-gold` (canon money). Page was already structurally at the mockup (gallery, price history,
  schools, tour/offer CTAs); CTAs read terracotta via the token repaint. NOT visually verified locally —
  `/listings/$id` shows "Property Not Found" without a backend; verify on deploy (seed data populates).
- **Sell flow → multi-step wizard** (`components/listings/ListYourHomeWizard.tsx`, mounted in
  `pages/public/SellPage.tsx`): Address → Details → Photos → Review → submit → confirmation, built from
  shadcn primitives + tokens. Terracotta step rail, live **gold** value estimate (transparent $/sqft
  heuristic), lead-capture confirmation (agent creates the real listing via the existing agent flow).
  Verified end-to-end in local preview. ⚠️ Draft #194 predates this — **redeploy** to ship it live.
- **Mobile storefront bottom tab bar** (`layouts/components/MobileTabBar.tsx`, mounted in
  `PublicLayout.tsx`): fixed bottom nav below `md` (Search · Saved · Tours · Account), terracotta active
  tab, hidden on the snap home + on desktop; spacer keeps the footer clear. Verified present + pinned to
  the viewport bottom, no horizontal overflow.
- `.dark` block NOT yet reconciled (app is light-first; low priority).

## Mobile header — fixed + compacted (2026-07-07)
- **Root cause of the menu-open-on-load bug:** `MobileMenu`'s "close on route change" effect
  (`useEffect(() => onClose(), [location.pathname])`) called `onClose`, which was wired to the hamburger's
  **toggle** (`setMobileOpen(v => !v)`). On mount it toggled `false → true`, opening the menu every load.
- **Fix:** `PublicLayout` now passes a dedicated `onMobileClose={() => setMobileOpen(false)}`; `AppHeader`
  routes the `MobileMenu` `onClose` to it (hamburger keeps the toggle). Mount/route-change now truly close.
- **Compact header:** mobile right side now shows the `UserMenu` account avatar (when signed in) beside the
  menu button, per the mockup. Verified by clean `vite build` (exit 0); a live screenshot was blocked this
  session by dropping preview servers + an intermittent classifier — re-verify visually next session / on deploy.

## Local preview gotcha (this machine)
- Fresh clone had no `node_modules`; `pnpm --dir families/business/estateflow install` fixes it.
- pnpm's pre-run deps check hard-errors on an ignored `sharp` build (`ERR_PNPM_IGNORED_BUILDS`), even
  though the frontend never needs sharp. Dev/launch must pass `--config.verify-deps-before-run=false`.
  See `.claude/launch.json` → `estateflow-fe` (port 5333; Node 24 is fine — no PWA/SW step in this app).

## Next steps (in order)
1. **Finish the console shell** — light rail + Search + terracotta active nav are DONE. Remaining:
   drop the still-present light global header by relocating notifications + account into the rail footer
   (canon = no global header), and wire the "Search" button to a Command Palette. Optional: vendor the
   canonical `AppSidebar`/`AppShell` component (needs the sidebar tokens in bare-triplet `<alpha-value>`
   form for its `bg-sidebar-primary/20` active state).
2. **Feature surfaces to mockups** — `PropertyDetailsPage` (gallery + price/payment in gold + tour/offer
   CTA rail), `SellPage` (multi-step intake + estimated-value assist), `ExplorePage` mobile
   card-launchpad, dashboard smart brief + action chips.
3. **Phase-2 audit** — money-token reconciliation (ensure PRICES render gold, not terracotta),
   typography sweep, drop Figtree/Cabinet, dark-mode reconcile.
4. **Deploy** via Caffeine CLI, preserving project id `019cdf5f-…`; record the draft URL.

## Boundary
EstateFlow = Ventra market/brokerage side (browse/list/buy). Strata (`families/property/`) owns
own/build/operate. No migration.
