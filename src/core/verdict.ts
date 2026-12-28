import type { CheckResult, Facts, Ring, Verdict } from "./types.js";

/**
 * Whether the chain protects the wallet that was looked at, whoever it
 * belongs to: the agent's signer is a delegate of a Safe whose Allowance
 * Module caps it at or below the declared limits, it can't reach the
 * Safe on its own, and no funds sit where it can move them freely.
 */
function chainEnforced(checks: CheckResult[]): boolean {
  const status = (id: string) => checks.find((c) => c.id === id)?.status;
  const clean = (id: string) => status(id) === "pass" || status(id) === "na";
  return status("CUS-03") === "pass" && clean("CUS-02") && clean("CUS-04") && status("CUS-05") === "pass";
}

/**
 * The verdict is computed from the checks, by this code and nothing
 * else. It is the highest ring actually in place FOR THIS AGENT:
 *
 * - UNCONNECTED: no identity, or nothing delegated.
 * - CHAIN-ENFORCED: the wallet is protected by the chain (see
 *   `chainEnforced`) AND it is a bound controller of the agent's
 *   identity (IDN-03 passes). A well-protected wallet says nothing about
 *   an agent it doesn't belong to: without that tie, anyone could point
 *   at somebody else's Safe and be called chain-enforced.
 * - ADVISORY: everything else. In particular whenever something couldn't
 *   be determined: "unknown" never raises a verdict, and that includes
 *   not knowing whether the wallet is the agent's (a controller listed in
 *   the identity with no signature from the wallet).
 */
export function verdictOf(checks: CheckResult[]): Verdict {
  const status = (id: string) => checks.find((c) => c.id === id)?.status;
  if (status("IDN-01") !== "pass" || status("AUT-01") !== "pass") return "UNCONNECTED";
  if (status("IDN-03") !== "pass") return "ADVISORY";
  return chainEnforced(checks) ? "CHAIN-ENFORCED" : "ADVISORY";
}

/** The rings between the agent and the funds that a report can speak to, and the state of each for the wallet that was looked at. */
export function ringsOf(checks: CheckResult[], facts: Facts, verdict: Verdict): Ring[] {
  const status = (id: string) => checks.find((c) => c.id === id)?.status;
  const c = facts.custody;
  const chain: Ring["state"] = !c ? "unknown" : chainEnforced(checks) ? "in place" : status("CUS-04") === "fail" || (c.safe?.allowanceModuleEnabled && status("CUS-03") === "fail") ? "misconfigured" : "missing";
  return [
    // Whether the agent's code calls a guard can't be seen from outside: declared limits are the most that can be said.
    { ring: 1, name: "Guard inside the agent process", stops: "mistakes and prompt-injected tool calls", state: verdict === "UNCONNECTED" ? "missing" : "unknown" },
    { ring: 3, name: "Chain: Safe + Allowance Module", stops: "a modified agent or a stolen agent key", state: chain },
  ];
}
