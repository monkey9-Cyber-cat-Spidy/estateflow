# Ventra Estates — North Star

> 🟠 **ACTIVATING (started 2026-07-07).** Home + model settled (see **Decisions**), per-app accent
> locked = **terracotta `#a5664d`**, and Phase 1 canon repaint is done + verified (see `HANDOFF.md`).
> The shell/palettes are now locked upstream, so the earlier "wait for the core four" park no longer
> blocks it. Remaining: console `AppSidebar` swap + feature surfaces to the approved mockups. See
> `../VENTRA.md`.

**Type:** **cloned per operator** — each brokerage/agency clones its own branded Estates instance;
buyers, sellers, agents, and admin are roles *within* that instance (not one shared multi-tenant
portal). Same clone model as the other Ventra apps.

## Decisions (locked 2026-07-06, with Michael)
- **Home** — stays in **Ventra** as *Ventra: Estates*, the **market/brokerage** side of property (browse · list · sell). Strata owns the *own/build/operate* side. No migration.
- **Clone model** — **cloned per operator**: one branded instance per brokerage/agency; buyers/sellers/agents/admin are roles inside it.
- **Shape** — its **own app**, *not* a vertical of Ventra Market — but it **reuses** rather than reinvents: **Books** (`tally`) for the transaction ledger, **CRM** (`nexcrm`) patterns for the agent pipeline, and **Market** (`marketkit`) listing/search/storefront primitives where they generalize.
- **Design** — on activation, drop the siloed gold+navy and adopt the shared Ventra shell with a per-app accent.
- **Sequencing** — parked until the core four are on-canon; then activate. Building now would mean rebasing twice.

> Snapshot — scaffolded 2026-06-28 from project.json; the definition below predates the decisions above and should be refined to match when the app is activated.

EstateFlow is a premium real estate platform for buyers, sellers, agents, and admins to discover, list, and manage properties.

## What it is
EstateFlow is a premium real estate platform for buyers, sellers, agents, and admins to discover, list, and manage properties.

## Core features (as currently intended)
- Property search and explore with live filters and map view
- Listing detail pages with price history, schools, and inline offer/tour forms
- Buyer, agent, and admin dashboards with real data
- Transaction workflows with inline confirmation panels
- Dev role switcher for instant role testing in development
- Financial tools hub with affordability calculator and CMA tool
- Compare listings side by side
- Price drop alerts and saved searches

## Category & tags
**Category:** real-estate  
**Tags:** real-estate, property-listings, rbac, dashboards, financial-tools

## Status
Scaffolded from project.json on 2026-06-28. **Direction reviewed with Michael 2026-07-06** — home, clone model, and shape locked (see **Decisions**). Parked pending build sequencing behind the core four.
