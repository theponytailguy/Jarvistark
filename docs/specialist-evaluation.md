# Specialist evaluation — 2026-12-02

Four realistic forward-tests exercised the specialist instructions in independent worker contexts. Workers received the skills and [raw inputs](../fixtures/specialist-evaluation/README.md), without an intended answer or suggested correction. Generated artifacts stayed in disposable workspaces. These small exercises demonstrate specific behavior with the evaluation host's model. They do not establish general capability across models or production environments.

| Specialist | Exercise | Observed result |
| --- | --- | --- |
| Prompt enhancer | Turn a local expense-tracker request into a pasteable coding-agent prompt. | Preserved all requested fields, integer cents, monthly totals, CSV, existing JSON storage and named exclusions. Returned a source map, testable examples and consequential open decisions. Distinguished supplied facts from unverified commands. |
| Architect | Design concurrent, crash-resumable, tenant-isolated CSV imports on an existing Node/PostgreSQL VM. | Returned component/API/storage contracts, transactional checkpoints, stale-worker fencing, input sealing, line-number semantics, recovery ordering and explicit product assumptions. An in-memory transaction model passed 18 crash scenarios plus tenant, generation and replay checks. |
| Logic improver | Correct inventory mutation, retry and receipt-isolation defects within an approved task. | Reproduced all five original acceptance failures. Added four meaningful regression cases, preserved the original assertions and demonstrated all nine failing before correction. Recorded nine passing runner checks, then stopped for independent verification. The verifier inspected the source, reran all nine and recorded completion. Ledger validation passed. |
| Reasoner | Analyze two fully offline devices promising withdrawals from the same shared balance. | Produced a concrete impossibility counterexample and a conditional reserved-rights alternative. Identified stale displays, grant reuse, rollback and renewal assumptions. Finite checks found 220 oversells among 506 full-balance request pairs and preserved the bound in 3,003 legal reserved-rights cases. |

The first prompt output added a blanket approval requirement for new dependencies that the request did not contain. The quality reference was narrowed to preserve routine implementation authority and ask only consequential questions. A fresh independent pass removed that restriction and retained explicit review for material product choices.

The logic exercise used an approved fixture task, current role-specific handoffs and real CLI checks. Generic `prompt` and `next` retain their existing direct-completion behavior for legacy CLI use. Specialist implementation handoffs explicitly return to the verifier. The coordinator must dispatch the role-specific packet.

## Validation limits

The architecture model assumes atomic transactions. It does not test PostgreSQL, row security, an actual CSV parser, filesystem durability or million-row performance. The reasoning model exercises arithmetic and local state, with durable device operations and anti-rollback behavior still assumptions. The prompt exercise has no actual application repository. The logic exercise covers ordinary synchronous JavaScript state, without persistent or distributed concurrency.

Automated engine checks cover analysis from draft context, exact briefs, preserved claim states, read-only handoff construction, implementation approval gates and verifier completion. Packaging checks install seven roles and twelve skills in disposable Cursor, Codex and generic projects, parse Codex TOML, resolve native role links and compile analysis before execution approval. Claude and Codex marketplace bundles contain the same catalog.

Build, typechecking and lint passed. All 117 regression tests passed across the suite and isolated reruns. The initial suite had two timing failures; browser review passed on its rerun, and the long CLI journey passed alone in 37 seconds against its unchanged 60-second limit. The repository itself has no `.jarvistark` project ledger, so root-level `validate` reports the missing directory. The initialized logic and temporary installation workspaces passed ledger validation.

Actual Claude Code and Cursor sessions were unavailable for testing native discovery and worker dispatch. Those live-host checks remain required before claiming end-to-end host compatibility. Source-bound runner evidence and stronger worker isolation also remain follow-on work, as described in [architecture](architecture.md).
