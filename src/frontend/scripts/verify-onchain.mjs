// On-chain runtime probe for Ventra Estates (estateflow) — the CRM/Launchpad
// probe pattern: liveness, gated reads positively assert TRAP, and the
// describeCapabilities manifest is checked against the expected ladder steps.
//
//   node scripts/verify-onchain.mjs [--draft=https://<slug>-draft.caffeine.xyz]
//
// Read-only: never claims, never writes. Run from src/frontend so
// node_modules resolves. Reads the backend id live from the draft's /env.json.

import { Actor, HttpAgent } from "@dfinity/agent";
import { AnonymousIdentity } from "@dfinity/agent";
import { idlFactory } from "../src/declarations/backend.did.js";

const argVal = (k, d) => {
  const a = process.argv.find((x) => x.startsWith(`--${k}=`));
  return a ? a.slice(a.indexOf("=") + 1) : d;
};
const DRAFT = argVal("draft", "https://written-violet-cl9-draft.caffeine.xyz");
const IC_HOST = "https://icp-api.io";

let pass = 0;
let fail = 0;
const ok = (m) => {
  pass++;
  console.log(`  ✓ ${m}`);
};
const bad = (m) => {
  fail++;
  console.log(`  ✗ ${m}`);
};
const looksUnauthorized = (s) =>
  /unauthor|not authorized|requires admin|only agents|only admins|forbidden|reject/i.test(
    String(s),
  );

async function expectReject(fn, label) {
  try {
    await fn();
    bad(`${label} SUCCEEDED — call is NOT gated!`);
  } catch (e) {
    const msg = (e && e.message) || String(e);
    looksUnauthorized(msg)
      ? ok(`${label} rejected as expected`)
      : bad(
          `${label} rejected, but not clearly an auth trap: ${msg.split("\n")[0].slice(0, 140)}`,
        );
  }
}

// Ladder assertions for the manifest: name -> expected step ("measure" |
// "watch" | null). Only engine queries carry a step (Deferred-#2 recipe).
const ENGINE_STEPS = {
  getWatchdogFlags: "watch",
  getListingStatsForAgent: "measure",
  getAllListingStats: "measure",
  deployStamp: null,
  getAgencyConfig: null,
  getOffersForAgent: null,
};

async function main() {
  console.log(`Draft: ${DRAFT}`);
  const env = await (await fetch(`${DRAFT}/env.json`)).json();
  const canisterId = env.CANISTER_ID_BACKEND ?? env.canister_id_backend;
  if (!canisterId || canisterId === "undefined")
    throw new Error(`No backend canister id in env.json: ${JSON.stringify(env)}`);
  console.log(`Backend: ${canisterId}`);

  const agent = await HttpAgent.create({
    host: IC_HOST,
    identity: new AnonymousIdentity(),
  });
  const anon = Actor.createActor(idlFactory, { agent, canisterId });

  console.log("[1] Liveness");
  try {
    const stamp = await anon.deployStamp();
    ok(`deployStamp() === ${JSON.stringify(stamp)}`);
  } catch (e) {
    bad(`deployStamp() failed (old wasm? bump + redeploy): ${e.message || e}`);
  }

  console.log("[2] Public storefront reads decode");
  try {
    const rows = await anon.getAllPropertyListings();
    ok(`getAllPropertyListings() decoded, ${rows.length} row(s)`);
  } catch (e) {
    bad(`getAllPropertyListings() failed: ${e.message || e}`);
  }
  try {
    const agents = await anon.getAgentDirectory();
    ok(`getAgentDirectory() decoded, ${agents.length} row(s)`);
  } catch (e) {
    bad(`getAgentDirectory() failed: ${e.message || e}`);
  }

  console.log("[3] Operator intel REJECTS anonymous callers");
  await expectReject(() => anon.getAllListingStats(), "anon getAllListingStats()");
  await expectReject(() => anon.getListingStats(1n), "anon getListingStats(1)");
  await expectReject(() => anon.getWatchdogFlags(), "anon getWatchdogFlags()");
  await expectReject(() => anon.getOffersForAgent(), "anon getOffersForAgent()");
  await expectReject(() => anon.getAgencyConfig(), "anon getAgencyConfig()");
  await expectReject(() => anon.getSellerLeads(), "anon getSellerLeads()");
  await expectReject(() => anon.getTourSlotsForAgent(), "anon getTourSlotsForAgent()");

  console.log("[4] Capabilities manifest + ladder steps");
  try {
    const caps = await anon.describeCapabilities();
    ok(`describeCapabilities() decoded, ${caps.length} entries`);
    for (const [name, step] of Object.entries(ENGINE_STEPS)) {
      const entry = caps.find((c) => c.name === name);
      if (!entry) {
        bad(`manifest missing ${name}`);
        continue;
      }
      const got = entry.step?.length ? Object.keys(entry.step[0])[0] : null;
      got === step
        ? ok(`${name} step === ${step ?? "null (record op)"}`)
        : bad(`${name} step === ${got}, expected ${step}`);
    }
    const authFlags = caps.filter((c) => c.requiresAuth).map((c) => c.name);
    ok(`requiresAuth flagged on: ${authFlags.length} entries`);
  } catch (e) {
    bad(`describeCapabilities() failed: ${e.message || e}`);
  }

  console.log(`\n${pass} passed · ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
