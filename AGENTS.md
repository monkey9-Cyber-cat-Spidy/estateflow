# Project Guidance

> **Design rules:** follow the canonical ecosystem design doc — `design-system/DESIGN-PREFERENCES.md` (repo root). Applies to all apps; additive, judgment-based (see its "Intelligence — apps should be smart" + Guardrail).

## User Preferences

See `../../WORKING-PREFERENCES.md` for the full canonical working preferences (how Michael works). Key points:

- **Workflow:** develop locally, push with the Caffeine CLI; keep git updated.
- **Communication:** concise; end messages with a short summary + lettered options (a/b/c), one marked Recommended.
- **Operate:** flag refactors proactively; test against the draft URL below and report findings.
- **Publish:** if you can run the Caffeine CLI, publish the change yourself (`caffeine check --fix` then `caffeine preview --build`, using an absolute `--project` path) and notify me when the draft has updated — **always include the draft URL so I can click through and check it**; if you can't run the CLI, paste those commands for me to run.
- **Design system:** build on **shadcn/ui** (Radix + tokens) as the standard -- compose every page from shadcn components + design tokens; never hand-roll page markup with raw divs/ad-hoc Tailwind (importing a component here and there isn't enough; the page must be built from the system).
- **Page layout:** every page sits in one shared layout wrapper (owns padding, rhythm, centering) with width as a few named variants (narrow/default/wide/full); pages don't hardcode their own max-w-* or containers.
- **Source of truth:** `NORTH-STAR.md` = what this app is (direction); the build/status doc = status; audits/reviews are dated, disposable snapshots in `docs/`, never a competing source of truth.

**Draft URL (test target):** https://written-violet-cl9-draft.caffeine.xyz  _(draft #194, deployed 2026-07-07)_

## Verified Commands

**Frontend** (run from `src/frontend/`):

- **install**: `pnpm install --prefer-offline`
- **typecheck**: `pnpm typecheck`
- **lint fix**: `pnpm fix`
- **build**: `pnpm build`

**Backend** (run from `src/backend/`):

- **install**: `mops install`
- **typecheck**: `mops check --fix`
- **build**: `mops build`

**Backend and frontend integration** (run from root):

- **generate bindings**: `pnpm bindgen` This step is necessary to ensure the frontend can call the backend methods.

## Learnings

[No learnings yet]
