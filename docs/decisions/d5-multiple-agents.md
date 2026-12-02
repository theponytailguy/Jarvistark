# D5 — Host-managed agents and workflow skills

**Status** User-directed implementation

**Date** 2026-12-02

## Decision

Extend the guided loop with seven worker roles and eleven workflow skills reached through the entry skill. The main conversation coordinates the user, planner, builder, independent verifier and four focused specialists. Workers inherit the host's model and permission configuration. Planning skills cover intake, environment, architecture, task planning and prompt compilation. The builder uses implementation, environment and delivery. The verifier uses verification. Prompt enhancement, architecture, logic improvement and reasoning have dedicated worker profiles with explicit evidence and output contracts.

The host runs workers in distinct contexts using native subagent support. Claude loads role definitions from the plugin. Cursor and Codex project installers register their native role files. Generic hosts receive portable role prompts. The same roles and skills are available to a host that must execute sequentially, with the verification context accurately reported.

## Handoffs and execution

The CLI lists the catalog with `agents` and generates current worker packets with `handoff`. A packet identifies its role, skill, task revision, context fingerprint, journal head and latest attempt. Builder handoffs preserve the reviewed outcome and checks while returning completion to the verifier. Direct legacy CLI prompts keep their existing completion behavior.

Prompt enhancement, architecture and reasoning are analysis roles. They accept project or task context before approval, preserve claim states and return recommendations for review. Logic improvement is an implementation role and requires approved executable task context. `--brief FILE` adds an exact assignment brief with a separate hash. Analysis completeness does not grant execution approval. `executionReady` reports whole-plan readiness independently. The original request remains available to prompt enhancement, and material scope changes return to proposals.

The coordinator waits for the builder to finish before dispatching a fresh verifier in the same checkout. Verification inspects behavior independently, records fresh approved check results and completes the task when acceptance passes. Findings return to the builder or the relevant planning skill. Source-writing workers run one at a time unless isolated workspaces and merging are arranged explicitly.

The journal records task attempts, approvals and runner evidence. Worker summaries and handoff packets provide coordination context. Human approvals remain with the coordinator and reviewer. The host supplies worker lifecycle, actual context isolation and tool permissions. The CLI does not authenticate a worker's process identity. Repository-fingerprint evidence and stronger runner isolation remain separate work.
