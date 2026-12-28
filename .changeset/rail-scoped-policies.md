---
"@adasouls/alma-verifier": patch
---

`readAgent` no longer reads a limit set for another payment rail as the agent's limit. An ALMA provider can scope a policy to a rail (`scope.rail`, for example "up to 20 USD per payment on Stripe"); such a policy was combined with the rest, so a card limit was reported, and written to the manifest, as what the agent may pay on chain. Policies for the `onchain` rail still tighten the general ones, and those for any other rail are left out, counterparty policies included.
