---
name: jarvistark-prompts
description: Compile a reviewed Jarvistark plan into project, task, verification, repair, resume, and delivery prompts. Use to prepare a coding-agent handoff or diagnose missing execution context in an existing task plan.
---

Use the invocation supplied by the caller or resolve the [bundled CLI](../jarvistark/references/cli.md). Keep the app workspace explicit. The core compiles prompts from the reviewed ledger and recorded attempts.

When assigned as a worker, return review material to the coordinator. Only the coordinator handles the human decision steps below.

1. Run `plan` and inspect coverage and findings. Missing execution details belong in a reviewed task definition using the [execution contract](references/execution.md). Read the accepted requirements, architecture, environment handoff, and relevant repository files to prepare those details. Surface missing product or design decisions through the corresponding planning skill.
2. Submit authorized task changes through `task` or `revise-task`. Present the actual changes for review. After the person records approval, reload `plan`. A task waiting for a prerequisite can belong to a complete plan while its execution prompt remains blocked.
3. Run `prompt --mode project` for the project handoff. Use `next` to select eligible work and `prompt TASK_ID` for its task handoff. The default mode follows the current attempt. Use `--mode verification` for a check-focused handoff or `--mode delivery` for an approved delivery task. Explicit `repair` requires a failed attempt and `resume` requires an in-progress attempt.
4. Check `prompt TASK_ID --format json` for completeness, revision, and context fingerprint. For coordinated execution, use `handoff TASK_ID --agent builder`, then `handoff TASK_ID --agent verifier` after the builder returns. Use `--agent builder --mode delivery` for reviewed delivery work. Pass the packet intact with the app workspace and verified invocation. If context exceeds the budget, reduce the task's scope through review. Large check outputs are excerpted with hashes and remain available in `export`.
5. On resume, reload the plan and regenerate the prompt. Use actual recorded failure output for repair. If the user only asks for prompts, return the generated text or its scratch-file location with any unresolved findings.

Use the [human review procedure](../jarvistark/references/cli.md#human-review) for changed claims or tasks. For approved implementation requests, pass the task to the current host through `next` and `start`. The optional browser build action returns a dispatch ID for `begin-build`.

## Validate a regenerated packet

Match `taskId`, `taskRevision`, `contextHash`, `attemptId` and `ledgerHead` to the current assignment. Compare `briefHash` when a brief was supplied. `promptHash` covers rendered instructions, so changes to workspace paths or role wording can change it even when requirements match. Regenerate the packet for the intended role. Keep `complete` distinct from whole-plan `executionReady`.

Example — After the user replaces a rounding rule, check the revised task's links and approval before compiling a repair prompt. Reuse the failure as diagnostic evidence only. When output is abbreviated, retrieve the matching check and attempt from `export` by ID and verify its output hash before quoting it.
