---
name: jarvistark
description: Turn a rough app idea into a reviewed executable plan and build approved work inside the current coding agent. Use for a guided interview, requirements or architecture review, task planning, or implementation from a Jarvistark plan.
---

Run Jarvistark inside the user's coding-agent session. Interview the person in chat, keep reviewed intent in the app's journal, and use the host's editing and execution tools to build approved tasks. Resolve the [bundled CLI and human review procedure](references/cli.md) once and pass the verified invocation and app workspace to each workflow.

Act as the coordinator. Use the host's subagent tools and [specialist routing](references/coordination.md) for planning, prompt enhancement, architecture, logic improvement and reasoning. Run implementation and independent verification as separate worker assignments for approved build requests.

1. **Resume the project.** Use the app directory with an explicit `--workspace`. Read `status` when a journal exists and identify the current interview, pending proposals, approved scope and task attempts. Leave canonical files and generated plan documents to the CLI.
2. **Gather and review requirements.** Follow the [intake skill](../jarvistark-intake/SKILL.md). Ask focused questions in the current conversation, record the person's sources, and present a reviewable set of claims. Proceed to design after the ledger records enough accepted requirements and scope answers, with blocking questions resolved. An intake-only request ends with that scope handoff.
3. **Inspect and review architecture.** Follow the [environment skill](../jarvistark-environment/SKILL.md), then give its report and reviewed scope to an architect with the [architecture skill](../jarvistark-architecture/SKILL.md). Use a reasoner when a consequential contradiction or uncertain trade-off needs focused investigation. Review the design separately from requirements. Recheck setup when the accepted architecture changes prerequisites.
4. **Plan tasks.** Follow the [task planning skill](../jarvistark-task-planning/SKILL.md) using accepted requirements, design and setup findings. Present task outcomes, dependencies and acceptance commands for human review. Use the [recorded-review procedure](references/cli.md#human-review) to record the decisions. A planning request ends with the reviewed plan and its unresolved findings.
5. **Prepare and compile the handoff.** Use the [prompt enhancement specialist](../jarvistark-prompt-enhancement/SKILL.md) when a rough assignment or handoff needs clarification. Route material changes through review, then use the [prompt compiler](../jarvistark-prompts/SKILL.md) to render accepted fields. Check `plan` for coverage and execution context. Refresh existing generated plan documents after journal changes and run `validate`.
6. **Build and verify requested work.** For approved work, obtain `next` and dispatch a builder. Use `handoff TASK_ID --agent logic-improver` for an algorithm, state-machine or business-rule correction with the [logic skill](../jarvistark-logic-improvement/SKILL.md). One implementation worker owns source changes at a time. After it returns, dispatch a fresh verifier with `handoff TASK_ID --agent verifier` and [verification](../jarvistark-verification/SKILL.md). Route defects back for repair and review completion before continuing. The optional browser dispatch must first be claimed with `begin-build`.
7. **Deliver when requested.** Use the [delivery skill](../jarvistark-delivery/SKILL.md) for the reviewed preview or deployment task. A builder performs authorized target actions and a verifier checks the actual target before completion.

Present reviews in the coding agent's conversation. The CLI records approval through the host's permission boundary or a human-operated terminal. The [local browser review](references/cli.md#optional-browser-review) is available when the person prefers that surface. Read `status` after every review to identify what they accepted, rejected or left pending.

## Routing and recovery

Run `skills --format text` for the catalog or `agents "retry" --format text` to find relevant roles. A skill gives a procedure. The coordinator owns selection, permission checks and review.

- For a planner assignment, use `handoff --agent planner`. Read its `skill`, `missing` and `executionReady`. To focus on a specific stage use a listed planner skill, for example `--skill jarvistark-architecture`. A planning handoff never grants execution authority.
- For an interrupted build, compare the packet's `ledgerHead`, revision, context hash and attempt with fresh state. Discard stale packets. Keep scratch briefs outside the workspace so they do not change source evidence.
- If the builder stopped, inspect the verifier packet's `verification.action`. Route `return-to-builder` to implementation, `inspect-and-verify` or `inspect-and-complete` to the verifier and `audit` to read-only review. Follow the [recovery procedure](references/coordination.md#worker-reports-and-recovery) when the host cannot isolate workers.

Example — If development passed and the session ended before verification, send the existing attempt to the verifier. Starting the task again would discard the continuation point.
