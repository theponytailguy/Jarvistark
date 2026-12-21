# Agent coordination

The main conversation coordinates people and seven worker roles. `agents` lists their skills, work modes, task scope and required outputs. Use the host's native subagent tools to run workers with independent contexts. Models and permissions inherit from the host unless the user configures them.

| Role | Work |
| --- | --- |
| `jarvistark-planner` | Intake, environment inspection, architecture, task proposals and prompt preparation |
| `jarvistark-builder` | Approved implementation, repair, setup and requested delivery |
| `jarvistark-verifier` | Independent source inspection, acceptance checks, defect reports and completion |
| `jarvistark-prompt-enhancer` | Intent-preserving prompt clarification, source mapping and executable drafts |
| `jarvistark-architect` | System boundaries, data ownership, interfaces, trade-offs and failure recovery |
| `jarvistark-logic-improver` | Approved algorithm, business-rule and state-transition corrections |
| `jarvistark-reasoner` | Evidence-based diagnosis, constraint analysis, alternatives and discriminating checks |

The coordinator remains responsible for the conversation, human decisions and dispatch. A planner worker prepares specific research or proposals and returns user questions to the coordinator. It runs the relevant planning skill for its assignment. Workers return to the coordinator after one assignment.

Claude plugin workers are registered under scoped names such as `jarvistark:jarvistark-builder`. Cursor and Codex project profiles use the base names in the table. Select the registered name exposed by the host's worker tool. The CLI catalog uses portable base names.

## Specialist routing

Search `agents QUERY --format text` and `skills QUERY --format text` by name or use case. Both commands default to JSON. The entry skill belongs to the main conversation. Workers use the procedure and expected result in their packet.

Use `handoff --agent planner` to select intake for unresolved scope, environment review for unconfirmed prerequisites, task planning for other findings or prompt compilation for a complete plan. Specify a full planner skill name with `--skill` to focus on a particular stage, including architecture. The planner returns proposals and coverage gaps to the coordinator.

Choose the specialist whose output resolves the current problem. Prompt enhancement handles unclear wording and missing execution instructions. Architecture handles boundaries, contracts, state and operations. Logic improvement handles an approved code correction supported by a reproduction or measurement. Reasoning handles uncertain decisions or competing explanations before a code change is selected. The coordinator keeps cross-stage decisions and human review.

Analysis specialists accept project context or a task ID, including a draft or blocked task. Use `handoff [TASK_ID] --agent prompt-enhancer`, `--agent architect` or `--agent reasoner`, with `--brief FILE` for a focused question. Their packets identify `workMode: analysis` and preserve each claim's acceptance state. `executionReady` reports whole-plan readiness separately from whether analysis context can be compiled.

The logic improver uses `handoff TASK_ID --agent logic-improver` and the same approval, context and verification boundaries as the builder. It returns to the independent verifier after source changes. A focused brief gives assignment context. Changes to accepted scope still require review. Standalone analysis requests can invoke the corresponding skill on the supplied text or code directly.

## Build and verify

After the person approves the plan and requests implementation, obtain `next`. For its task, request a versioned packet.

```sh
jarvistark --workspace APP_DIR handoff TSK-001 --agent builder
```

Pass the packet's `prompt` to the builder with the verified CLI invocation and explicit app workspace. Use the installed native `jarvistark-builder` profile when available. Otherwise spawn a general worker with that role's instructions from the runtime's `agents/` folder and the same packet.

The builder starts or resumes the attempt, implements it and records development checks. Wait for it to return and stop writing before creating `handoff TSK-001 --agent verifier`. Spawn a fresh verifier with that packet. Inspect its returned findings and the current task state. Passing a summary from builder to verifier keeps the original approved behavior and repository available to independent inspection.

Use one active source-writing worker in the app checkout at a time. Read-only planning research can run independently when it serves the requested task. Concurrent source changes require isolated workspaces and an explicit merge plan. The journal's existing compare-and-swap protects ledger transactions.

## Worker reports and recovery

Use the verifier packet's `verification.action` to resume. Route `return-to-builder` to implementation, `inspect-and-verify` to independent inspection and verification, `inspect-and-complete` to inspection of the recorded verification before completion, and `audit` to read-only review. Compare the packet with current source and journal state. A recorded source digest describes a previous run.

Each worker returns its role, task ID, revision, context fingerprint, attempt ID, outcome, changed or inspected paths, real command results, findings and blockers. The coordinator reloads `status` and the current handoff before using that report. Stored task state and runner evidence establish execution progress. A worker report describes the host's work and findings.

If verification finds an implementation defect, pass the finding and current handoff to the builder for repair. A failed attempt is retried with `start`. For an inspection defect found after passing checks, the builder can repair the current active attempt and must rerun every approved check after edits. The next verifier uses a fresh context. Scope and check changes return through planning proposals and human review.

On interruption, inspect `status` before dispatching again. A current active attempt is resumed. A failed attempt needs a fresh start. A stale task requires reviewed inputs and a current handoff. A recorded complete task unlocks eligible dependents. Never dispatch a second builder against a worker that is still writing.

An interrupted active attempt with passing development checks can go directly to a fresh verifier after inspecting the implementation and confirming the builder has stopped. The verifier runs `verify TASK_ID --head HEAD` with the inspected packet’s `ledgerHead` and records `done` only on success. If verification already passed before interruption, inspect the current evidence and source before `done`. Repeating verification requires a fresh `check` first.

If the host cannot spawn workers, use the same skills sequentially and state that verification used the current agent's context. The coordinator can provide portable handoffs for a separate user-launched session. Independent verification requires a distinct worker context.

Native registration uses a Claude plugin's `agents/`, Cursor's project `.cursor/agents/` or Codex's project `.codex/agents/`. Generic installations retain the role prompts in `.jarvistark-tools/agents/` for the host's delegation tool. The host owns process lifecycle, permissions and available integrations.
