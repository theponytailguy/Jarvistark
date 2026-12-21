---
name: jarvistark-verification
description: Independently verify a Jarvistark implementation against its approved requirements, design and acceptance checks. Use after a builder handoff, during a behavior audit, or after a repair.
---

# Jarvistark Verification

Use a fresh verifier worker when the host supports subagents. Resolve the [CLI and review boundary](../jarvistark/references/cli.md) and use the supplied app workspace. The [coordination protocol](../jarvistark/references/coordination.md) defines worker reports and recovery.

1. **Reload the assignment.** Inspect `status`, `plan` and `handoff TASK_ID --agent verifier`. Compare revision, context fingerprint and current attempt with the builder's report. A changed contract or attempt needs a new handoff. Identify approved claims, expected behavior, deliverables, prerequisites and exact checks.
2. **Inspect behavior independently.** Read the implementation, its callers and acceptance tests. Check the requirement's normal path and consequential error, permission and persistence paths. Verify that assertions would catch a broken implementation. Use the host's relevant tools for runtime or interface checks when the task requires them. Preserve application files and approved test definitions while verifying.
3. **Record fresh evidence.** For an active attempt, run `verify TASK_ID --head HEAD` with the exact `ledgerHead` from the handoff you inspected. This reruns the approved commands against the same source as the passing development checks. On a stale head, reload the packet and inspect again. If development evidence is missing or files changed, return to the builder for a fresh `check`. Keep additional observations distinct from recorded check evidence. If a check fails or an implementation gap remains, return findings with the affected claim or task, reproduction, observed result and expected behavior. The builder repairs through a fresh attempt. Missing acceptance coverage or changed scope returns to planning and human review.
4. **Complete verified work.** When the required behavior and latest runner checks pass, run `done TASK_ID`, confirm its state, refresh existing generated documents and run `validate`. Return the task revision, context fingerprint, attempt ID, inspected paths, actual checks, findings and blockers. The coordinator uses this report and the recorded state to select the next task.

For a task already recorded done, inspect its existing evidence and report the audit's scope. The engine requires a reviewed task revision before a fresh recorded attempt. A read-only or single-agent host should report its verification capability accurately. Human approvals remain with the coordinator and reviewer.
