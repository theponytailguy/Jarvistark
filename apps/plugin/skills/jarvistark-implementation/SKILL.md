---
name: jarvistark-implementation
description: Implement or repair an approved Jarvistark task, run development checks and return a versioned handoff for independent verification. Use for builder work and resuming an interrupted implementation.
---

Deliver one approved task unless the user asks for a broader run. Use the CLI invocation from the handoff or [the bundled CLI](../jarvistark/references/cli.md). Use that invocation and the same app workspace for selection, execution, and evidence. See [CLI execution and evidence](references/execution.md) for state transitions and recovery steps.

For a browser build handoff, use its workspace and run `begin-build DISPATCH_ID` once. A successful claim starts the attempt and returns the reviewed prompt. If the coordinator already supplies that claim and attempt ID, continue it. If pickup fails, inspect status and return the conflict to the coordinator. Carry out the prompt and finish with the checks in steps 3 and 4.

1. **Pull current work for a direct implementation request.** Run `jarvistark --workspace APP_DIR next`. Read the returned task, state, approved context, and exact checks. If no task is available, use `status` to explain whether work is complete, awaiting review, or blocked. Use the verified invocation even if a generated prompt shows bare commands.
2. **Start or resume the attempt.** Inspect the app and existing changes. Work within the task title and acceptance checks. Linked requirements and architecture explain the task's context. Use `start TASK_ID` for a ready task or a retry of a failed task. If it is in progress, resume its current attempt. If the task or its approved inputs change, reload `status` and use the current approved definition.
3. **Implement and run development checks.** Make the smallest change that delivers the task. Write the named tests if needed and make them assert the approved behavior. Run `check TASK_ID` to execute all approved checks through the runner. Ordinary test commands can help diagnose a failure, while `check` is what records runner evidence. When a check fails, inspect its real output, fix the code within scope, and start a new attempt before rerunning the checks. Retain earlier attempts. If the fix requires changing the specification or check, surface the issue for review instead of changing the approved contract during execution.
4. **Hand off for verification.** After the latest checks pass, stop source changes and return the task revision, context fingerprint, attempt ID, changed files, actual checks and blockers to the coordinator. The [independent verifier](../jarvistark-verification/SKILL.md) inspects behavior, reruns checks and records completion. If it finds a defect, repair within scope and rerun the approved checks after edits. Use the [coordination protocol](../jarvistark/references/coordination.md) for retry, interruption and single-agent host behavior.

Keep approvals with the human reviewer. Use CLI proposals for specification changes. Keep canonical ledger and generated plan files under Jarvistark's control.

For a compiled handoff, compare its task revision and context fingerprint against `prompt TASK_ID --format json` before editing. Read the recorded repository context and verify prerequisite observations in the actual environment. The compiler selects repair and resume instructions from the current attempt. A missing execution contract can be enriched through the [prompt skill](../jarvistark-prompts/SKILL.md) and task review.

## Establish the behavior change

Before editing, identify the entry point, caller contract, state owner and assertion affected by the task. Preserve pre-existing changes. Reproduce the failure or record what the current implementation does on representative input. For a new feature, identify the observable behavior that is missing. Keep temporary artifacts outside the source tree. After the change, compare the public result and persisted state on the same inputs.

Example — With four packets in stock, receive three, withdraw two and reopen the store. Expect five packets after restart. Reject a withdrawal of six, then reopen again and confirm five. Return the changed paths, attempt ID, development check IDs, exit codes and `sourceHash`. Leave acceptance and completion to the verifier.
