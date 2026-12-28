---
"@adasouls/alma-verifier": minor
---

Three verdicts: `UNCONNECTED`, `ADVISORY` and `CHAIN-ENFORCED`. `CUSTODY-ENFORCED` is gone.

- Nothing in this package could check who holds a key, so the custody verdict could only ever be shown as "claimed". The verdict, the `claimed` field of a report, the `--custody-signs` option (`custodySigns` over HTTP and MCP), and the `signedBy` and `custodyVerified` facts are removed. An agent whose key is held by a service now reads as `ADVISORY`.
- A report has two rings: 1, the guard in the agent's process, and 3, the chain. The chain keeps its number.
- A report saved by an earlier version with the verdict `CUSTODY-ENFORCED` is no longer accepted by `explain`. `--require CUSTODY-ENFORCED` is rejected.
- CUS-01 on a plain key the agent isn't said to hold is always `unknown`.
- Moves to `@adasouls/alma-core` ^0.10.0, `@adasouls/alma-manifest` ^0.3.0, `@adasouls/policy-engine` ^0.5.0 and `@adasouls/sdk` ^0.10.0.
